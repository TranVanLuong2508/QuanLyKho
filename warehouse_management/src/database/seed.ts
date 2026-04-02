import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DatabaseSeederService } from './database-seeder.service';

async function bootstrap() {
    console.log('Creating application context...');
    const app = await NestFactory.createApplicationContext(AppModule, {
        logger: ['error', 'warn', 'log'],
    });

    console.log('Getting seeder service...');
    const seeder = app.get(DatabaseSeederService);

    console.log('🌱 Starting database seeding...\n');

    try {
        await seeder.seed();
        console.log('\n✅ Seeding completed successfully!');
    } catch (error) {
        console.error('\n❌ Seeding failed:');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        if (error.stack) {
            console.error('Stack trace:', error.stack);
        }
        process.exit(1);
    } finally {
        await app.close();
    }
}

bootstrap().catch(error => {
    console.error('Bootstrap error:', error);
    process.exit(1);
});
