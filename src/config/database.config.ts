import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

type DatabaseType =
  | 'postgres'
  | 'mysql'
  | 'mariadb'
  | 'mssql'
  | 'mongodb';

interface DatabaseConfig {
  type: DatabaseType;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database?: string;
  synchronize: boolean;
  logging: boolean;
  ssl?: boolean | { rejectUnauthorized: boolean };
  retryAttempts: number;
  retryDelay: number;
  autoLoadEntities: boolean;
  keepConnectionAlive: boolean;
  extra?: Record<string, any>;
}

const getDatabaseType = (): DatabaseType => {
  const dbType = (process.env.DB_TYPE || 'postgres').toLowerCase();
  const validTypes: DatabaseType[] = [
    'postgres',
    'mysql',
    'mariadb',
    'mssql',
    'mongodb',
  ];
  return validTypes.includes(dbType as DatabaseType)
    ? (dbType as DatabaseType)
    : 'postgres';
};

const getDefaultPort = (type: DatabaseType): number => {
  const portMap: Record<DatabaseType, number> = {
    postgres: 5432,
    mysql: 3306,
    mariadb: 3306,
    mssql: 1433,
    mongodb: 27017,
  };
  return portMap[type] || 5432;
};

const buildPostgresConfig = (): Partial<TypeOrmModuleOptions> => {
  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'nest_base',
    ssl:
      process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : process.env.DB_SSL === 'true',
  };
};

const buildMySQLConfig = (): Partial<TypeOrmModuleOptions> => {
  return {
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'nest_base',
    extra: {
      charset: 'utf8mb4',
      timezone: process.env.DB_TIMEZONE || '+00:00',
    },
  };
};

const buildMariaDBConfig = (): Partial<TypeOrmModuleOptions> => {
  return {
    type: 'mariadb',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'nest_base',
    extra: {
      charset: 'utf8mb4',
      timezone: process.env.DB_TIMEZONE || '+00:00',
    },
  };
};

const buildMSSQLConfig = (): Partial<TypeOrmModuleOptions> => {
  return {
    type: 'mssql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    username: process.env.DB_USERNAME || 'sa',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'nest_base',
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
    },
  };
};

const buildMongoDBConfig = (): Partial<TypeOrmModuleOptions> => {
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '27017', 10);
  const database = process.env.DB_DATABASE || 'nest_base';
  const username = process.env.DB_USERNAME;
  const password = process.env.DB_PASSWORD;

  let url = `mongodb://${host}:${port}/${database}`;
  if (username && password) {
    url = `mongodb://${username}:${password}@${host}:${port}/${database}`;
  }

  return {
    type: 'mongodb',
    url,
    database,
  } as any;
};

const buildDatabaseConfig = (): TypeOrmModuleOptions => {
  const dbType = getDatabaseType();
  const defaultPort = getDefaultPort(dbType);

  const baseConfig: DatabaseConfig = {
    type: dbType,
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
    retryAttempts: parseInt(process.env.DB_RETRY_ATTEMPTS || '5', 10),
    retryDelay: parseInt(process.env.DB_RETRY_DELAY || '3000', 10),
    autoLoadEntities: true,
    keepConnectionAlive: true,
  };

  let typeSpecificConfig: Partial<TypeOrmModuleOptions> = {};

  switch (dbType) {
    case 'postgres':
      typeSpecificConfig = buildPostgresConfig();
      break;
    case 'mysql':
      typeSpecificConfig = buildMySQLConfig();
      break;
    case 'mariadb':
      typeSpecificConfig = buildMariaDBConfig();
      break;
    case 'mssql':
      typeSpecificConfig = buildMSSQLConfig();
      break;
    case 'mongodb':
      typeSpecificConfig = buildMongoDBConfig();
      break;
    default:
      typeSpecificConfig = buildPostgresConfig();
  }

  return {
    ...baseConfig,
    ...typeSpecificConfig,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    logger: baseConfig.logging ? 'advanced-console' : undefined,
  } as TypeOrmModuleOptions;
};

export default registerAs('database', buildDatabaseConfig);
