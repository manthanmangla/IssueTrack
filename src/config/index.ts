import dotenv from 'dotenv';

dotenv.config();

interface Config {
  nodeEnv: string;
  port: number;
  database: {
    url: string;
  };
  jwt: {
    accessSecret: string;
    refreshSecret: string;
    accessExpiresIn: string;
    refreshExpiresIn: string;
  };
  bcrypt: {
    rounds: number;
  };
  pagination: {
    defaultPageSize: number;
    maxPageSize: number;
  };
}

function getEnvVar(name: string, defaultValue?: string): string {
  const value = process.env[name];
  if (!value && !defaultValue) {
    throw new Error(`Environment variable ${name} is required`);
  }
  return value || defaultValue!;
}

function getEnvNumber(name: string, defaultValue?: number): number {
  const value = process.env[name];
  if (!value && defaultValue === undefined) {
    throw new Error(`Environment variable ${name} is required`);
  }
  return value ? parseInt(value, 10) : defaultValue!;
}

export const config: Config = {
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  port: getEnvNumber('PORT', 3000),
  database: {
    url: getEnvVar('DATABASE_URL'),
  },
  jwt: {
    // Support both JWT_ACCESS_SECRET and legacy JWT_SECRET for access tokens.
    accessSecret: getEnvVar('JWT_ACCESS_SECRET', process.env.JWT_SECRET),
    refreshSecret: getEnvVar('JWT_REFRESH_SECRET'),
    accessExpiresIn: getEnvVar('JWT_ACCESS_EXPIRES_IN', '15m'),
    refreshExpiresIn: getEnvVar('JWT_REFRESH_EXPIRES_IN', '7d'),
  },
  bcrypt: {
    rounds: getEnvNumber('BCRYPT_ROUNDS', 12),
  },
  pagination: {
    defaultPageSize: getEnvNumber('DEFAULT_PAGE_SIZE', 20),
    maxPageSize: getEnvNumber('MAX_PAGE_SIZE', 100),
  },
};

// Validate JWT secrets are set and have minimum length
if (config.jwt.accessSecret.length < 32) {
  throw new Error('JWT_ACCESS_SECRET must be at least 32 characters long');
}

if (config.jwt.refreshSecret.length < 32) {
  throw new Error('JWT_REFRESH_SECRET must be at least 32 characters long');
}

