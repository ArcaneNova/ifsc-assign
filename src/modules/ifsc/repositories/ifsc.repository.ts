import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Ifsc, IfscDocument } from '../schemas/ifsc.schema';
import { ExternalApiResponse } from '../interfaces/external-api.interface';

@Injectable()
export class IfscRepository {
  private readonly logger = new Logger(IfscRepository.name);
  private readonly refreshDays: number;

  constructor(
    @InjectModel(Ifsc.name) private ifscModel: Model<IfscDocument>,
    private configService: ConfigService,
  ) {
    this.refreshDays = parseInt(this.configService.get<string>('DATA_REFRESH_DAYS', '7'));
  }

  async findByIfscCode(ifscCode: string): Promise<IfscDocument | null> {
    try {
      return await this.ifscModel.findOne({ ifsc: ifscCode.toUpperCase() }).exec();
    } catch (error) {
      this.logger.error(`Error finding IFSC ${ifscCode}:`, error.message);
      return null;
    }
  }

  async isDataFresh(ifscData: IfscDocument): Promise<boolean> {
    if (ifscData.source === 'offline-seed') {
      this.logger.log(`Data freshness check for ${ifscData.ifsc}: fresh (offline-seed source)`);
      return true;
    }

    const refreshThreshold = new Date();
    refreshThreshold.setDate(refreshThreshold.getDate() - this.refreshDays);
    
    const isFresh = ifscData.lastUpdated >= refreshThreshold;
    this.logger.log(
      `Data freshness check for ${ifscData.ifsc}: ${isFresh ? 'fresh' : 'stale'} 
       (last updated: ${ifscData.lastUpdated.toISOString()}, threshold: ${refreshThreshold.toISOString()})`
    );
    
    return isFresh;
  }

  async createOrUpdate(ifscCode: string, apiData: ExternalApiResponse): Promise<IfscDocument> {
    try {
      const updateData = {
        ifsc: apiData.IFSC || ifscCode.toUpperCase(),
        bank: apiData.BANK,
        branch: apiData.BRANCH,
        address: apiData.ADDRESS,
        contact: apiData.CONTACT || '',
        city: apiData.CITY,
        rtgs: apiData.RTGS || false,
        neft: apiData.NEFT || false,
        imps: apiData.IMPS || false,
        upi: apiData.UPI || false,
        micr: apiData.MICR || '',
        state: apiData.STATE,
        district: apiData.DISTRICT || apiData.CITY,
        lastUpdated: new Date(),
        source: 'razorpay'
      };

      const result = await this.ifscModel.findOneAndUpdate(
        { ifsc: ifscCode.toUpperCase() },
        updateData,
        { 
          upsert: true, 
          new: true, 
          runValidators: true 
        }
      ).exec();

      this.logger.log(`Successfully saved/updated IFSC data for: ${ifscCode}`);
      return result;
    } catch (error) {
      this.logger.error(`Error saving IFSC data for ${ifscCode}:`, error.message);
      throw error;
    }
  }

  async findByBank(bankName: string, limit: number = 10): Promise<IfscDocument[]> {
    try {
      return await this.ifscModel
        .find({ bank: new RegExp(bankName, 'i') })
        .limit(limit)
        .sort({ lastUpdated: -1 })
        .exec();
    } catch (error) {
      this.logger.error(`Error finding bank data for ${bankName}:`, error.message);
      return [];
    }
  }

  async findByCity(city: string, limit: number = 10): Promise<IfscDocument[]> {
    try {
      return await this.ifscModel
        .find({ city: new RegExp(city, 'i') })
        .limit(limit)
        .sort({ lastUpdated: -1 })
        .exec();
    } catch (error) {
      this.logger.error(`Error finding city data for ${city}:`, error.message);
      return [];
    }
  }

  async getStats(): Promise<any> {
    try {
      const total = await this.ifscModel.countDocuments();
      const banks = await this.ifscModel.distinct('bank');
      const states = await this.ifscModel.distinct('state');
      
      const refreshThreshold = new Date();
      refreshThreshold.setDate(refreshThreshold.getDate() - this.refreshDays);
      
      const fresh = await this.ifscModel.countDocuments({ 
        lastUpdated: { $gte: refreshThreshold } 
      });

      return {
        totalRecords: total,
        uniqueBanks: banks.length,
        uniqueStates: states.length,
        freshRecords: fresh,
        staleRecords: total - fresh,
        refreshThresholdDays: this.refreshDays
      };
    } catch (error) {
      this.logger.error('Error getting repository stats:', error.message);
      return null;
    }
  }
}