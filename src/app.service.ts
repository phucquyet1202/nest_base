import { Injectable, Optional, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { getDataSourceToken } from '@nestjs/typeorm';

@Injectable()
export class AppService {
  constructor(
    private readonly configService: ConfigService,
    @Optional() @Inject(getDataSourceToken()) private readonly dataSource?: DataSource,
  ) {}

  getHello() {
    return {
      message: 'Welcome to NestJS Base API',
      version: '1.0.0',
    };
  }

  async getHealth() {
    const dbStatus = await this.checkDatabaseConnection();
    
    return {
      status: dbStatus.connected ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      environment: this.configService.get<string>('app.nodeEnv'),
      services: {
        database: dbStatus,
      },
    };
  }

  private async checkDatabaseConnection(): Promise<{
    connected: boolean;
    message?: string;
  }> {
    if (!this.dataSource) {
      return {
        connected: false,
        message: 'DataSource not available',
      };
    }

    try {
      await this.dataSource.query('SELECT 1');
      return { connected: true };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
