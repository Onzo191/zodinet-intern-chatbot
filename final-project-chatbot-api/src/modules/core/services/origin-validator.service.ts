import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { SiteService } from 'src/modules/site/site.service';

@Injectable()
export class OriginValidatorService {
  private allowedOrigins: Set<string>;

  constructor(
    @Inject(forwardRef(() => SiteService))
    private readonly siteService: SiteService,
  ) {}
  async onModuleInit() {
    const originList = await this.siteService.getAllUrls();
    const envOriginList =
      process.env.CORS_ORIGIN_LIST?.split(',')
        .map((o) => o.trim())
        .filter(Boolean) || [];
    const combined = Array.from(new Set([...originList, ...envOriginList]));
    this.allowedOrigins = new Set(combined);
  }

  isAllowed(origin?: string): boolean {
    return !!origin && this.allowedOrigins.has(origin);
  }

  addOrigin(origin: string) {
    this.allowedOrigins.add(origin);
  }

  removeOrigin(origin: string) {
    this.allowedOrigins.delete(origin);
  }

  listOrigins(): string[] {
    return [...this.allowedOrigins];
  }
}
