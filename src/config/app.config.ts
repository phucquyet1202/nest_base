import { registerAs } from '@nestjs/config';

export default registerAs('app', () => {
  const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : ['*'];

  const socketCorsOrigin = process.env.SOCKET_CORS_ORIGIN
    ? process.env.SOCKET_CORS_ORIGIN.split(',').map((o) => o.trim())
    : ['*'];

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    name: process.env.APP_NAME || 'NestJS Base',
    corsOrigin,
    socketCorsOrigin,
  };
});

