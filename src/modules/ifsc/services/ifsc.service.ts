import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IfscRepository } from '../repositories/ifsc.repository';
import { CacheService } from './cache.service';
import { ExternalApiFactory } from './external-api.service';
import { IfscResponseDto } from '../dto/ifsc-response.dto';

@Injectable()
export class IfscService {
  private readonly logger = new Logger(IfscService.name);
  private readonly cacheTtl: number;

  constructor(
    private readonly ifscRepository: IfscRepository,
    private readonly cacheService: CacheService,
    private readonly externalApiFactory: ExternalApiFactory,
    private readonly configService: ConfigService,
  ) {
    this.cacheTtl = parseInt(this.configService.get<string>('CACHE_TTL', '300'));
  }

  async getIfscDetails(ifscCode: string): Promise<IfscResponseDto> {
    const normalizedIfsc = ifscCode.toUpperCase();
    this.logger.log(`Processing IFSC lookup request for: ${normalizedIfsc}`);

    const cacheKey = this.cacheService.getCacheKey(normalizedIfsc);
    const cachedData = await this.cacheService.get(cacheKey);
    
    if (cachedData) {
      this.logger.log(`Returning cached data for: ${normalizedIfsc}`);
      return { ...cachedData, source: 'cache' };
    }

    const dbData = await this.ifscRepository.findByIfscCode(normalizedIfsc);
    
    if (dbData && await this.ifscRepository.isDataFresh(dbData)) {
      this.logger.log(`Returning fresh database data for: ${normalizedIfsc}`);
      const responseDto = this.mapToResponseDto(dbData, 'database');
      await this.cacheService.set(cacheKey, responseDto, this.cacheTtl);
      return responseDto;
    }

    this.logger.log(`Fetching fresh data from external API for: ${normalizedIfsc}`);
    const apiService = this.externalApiFactory.getService('razorpay');
    
    try {
      const apiData = await apiService.fetchIfscData(normalizedIfsc);
      const savedData = await this.ifscRepository.createOrUpdate(normalizedIfsc, apiData);
      
      const responseDto = this.mapToResponseDto(savedData, 'api');
      await this.cacheService.set(cacheKey, responseDto, this.cacheTtl);
      
      this.logger.log(`Successfully processed and cached fresh data for: ${normalizedIfsc}`);
      return responseDto;
    } catch (error) {
      if (dbData) {
        this.logger.warn(`API failed, returning stale database data for: ${normalizedIfsc}`);
        const responseDto = this.mapToResponseDto(dbData, 'database-stale');
        return responseDto;
      }
      
      this.logger.error(`Complete failure for IFSC: ${normalizedIfsc}`, error.message);
      throw error;
    }
  }

  async searchByBank(bankName: string, limit: number = 10): Promise<IfscResponseDto[]> {
    try {
      const results = await this.ifscRepository.findByBank(bankName, limit);
      return results.map(data => this.mapToResponseDto(data, 'database'));
    } catch (error) {
      this.logger.error(`Error searching by bank: ${bankName}`, error.message);
      throw new HttpException('Search failed', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async searchByCity(city: string, limit: number = 10): Promise<IfscResponseDto[]> {
    try {
      const results = await this.ifscRepository.findByCity(city, limit);
      return results.map(data => this.mapToResponseDto(data, 'database'));
    } catch (error) {
      this.logger.error(`Error searching by city: ${city}`, error.message);
      throw new HttpException('Search failed', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getServiceStats(): Promise<any> {
    try {
      const dbStats = await this.ifscRepository.getStats();
      return {
        database: dbStats,
        cache: {
          ttl: this.cacheTtl,
          enabled: true
        },
        service: {
          version: '1.0.0',
          uptime: process.uptime(),
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      this.logger.error('Error getting service stats:', error.message);
      throw new HttpException('Stats unavailable', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async clearCache(): Promise<{ message: string }> {
    try {
      await this.cacheService.reset();
      this.logger.log('Cache cleared successfully');
      return { message: 'Cache cleared successfully' };
    } catch (error) {
      this.logger.error('Error clearing cache:', error.message);
      throw new HttpException('Failed to clear cache', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  private mapToResponseDto(data: any, source: string): IfscResponseDto {
    return {
      ifsc: data.ifsc,
      bank: data.bank,
      branch: data.branch,
      address: data.address,
      contact: data.contact,
      city: data.city,
      rtgs: data.rtgs,
      neft: data.neft,
      imps: data.imps,
      upi: data.upi,
      micr: data.micr,
      state: data.state,
      district: data.district,
      lastUpdated: data.lastUpdated || data.updatedAt,
      source
    };
  }
}