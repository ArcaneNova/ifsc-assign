import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): object {
    return {
      message: 'IFSC Service API',
      version: '1.0.0',
      status: 'operational'
    };
  }

  getHealth(): object {
    return {
      service: 'IFSC Service API',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: '1.0.0'
    };
  }
}