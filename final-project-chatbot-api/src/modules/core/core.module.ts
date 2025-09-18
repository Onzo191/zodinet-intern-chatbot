import { forwardRef, Global, Module } from '@nestjs/common';
import { CoreController } from './core.controller';
import { CoreService } from './services/core.service';
import { CorsService } from './services/cors.service';
import { SiteModule } from '../site/site.module';
import { OriginValidatorService } from './services/origin-validator.service';

@Global()
@Module({
  imports: [forwardRef(() => SiteModule)],
  controllers: [CoreController],
  providers: [CoreService, CorsService, OriginValidatorService],
  exports: [CorsService, OriginValidatorService],
})
export class CoreModule {}
