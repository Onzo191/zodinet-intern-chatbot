import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SiteModule } from './modules/site/site.module';
import { UserModule } from './modules/user/user.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { AuthModule } from './modules/auth/auth.module';
import { ConversationModule } from './modules/conversation/conversation.module';

import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ConfigModule, ConfigService } from '@nestjs/config';
import { DocumentModule } from './modules/document/document.module';

import { BullModule } from '@nestjs/bull';

import { ConversationMetricModule } from './modules/conversation-metric/conversation-metric.module';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { TransformInterceptor } from './common/interceptors/message-response.interceptor';
import { MapperModule } from './common/mappers/mapper.module';
import { AwsModule } from './common/aws/aws.module';
import { DebugModule } from './modules/test/test.module';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { AuditLogSubscriber } from './modules/audit-log/audit-log.subscriber';
import { CoreModule } from './modules/core/core.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { NotificationModule } from './modules/notification/notification.module';
import { CrawlerModule } from './modules/crawler/crawler.module';
import { ChatModule } from './modules/chat/chat.module';
import { ProductCardModule } from './modules/product-card/product-card.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';

@Module({
  imports: [
    UserModule,
    SiteModule,
    OrganizationModule,
    AuthModule,
    ConversationModule,
    DocumentModule,
    MapperModule,
    AwsModule,
    DebugModule,
    ChatModule,
    ConversationMetricModule,

    AuditLogModule,

    CoreModule,

    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: config.get<string>('SMTP_SERVER_URI'),
        defaults: {
          from: '"ZodiBot" <hi.ai@zodinet.tech>',
        },
        // template: {
        //   dir: __dirname + '/templates',
        //   adapter: new HandlebarsAdapter(),
        //   options: {
        //     strict: true,
        //   },
        // },
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT') ?? '54325', 10),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        migrations: ['dist/migrations/*.js'],
        subscribers: [AuditLogSubscriber],
      }),
      inject: [ConfigService],
    }),

    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('REDIS_HOST'),
          port: config.get<number>('REDIS_PORT'),
          password: config.get('REDIS_PASSWORD'),
        },
        db: 0,
      }),
    }),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 100,
          // ttl: 36,
          // limit: 1,
        },
      ],
    }),

    NotificationModule,

    CrawlerModule,

    ProductCardModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard, // Apply throttling globally
    },
  ],
})
export class AppModule {}
