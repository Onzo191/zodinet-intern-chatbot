import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';

import { CrawlerService, CrawlOptions } from './crawler.service';
import { CrawlJobResponseDto, CrawlRequestDto } from './dto';

@ApiTags('Crawler')
// @ApiBearerAuth()
// @UseGuards(JwtAuthGuard)
@Controller({
  path: '/crawler',
  version: '1',
})
export class CrawlerController {
  constructor(private readonly crawlerService: CrawlerService) {}

  @Post('single')
  @ApiQuery({ name: 'timeout', required: false, type: Number })
  async crawlSingle(
    @Body() dto: CrawlRequestDto,
    @Query('timeout') timeout?: number,
  ) {
    const options: CrawlOptions = {
      timeout: timeout ? parseInt(timeout.toString()) : undefined,
    };

    return this.crawlerService.crawlSingle(dto, options);
  }

  @Post('auto')
  @ApiQuery({ name: 'maxUrls', required: false, type: Number })
  @ApiQuery({ name: 'timeout', required: false, type: Number })
  async crawlAuto(
    @Body() dto: CrawlRequestDto,
    @Query('maxUrls') maxUrls?: number,
    @Query('timeout') timeout?: number,
  ) {
    const options: CrawlOptions = {
      maxUrls: maxUrls ? parseInt(maxUrls.toString()) : undefined,
      timeout: timeout ? parseInt(timeout.toString()) : undefined,
    };

    return this.crawlerService.crawlAuto(dto, options);
  }

  @Get('job/:id')
  async getJobStatus(@Param('id') jobId: string): Promise<CrawlJobResponseDto> {
    return this.crawlerService.getJobStatus(jobId);
  }
}
