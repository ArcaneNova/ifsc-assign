import { Controller, Post, Delete, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SeedService } from '../services/seed.service';
import { OfflineSeedService } from '../services/offline-seed.service';
import { SeedResponseDto, DatabaseStatsDto } from '../dto/seed-response.dto';

@ApiTags('Database Seeding')
@Controller('seed')
export class SeedController {
  constructor(
    private readonly seedService: SeedService,
    private readonly offlineSeedService: OfflineSeedService
  ) {}

  @Post()
  @ApiOperation({ 
    summary: 'Seed database with IFSC data',
    description: 'Imports IFSC data from JSON files into the database. Skips if data already exists.'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Database seeded successfully',
    type: SeedResponseDto 
  })
  @ApiResponse({ 
    status: HttpStatus.INTERNAL_SERVER_ERROR, 
    description: 'Seeding failed' 
  })
  async seedDatabase(): Promise<SeedResponseDto> {
    await this.seedService.seedDatabase();
    return { message: 'Database seeded successfully' };
  }

  @Post('predefined')
  @ApiOperation({ 
    summary: 'Seed database with predefined IFSC codes',
    description: 'Seeds database with a curated list of real IFSC codes fetched from external API'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Database seeded with predefined codes successfully',
    type: SeedResponseDto 
  })
  async seedPredefined(): Promise<SeedResponseDto> {
    await this.seedService.seedFromPreDefinedList();
    return { message: 'Database seeded with predefined codes successfully' };
  }

  @Post('offline')
  @ApiOperation({ 
    summary: 'Seed database with offline IFSC data',
    description: 'Seeds database using only local JSON files without external API calls'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Database seeded offline successfully',
    type: SeedResponseDto 
  })
  async seedOffline(): Promise<SeedResponseDto> {
    await this.offlineSeedService.seedOfflineDatabase();
    return { message: 'Database seeded offline successfully' };
  }

  @Delete()
  @ApiOperation({ 
    summary: 'Clear all IFSC data from database',
    description: 'Removes all IFSC records from the database. Use with caution!'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Database cleared successfully',
    type: SeedResponseDto 
  })
  async clearDatabase(): Promise<SeedResponseDto> {
    await this.seedService.clearDatabase();
    return { message: 'Database cleared successfully' };
  }

  @Get('stats')
  @ApiOperation({ 
    summary: 'Get database statistics',
    description: 'Returns statistics about the seeded data including record counts and sources'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Database statistics retrieved successfully',
    type: DatabaseStatsDto 
  })
  async getDatabaseStats(): Promise<DatabaseStatsDto> {
    return await this.seedService.getDatabaseStats();
  }
}