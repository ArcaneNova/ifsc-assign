import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosResponse } from 'axios';
import { IExternalApiService, ExternalApiResponse } from '../interfaces/external-api.interface';

@Injectable()
export class RazorpayApiService implements IExternalApiService {
  private readonly logger = new Logger(RazorpayApiService.name);
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('RAZORPAY_API_BASE_URL', 'https://ifsc.razorpay.com');
  }

  async fetchIfscData(ifscCode: string): Promise<ExternalApiResponse> {
    try {
      this.logger.log(`Fetching IFSC data for: ${ifscCode}`);
      
      const response: AxiosResponse = await axios.get(`${this.baseUrl}/${ifscCode}`, {
        timeout: 10000,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'IFSC-Service/1.0'
        }
      });

      if (response.status === 200 && response.data) {
        this.logger.log(`Successfully fetched data for IFSC: ${ifscCode}`);
        return response.data;
      }

      throw new HttpException(
        'Invalid response from external API',
        HttpStatus.BAD_GATEWAY
      );
    } catch (error) {
      this.logger.error(`Error fetching IFSC data for ${ifscCode}:`, error.message);
      
      if (error.response?.status === 404) {
        throw new HttpException(
          `IFSC code '${ifscCode}' not found`,
          HttpStatus.NOT_FOUND
        );
      }
      
      if (error.code === 'ECONNABORTED') {
        throw new HttpException(
          'External API timeout',
          HttpStatus.REQUEST_TIMEOUT
        );
      }

      throw new HttpException(
        'Failed to fetch data from external API',
        HttpStatus.BAD_GATEWAY
      );
    }
  }
}

@Injectable()
export class ExternalApiFactory {
  constructor(private razorpayService: RazorpayApiService) {}

  getService(provider: string = 'razorpay'): IExternalApiService {
    switch (provider) {
      case 'razorpay':
        return this.razorpayService;
      default:
        throw new Error(`Unsupported API provider: ${provider}`);
    }
  }
}