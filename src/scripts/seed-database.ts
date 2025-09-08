import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SeedService } from '../modules/ifsc/services/seed.service';
import { OfflineSeedService } from '../modules/ifsc/services/offline-seed.service';

async function seedDatabase() {
  console.log('🌱 Starting database seeding...');
  
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] });
  
  try {
    const seedService = app.get(SeedService);
    const offlineSeedService = app.get(OfflineSeedService);
    
    const command = process.argv[2];
    
    switch (command) {
      case 'seed':
        await seedService.seedDatabase();
        console.log('✅ Database seeding completed successfully!');
        break;

      case 'predefined':
        await seedService.seedFromPreDefinedList();
        console.log('✅ Database seeded with predefined codes successfully!');
        break;

      case 'offline':
        await offlineSeedService.seedOfflineDatabase();
        console.log('✅ Database seeded offline successfully!');
        break;
        
      case 'clear':
        await seedService.clearDatabase();
        console.log('🗑️ Database cleared successfully!');
        break;
        
      case 'stats':
        const stats = await seedService.getDatabaseStats();
        console.log('📊 Database Statistics:');
        console.table(stats);
        break;
        
      default:
        console.log('Usage:');
        console.log('  npm run seed:data        - Seed the database with IFSC data');
        console.log('  npm run seed:predefined  - Seed with predefined real IFSC codes');
        console.log('  npm run seed:offline     - Seed with offline local data only');
        console.log('  npm run seed:clear       - Clear all data from database');
        console.log('  npm run seed:stats       - Show database statistics');
        break;
    }
    
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await app.close();
    process.exit(0);
  }
}

seedDatabase();