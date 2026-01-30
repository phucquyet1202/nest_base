export class DatabaseHelper {
  static formatConnectionString(config: {
    host: string;
    port: number;
    database: string;
    username: string;
  }): string {
    return `postgresql://${config.username}@${config.host}:${config.port}/${config.database}`;
  }

  static getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      
      if (message.includes('password authentication failed')) {
        return 'Database password authentication failed. Please check DB_PASSWORD in .env file.';
      }
      
      if (message.includes('connection refused')) {
        return 'Cannot connect to database. Please ensure PostgreSQL is running.';
      }
      
      if (message.includes('database') && message.includes('does not exist')) {
        return 'Database does not exist. Please create the database first.';
      }
      
      if (message.includes('timeout')) {
        return 'Database connection timeout. Please check network and database status.';
      }
    }
    
    return 'Unknown database error occurred.';
  }

  static validateConfig(config: {
    host?: string;
    port?: number;
    username?: string;
    password?: string;
    database?: string;
  }): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.host) {
      errors.push('DB_HOST is required');
    }

    if (!config.port || config.port <= 0) {
      errors.push('DB_PORT must be a valid port number');
    }

    if (!config.username) {
      errors.push('DB_USERNAME is required');
    }

    if (!config.password) {
      errors.push('DB_PASSWORD is required');
    }

    if (!config.database) {
      errors.push('DB_DATABASE is required');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

