import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export class AppBootstrap {
  static setupValidation(app: INestApplication): void {
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
  }

  static setupCors(app: INestApplication, configService: ConfigService): void {
    const corsOrigin = configService.get<string[]>('app.corsOrigin') || ['*'];

    app.enableCors({
      origin: corsOrigin.includes('*')
        ? true
        : (origin, callback) => {
            if (!origin || corsOrigin.includes(origin)) {
              callback(null, true);
            } else {
              callback(new Error('Not allowed by CORS'));
            }
          },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
  }

  static async startServer(
    app: INestApplication,
    configService: ConfigService,
  ): Promise<void> {
    const port = configService.get<number>('app.port') || 3000;
    const nodeEnv = configService.get<string>('app.nodeEnv');
    const appName = configService.get<string>('app.name');

    await app.listen(port);

    console.log(`\n🚀 ${appName}`);
    console.log(`📍 Environment: ${nodeEnv}`);
    console.log(`🌐 Server running on: http://localhost:${port}`);
    console.log(`📡 Health check: http://localhost:${port}/health\n`);
  }
}

