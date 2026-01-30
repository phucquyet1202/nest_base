import { Module, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const logger = new Logger('DatabaseModule');
        const config = configService.get<TypeOrmModuleOptions>('database');
        
        if (!config) {
          throw new Error('Database configuration not found');
        }

        const dbConfig = config as any;
        const dbType = dbConfig.type || process.env.DB_TYPE || 'postgres';
        
        let dbInfo: any = { type: dbType };
        
        if (dbType === 'mongodb') {
          dbInfo.url = dbConfig.url || 'mongodb://localhost:27017/nest_base';
          logger.log(`Connecting to MongoDB: ${dbInfo.url.replace(/\/\/.*@/, '//***:***@')}`);
        } else {
          const host = dbConfig.host || 'localhost';
          const port = dbConfig.port || 5432;
          const database = dbConfig.database || 'nest_base';
          const username = dbConfig.username || 'root';
          
          dbInfo = {
            type: dbType,
            host,
            port,
            database,
            username,
          };
          logger.log(`Connecting to ${dbType}: ${host}:${port}/${database} as ${username}`);
        }

        logger.warn(`⚠️  Make sure ${dbType} is running and credentials are correct in .env file`);
        logger.warn('📝 If connection fails, check: DB_TYPE, DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE in .env');
        
        if (dbType === 'postgres') {
          logger.warn('🔑 Common PostgreSQL password issues:');
          logger.warn('   1. Check DB_PASSWORD in .env matches your PostgreSQL password');
          logger.warn('   2. Try: psql -U postgres -h localhost to test connection');
          logger.warn('   3. Reset password: ALTER USER postgres WITH PASSWORD \'new_password\';');
        }

        return {
          ...config,
          logger: config.logging ? 'advanced-console' : undefined,
        };
      },
    }),
  ],
})
export class DatabaseModule {}

