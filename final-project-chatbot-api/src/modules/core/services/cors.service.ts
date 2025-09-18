import { Injectable } from '@nestjs/common';
// Import your existing repository/service that handles the database table

@Injectable()
export class CorsService {
  constructor() {} // Inject your existing database service/repository here

  getAllowedOrigins(): string[] {
    const corsOriginEnv = process.env.CORS_ORIGIN_LIST;

    // Check if the environment variable exists and is not empty
    if (!corsOriginEnv || corsOriginEnv.trim() === '') {
      return [];
    }

    try {
      // Split by comma and trim whitespace from each origin
      const corsOriginList = corsOriginEnv
        .split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);

      return corsOriginList;
    } catch (error) {
      console.error('Failed to parse CORS_ORIGIN_LIST:', error);
      return [];
    }
  }

  async updateAllowedOrigins(origins: string[]): Promise<void> {
    // Update origins in your existing database table
    // await this.yourDatabaseService.updateOrigins(origins);
  }
}
