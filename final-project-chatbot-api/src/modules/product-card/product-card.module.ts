import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductCard } from './entities/product-card.entity';
import { ProductCardService } from './product-card.service';
import { ProductCardController } from './product-card.controller';
import { UserModule } from '../user/user.module';
import { DocumentModule } from '../document/document.module';
import { OrganizationModule } from '../organization/organization.module';
import { SiteModule } from '../site/site.module';
import { AwsS3Service } from '../../common/aws/aws.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductCard]),
    UserModule,
    DocumentModule,
    OrganizationModule,
    SiteModule,
  ],
  controllers: [ProductCardController],
  providers: [ProductCardService, AwsS3Service],
  exports: [ProductCardService],
})
export class ProductCardModule {}
