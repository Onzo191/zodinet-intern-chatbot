import { forwardRef, Module } from '@nestjs/common';
import { SiteService } from './site.service';
import { SiteController } from './site.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Site } from './entities/site.entity';
import { SiteProfile } from 'src/common/mappers/site.profile';
import { MapperModule } from 'src/common/mappers/mapper.module';
import { OrganizationModule } from '../organization/organization.module';
import { UserModule } from '../user/user.module';
import { AwsS3Service } from '../../common/aws/aws.service';
import { CoreModule } from '../core/core.module';
import { Conversation } from '../conversation/entities/conversation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Site, Conversation]),
    MapperModule,
    OrganizationModule,
    UserModule,
    forwardRef(() => CoreModule),
  ],
  // providers: [SiteService],
  providers: [SiteService, SiteProfile, AwsS3Service],
  controllers: [SiteController],
  exports: [SiteService],
})
export class SiteModule {}
