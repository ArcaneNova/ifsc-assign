import { 
  Controller, 
  Get, 
  Param, 
  Query, 
  HttpStatus, 
  Delete,
  ValidationPipe,
  UsePipes
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiParam, 
  ApiQuery 
} from '@nestjs/swagger';
import { IfscService } from '../services/ifsc.service';
import { IfscQueryDto } from '../dto/ifsc-query.dto';
import { IfscResponseDto } from '../dto/ifsc-response.dto';

@ApiTags('IFSC')
@Controller('ifsc')
export class IfscController {
  constructor(private readonly ifscService: IfscService) {}

  @Get(':ifsc')
  @ApiOperation({ 
    summary: 'Get IFSC details by IFSC code',
    description: 'Fetches bank details for the provided IFSC code with intelligent caching and data freshness management'
  })
  @ApiParam({ 
    name: 'ifsc', 
    description: 'IFSC code (11 characters)', 
    example: 'HDFC0CAGSBK' 
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'IFSC details retrieved successfully',
    type: IfscResponseDto 
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'IFSC code not found' 
  })
  @ApiResponse({ 
    status: HttpStatus.BAD_REQUEST, 
    description: 'Invalid IFSC code format' 
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getIfscDetails(@Param() params: IfscQueryDto): Promise<IfscResponseDto> {
    return await this.ifscService.getIfscDetails(params.ifsc);
  }

  @Get('search/bank')
  @ApiOperation({ 
    summary: 'Search IFSC codes by bank name',
    description: 'Returns a list of IFSC codes for banks matching the search term'
  })
  @ApiQuery({ 
    name: 'name', 
    description: 'Bank name to search for', 
    example: 'HDFC' 
  })
  @ApiQuery({ 
    name: 'limit', 
    description: 'Maximum number of results', 
    example: 10, 
    required: false 
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bank search results',
    type: [IfscResponseDto] 
  })
  async searchByBank(
    @Query('name') bankName: string,
    @Query('limit') limit: number = 10
  ): Promise<IfscResponseDto[]> {
    return await this.ifscService.searchByBank(bankName, limit);
  }

  @Get('search/city')
  @ApiOperation({ 
    summary: 'Search IFSC codes by city name',
    description: 'Returns a list of IFSC codes for branches in the specified city'
  })
  @ApiQuery({ 
    name: 'name', 
    description: 'City name to search for', 
    example: 'Mumbai' 
  })
  @ApiQuery({ 
    name: 'limit', 
    description: 'Maximum number of results', 
    example: 10, 
    required: false 
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'City search results',
    type: [IfscResponseDto] 
  })
  async searchByCity(
    @Query('name') cityName: string,
    @Query('limit') limit: number = 10
  ): Promise<IfscResponseDto[]> {
    return await this.ifscService.searchByCity(cityName, limit);
  }

  @Get('admin/stats')
  @ApiOperation({ 
    summary: 'Get service statistics',
    description: 'Returns comprehensive statistics about the IFSC service including database and cache metrics'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Service statistics'
  })
  async getStats(): Promise<any> {
    return await this.ifscService.getServiceStats();
  }

  @Delete('admin/cache')
  @ApiOperation({ 
    summary: 'Clear cache',
    description: 'Clears all cached IFSC data from Redis cache'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Cache cleared successfully'
  })
  async clearCache(): Promise<{ message: string }> {
    return await this.ifscService.clearCache();
  }
}