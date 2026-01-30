import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const config = configService.get('redis');
        return {
          store: redisStore as any,
          host: config.host,
          port: config.port,
          password: config.password,
          ttl: config.ttl,
        };
      },
    }),
  ],
  exports: [CacheModule],
})
export class RedisModule {}

