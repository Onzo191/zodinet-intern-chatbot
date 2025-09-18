import { INestApplicationContext, Injectable, Logger } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';
import { OriginValidatorService } from '../../modules/core/services/origin-validator.service';

export class CustomSocketAdapter extends IoAdapter {
  private readonly logger = new Logger(CustomSocketAdapter.name);
  private originValidator: OriginValidatorService;
  private _app: INestApplicationContext;

  constructor(app: INestApplicationContext) {
    super(app);

    // Get the origin validator from the app context
    try {
      this.originValidator = app.get(OriginValidatorService);
      this.logger.log('✅ OriginValidatorService loaded successfully');
    } catch (error) {
      this.logger.error(
        '❌ Failed to load OriginValidatorService:',
        error.message,
      );
      // Continue without origin validation
    }
  }

  createIOServer(port: number, options?: ServerOptions) {
    this.logger.log(`🚀 Creating Socket.IO server on port ${port}`);

    const serverOptions: any = {
      ...options,
      cors: {
        origin: (origin, callback) => {
          this.logger.debug(`🔍 CORS check for origin: ${origin || 'null'}`);

          try {
            if (this.originValidator) {
              const isAllowed = this.originValidator.isAllowed(origin);

              if (isAllowed) {
                this.logger.debug(`✅ Origin allowed: ${origin || 'null'}`);
                callback(null, true);
              } else {
                this.logger.warn(`❌ Origin blocked: ${origin}`);
                callback(new Error('Origin not allowed by CORS policy'));
              }
            } else {
              // Fallback: allow all if no validator
              this.logger.warn('⚠️ No origin validator - allowing all origins');
              callback(null, true);
            }
          } catch (error) {
            this.logger.error('💥 CORS validation error:', error);
            // Allow on error to prevent complete blockage
            callback(null, true);
          }
        },
        methods: ['GET', 'POST'],
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization'],
      },
      allowEIO3: true,
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
    };

    // Create the Socket.IO server
    const server = super.createIOServer(port, serverOptions);

    this.logger.log('✅ Socket.IO server created successfully');

    server.use((socket, next) => {
      const origin = socket.handshake.headers.origin;
      this.logger.log(`Socket connection attempt from origin: ${origin}`);
      if (this.originValidator.isAllowed(origin)) {
        this.logger.log('Socket connection attempt ');

        return next();
      }
      this.logger.warn(`Unauthorized origin: ${origin}`);
      return next(new Error('Unauthorized origin'));
    });
    return server;
  }
}
