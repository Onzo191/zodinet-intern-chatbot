import { Process, Processor } from '@nestjs/bull';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { Job } from 'bull';

import { JOB, QUEUE } from 'src/common/constants/mq.constants';
import { CrawlerStatus } from 'src/common/enums/crawler-status.enum';
import { ChatGateway } from '../chat/chat.gateway';
import { DocumentService } from '../document/document.service';
import { VectorStoreService } from '../knowledge-base-chunk/services/vector-store.service';
import { CrawlerService } from './crawler.service';
import { CrawlJobResponseDto } from './dto';

export interface CrawlJobData {
  siteId: string;
  url: string;
  type: 'single' | 'auto';
  options?: {
    maxUrls?: number;
    timeout?: number;
  };
}

@Processor(QUEUE.CRAWLER)
@Injectable()
export class CrawlerProcessor {
  private logger = new Logger('CrawlerProcessor');

  constructor(
    private crawlerService: CrawlerService,
    private chatGateway: ChatGateway,
    private vectorStoreService: VectorStoreService,
    private documentService: DocumentService,
  ) {}

  @Process(JOB.CRAWLER.SINGLE_CRAWL)
  async handleSingleCrawl(job: Job<CrawlJobData>) {
    const jobData = job.data;
    const { url, siteId } = jobData;

    try {
      // =========  start:job  ========= //
      this.logger.log(
        '🚀 ~ CrawlerProcessor ~ handleSingleCrawl:bf ~ jobData: ' + url,
      );
      this.sendStatusUpdate(CrawlerStatus.PROCESSING, jobData);
      this.logger.log(
        '🚀 ~ CrawlerProcessor ~ handleSingleCrawl:at ~ jobData: ' + url,
      );

      const result = await this.crawlerService.crawlPage(url);
      if (!result.text) {
        this.sendStatusUpdate(CrawlerStatus.FAILED, jobData);
        throw new InternalServerErrorException('No crawlable URLs found');
      }

      // create document record
      await this.documentService.createDocumentFromCrawl(siteId, result);
      // await this.convertDataIntoVector(jobData, result);

      this.sendStatusUpdate(CrawlerStatus.COMPLETED, jobData);
      // =========  end:job  ========= //

      return { siteId, url };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error : new Error(String(error));

      this.logger.error(`Error in handleSingleCrawl: ${errorMessage.message}`);
      this.sendStatusUpdate(CrawlerStatus.FAILED, jobData);

      throw new InternalServerErrorException(errorMessage);
    }
  }

  @Process(JOB.CRAWLER.AUTO_CRAWL)
  async handleAutoCrawl(job: Job<CrawlJobData>) {
    const jobData = job.data;
    const { url, siteId, options } = jobData;

    try {
      // =========  start:job  ========= //
      this.sendStatusUpdate(CrawlerStatus.PROCESSING, jobData);

      const baseUrl = this.getBaseUrl(url);
      const urls = await this.crawlerService.getAllCrawlableUrls(
        baseUrl,
        options?.maxUrls,
      );

      // if do not get any urls, throw an error
      if (!urls || urls.length === 0) {
        this.sendStatusUpdate(CrawlerStatus.FAILED, jobData);
        throw new InternalServerErrorException('No crawlable URLs found');
      }

      const results = await this.crawlerService.crawlPage(urls);
      for (const result of results) {
        await this.documentService.createDocumentFromCrawl(siteId, result);
        // await this.convertDataIntoVector(jobData, result);
      }

      this.sendStatusUpdate(CrawlerStatus.COMPLETED, jobData);
      // =========  end:job  ========= //

      return { siteId, urls };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error : new Error(String(error));

      this.sendStatusUpdate(CrawlerStatus.FAILED, jobData);

      throw new InternalServerErrorException(errorMessage);
    }
  }

  // ==================================================
  // Helpers
  // ==================================================
  private sendStatusUpdate(status: CrawlerStatus, data: CrawlJobData) {
    const payload: CrawlJobResponseDto = {
      id: data.siteId,
      status: status,
      jobData: data,
    };

    switch (status) {
      case CrawlerStatus.PENDING:
        this.chatGateway.handleCrawlerPending(payload);
        break;
      case CrawlerStatus.PROCESSING:
        this.chatGateway.handleCrawlerProcessing(payload);
        break;
      case CrawlerStatus.COMPLETED:
        this.chatGateway.handleCrawlerCompleted(payload);
        break;
      case CrawlerStatus.FAILED:
        this.chatGateway.handleCrawlerFailed(payload);
        break;
      default:
        this.logger.warn(`Unknown crawler status`);
    }
  }

  private getBaseUrl(url: string): string {
    const { hostname, protocol } = new URL(url);
    return `${protocol}//${hostname}`;
  }
}
