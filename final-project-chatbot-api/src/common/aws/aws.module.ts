import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3 } from '@aws-sdk/client-s3';
import { AwsS3Controller } from './aws.controller';
import { AwsS3Service } from './aws.service';

@Global()
@Module({
  providers: [
    {
      provide: 'AWS_S3',
      useFactory: (config: ConfigService) => {
        const endpoint = config.get<string>('AWS_S3_BUCKET_URL');
        return new S3({
          region: config.get<string>('AWS_S3_BUCKET_REGION'),
          credentials: {
            accessKeyId: config.get<string>('AWS_S3_ACCESS_KEY_ID') ?? '',
            secretAccessKey:
              config.get<string>('AWS_S3_SECRET_ACCESS_KEY') ?? '',
          },
          endpoint: endpoint?.startsWith('http')
            ? endpoint
            : `https://${endpoint}`,
          forcePathStyle: true,
        });
      },
      inject: [ConfigService],
    },
    AwsS3Service,
  ],
  controllers: [AwsS3Controller],
  exports: ['AWS_S3', AwsS3Service],
})
export class AwsModule {}
