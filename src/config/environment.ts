import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export interface EnvironmentConfig {
  gloriaFood: {
    apiKey: string;
    baseUrl: string;
    timeout: number;
  };
  logging: {
    level: string;
  };
  app: {
    nodeEnv: string;
    port: number;
  };
}

export const config: EnvironmentConfig = {
  gloriaFood: {
    apiKey: process.env.GLORIA_FOOD_API_KEY || '',
    baseUrl: process.env.GLORIA_FOOD_BASE_URL || 'https://api.gloriafood.com',
    timeout: parseInt(process.env.GLORIA_FOOD_TIMEOUT || '30000', 10)
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info'
  },
  app: {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10)
  }
};

// Validate required environment variables
export function validateEnvironment(): void {
  const requiredVars = [
    'GLORIA_FOOD_API_KEY'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}\n` +
      'Please check your .env file or environment configuration.'
    );
  }
}
