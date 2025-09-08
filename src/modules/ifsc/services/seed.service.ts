import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { promises as fs } from 'fs';
import { join } from 'path';
import axios from 'axios';
import { Ifsc, IfscDocument } from '../schemas/ifsc.schema';
import { ExternalApiFactory } from './external-api.service';

interface BankData {
  code: string;
  ifsc: string;
  micr: string;
  iin: string;
  ach_credit: boolean;
  ach_debit: boolean;
  apbs: boolean;
  nach_debit: boolean;
  type: string;
  upi: boolean;
}

interface IfscMapping {
  [key: string]: number[];
}

interface SubletMapping {
  [key: string]: string;
}

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(Ifsc.name) private ifscModel: Model<IfscDocument>,
    private externalApiFactory: ExternalApiFactory,
  ) {}

  async seedDatabase(): Promise<void> {
    try {
      this.logger.log('Starting database seeding process...');

      const seedDataCount = await this.ifscModel.countDocuments({ source: 'seed-data' });
      if (seedDataCount > 0) {
        this.logger.log(`Database already contains ${seedDataCount} seed records. Skipping seed.`);
        return;
      }

      const [banksData, ifscData, subletData] = await Promise.all([
        this.loadBanksData(),
        this.loadIfscData(),
        this.loadSubletData()
      ]);

      this.logger.log(`Loaded ${Object.keys(banksData).length} banks, ${Object.keys(ifscData).length} IFSC mappings, ${Object.keys(subletData).length} sublet mappings`);

      // Generate all possible IFSC codes from the data
      const ifscCodes = this.generateIfscCodes(ifscData);
      this.logger.log(`Generated ${ifscCodes.length} IFSC codes to process`);

      // Process in smaller batches to avoid overwhelming the external API
      const batchSize = 50; // Smaller batches for API calls
      const maxBatches = 20; // Limit for demo purposes
      let totalProcessed = 0;
      let successfulInserts = 0;

      for (let batchIndex = 0; batchIndex < Math.min(maxBatches, Math.ceil(ifscCodes.length / batchSize)); batchIndex++) {
        const batch = ifscCodes.slice(batchIndex * batchSize, (batchIndex + 1) * batchSize);
        
        this.logger.log(`Processing batch ${batchIndex + 1}/${Math.min(maxBatches, Math.ceil(ifscCodes.length / batchSize))} (${batch.length} codes)`);
        
        const batchResults = await this.processBatch(batch, banksData);
        
        if (batchResults.length > 0) {
          try {
            await this.ifscModel.insertMany(batchResults, { ordered: false });
            successfulInserts += batchResults.length;
            this.logger.log(`Successfully inserted ${batchResults.length} records`);
          } catch (error) {
            this.logger.warn(`Some records in batch failed to insert: ${error.message}`);
            // Try inserting one by one for better error handling
            for (const record of batchResults) {
              try {
                await this.ifscModel.create(record);
                successfulInserts++;
              } catch (singleError) {
                this.logger.warn(`Failed to insert ${record.ifsc}: ${singleError.message}`);
              }
            }
          }
        }

        totalProcessed += batch.length;
        
        // Add delay between batches to be respectful to the API
        await this.delay(1000);
      }

      const finalCount = await this.ifscModel.countDocuments();
      this.logger.log(`Database seeding completed. Processed ${totalProcessed} codes, inserted ${successfulInserts} records. Final count: ${finalCount} records`);

    } catch (error) {
      this.logger.error('Database seeding failed:', error);
      throw error;
    }
  }

  private async processBatch(ifscCodes: string[], banksData: Record<string, BankData>): Promise<Partial<IfscDocument>[]> {
    const apiService = this.externalApiFactory.getService('razorpay');
    const results: Partial<IfscDocument>[] = [];

    for (const ifscCode of ifscCodes) {
      try {
        this.logger.debug(`Fetching data for ${ifscCode}`);
        const apiData = await apiService.fetchIfscData(ifscCode);
        
        const record: Partial<IfscDocument> = {
          ifsc: apiData.IFSC || ifscCode,
          bank: apiData.BANK || 'Unknown Bank',
          branch: apiData.BRANCH || 'Unknown Branch',
          address: apiData.ADDRESS || 'Address not available',
          contact: apiData.CONTACT || '',
          city: apiData.CITY || 'Unknown City',
          rtgs: apiData.RTGS || false,
          neft: apiData.NEFT || false,
          imps: apiData.IMPS || false,
          upi: apiData.UPI || false,
          micr: apiData.MICR || '',
          state: apiData.STATE || 'Unknown State',
          district: apiData.DISTRICT || apiData.CITY || 'Unknown District',
          lastUpdated: new Date(),
          source: 'seed-data'
        };

        results.push(record);
        
        // Small delay between API calls
        await this.delay(100);
        
      } catch (error) {
        this.logger.warn(`Failed to fetch data for ${ifscCode}: ${error.message}`);
        // Continue with next IFSC code
      }
    }

    return results;
  }

  private async loadBanksData(): Promise<Record<string, BankData>> {
    const filePath = join(process.cwd(), 'banks.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  }

  private async loadIfscData(): Promise<IfscMapping> {
    const filePath = join(process.cwd(), 'IFSC.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  }

  private async loadSubletData(): Promise<SubletMapping> {
    const filePath = join(process.cwd(), 'sublet.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  }

  private generateIfscCodes(ifscData: IfscMapping): string[] {
    const codes: string[] = [];
    
    // Take a sample from each bank for demonstration
    for (const [bankCode, branchNumbers] of Object.entries(ifscData)) {
      // Take first 10 branch numbers from each bank to keep demo manageable
      const sampleBranches = branchNumbers.slice(0, 10);
      
      for (const branchNumber of sampleBranches) {
        const ifscCode = this.generateIfscCode(bankCode, branchNumber);
        codes.push(ifscCode);
      }
    }
    
    return codes;
  }

  private generateIfscCode(bankCode: string, branchNumber: number): string {
    return `${bankCode}0${branchNumber.toString().padStart(6, '0')}`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async seedFromPreDefinedList(): Promise<void> {
    try {
      this.logger.log('Seeding from pre-defined list of known IFSC codes...');

      const knownIfscCodes = [
        'SBIN0001739', 'HDFC0000001', 'ICIC0000001', 'AXIS0000001', 'PUNB0000001',
        'BARB0000001', 'CNRB0000001', 'UBIN0000001', 'IOBA0000001', 'BKID0000001',
        'ALLA0000001', 'INDB0000001', 'ANDB0000001', 'CORP0000001', 'VIJB0000001',
        'IDIB0000001', 'UTIB0000001', 'CBIN0000001', 'MAHB0000001', 'UCBA0000001'
      ];

      const batchResults = await this.processBatch(knownIfscCodes, {});
      
      if (batchResults.length > 0) {
        await this.ifscModel.insertMany(batchResults, { ordered: false });
        this.logger.log(`Successfully seeded ${batchResults.length} records from pre-defined list`);
      }

      const finalCount = await this.ifscModel.countDocuments();
      this.logger.log(`Pre-defined seeding completed. Final count: ${finalCount} records`);

    } catch (error) {
      this.logger.error('Pre-defined seeding failed:', error);
      throw error;
    }
  }

  async clearDatabase(): Promise<void> {
    try {
      const result = await this.ifscModel.deleteMany({});
      this.logger.log(`Cleared ${result.deletedCount} records from database`);
    } catch (error) {
      this.logger.error('Failed to clear database:', error);
      throw error;
    }
  }

  async getDatabaseStats(): Promise<any> {
    try {
      const total = await this.ifscModel.countDocuments();
      const sources = await this.ifscModel.aggregate([
        { $group: { _id: '$source', count: { $sum:1 } } }
      ]);
      const banks = await this.ifscModel.distinct('bank');
      
      return {
        totalRecords: total,
        sources: sources,
        uniqueBanks: banks.length,
        sampleRecord: await this.ifscModel.findOne().lean()
      };
    } catch (error) {
      this.logger.error('Failed to get database stats:', error);
      throw error;
    }
  }
}