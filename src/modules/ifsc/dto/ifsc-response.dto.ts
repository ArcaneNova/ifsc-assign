import { ApiProperty } from '@nestjs/swagger';

export class IfscResponseDto {
  @ApiProperty({ example: 'HDFC0CAGSBK', description: 'IFSC code' })
  ifsc: string;

  @ApiProperty({ example: 'HDFC BANK', description: 'Bank name' })
  bank: string;

  @ApiProperty({ example: 'HDFC BANK LTD-CANARA GARDEN', description: 'Branch name' })
  branch: string;

  @ApiProperty({ 
    example: 'KARNATAKA GUNJ, DHARWAD, KARNATAKA - 580001', 
    description: 'Branch address' 
  })
  address: string;

  @ApiProperty({ example: '1800-270-3333', description: 'Contact number' })
  contact: string;

  @ApiProperty({ example: 'DHARWAD', description: 'City' })
  city: string;

  @ApiProperty({ example: true, description: 'RTGS support' })
  rtgs: boolean;

  @ApiProperty({ example: true, description: 'NEFT support' })
  neft: boolean;

  @ApiProperty({ example: true, description: 'IMPS support' })
  imps: boolean;

  @ApiProperty({ example: true, description: 'UPI support' })
  upi: boolean;

  @ApiProperty({ example: '580002007', description: 'MICR code' })
  micr: string;

  @ApiProperty({ example: 'KARNATAKA', description: 'State' })
  state: string;

  @ApiProperty({ example: 'DHARWAD', description: 'District' })
  district: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z', description: 'Last updated timestamp' })
  lastUpdated: Date;

  @ApiProperty({ example: 'database', description: 'Data source (database/api/cache)' })
  source: string;
}