import { ApiProperty } from '@nestjs/swagger';

export class SeedResponseDto {
  @ApiProperty({ example: 'Database seeded successfully' })
  message: string;
}

export class DatabaseStatsDto {
  @ApiProperty({ example: 150000, description: 'Total number of records' })
  totalRecords: number;

  @ApiProperty({ 
    example: [{ _id: 'seed-data', count: 150000 }], 
    description: 'Records grouped by source' 
  })
  sources: { _id: string; count: number }[];

  @ApiProperty({ example: 50, description: 'Number of unique banks' })
  uniqueBanks: number;

  @ApiProperty({ 
    description: 'Sample record from database',
    example: {
      ifsc: 'ABHY0065001',
      bank: 'ABHYUDAYA COOPERATIVE BANK',
      branch: 'ABHYUDAYA COOPERATIVE BANK - BRANCH 65001',
      city: 'MUMBAI',
      state: 'MAHARASHTRA'
    }
  })
  sampleRecord: any;
}