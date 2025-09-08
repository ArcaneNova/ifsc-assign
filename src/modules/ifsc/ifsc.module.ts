import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { IfscController } from './controllers/ifsc.controller';
import { SeedController } from './controllers/seed.controller';
import { IfscService } from './services/ifsc.service';
import { SeedService } from './services/seed.service';
import { OfflineSeedService } from './services/offline-seed.service';
import { CacheService } from './services/cache.service';
import { RazorpayApiService, ExternalApiFactory } from './services/external-api.service';
import { IfscRepository } from './repositories/ifsc.repository';
import { Ifsc, IfscSchema } from './schemas/ifsc.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Ifsc.name, schema: IfscSchema }
    ])
  ],
  controllers: [IfscController, SeedController],
  providers: [
    IfscService,
    SeedService,
    OfflineSeedService,
    IfscRepository,
    CacheService,
    RazorpayApiService,
    ExternalApiFactory
  ],
  exports: [
    IfscService,
    SeedService,
    IfscRepository
  ]
})
export class IfscModule {}