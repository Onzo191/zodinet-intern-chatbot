import { forwardRef, Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { MapperModule } from 'src/common/mappers/mapper.module';
import { UserProfile } from 'src/common/mappers/user.profile';
import { OrganizationModule } from '../organization/organization.module';
import { AwsS3Service } from 'src/common/aws/aws.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    MapperModule,
    forwardRef(() => OrganizationModule),
  ],
  // providers: [UserService],
  providers: [UserService, UserProfile, AwsS3Service],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
