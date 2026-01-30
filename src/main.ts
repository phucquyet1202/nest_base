import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { AppBootstrap } from './config/app.bootstrap';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  AppBootstrap.setupValidation(app);
  AppBootstrap.setupCors(app, configService);
  await AppBootstrap.startServer(app, configService);
}

bootstrap();
