import { InjectQueue } from '@nestjs/bull';
import { BadRequestException, Injectable } from '@nestjs/common';
import axios from 'axios';
import { Job, Queue } from 'bull';
import puppeteer, { Page } from 'puppeteer-core';
import { Parser as Xml2JsParser } from 'xml2js';

import { JOB, QUEUE } from 'src/common/constants/mq.constants';
import { CrawlerStatus } from 'src/common/enums/crawler-status.enum';
import { CrawlJobData } from './crawler.processor';
import { CrawlJobResponseDto, CrawlRequestDto, CrawlResponseDto } from './dto';
import { ChatGateway } from '../chat/chat.gateway';
import { AwsS3Service } from '../../common/aws/aws.service';

const MAX_CRAWLABLE_URLS = 10;
const IS_PROD = process.env.NODE_ENV === 'production';
const LOCAL_CHROME_PATH = process.env.LOCAL_CHROME_PATH || '';
const PROD_CHROME_PATH = process.env.PROD_CHROME_PATH || '/usr/bin/chromium';

interface SitemapEntry {
  loc: string;
  lastmod?: string;
}

interface UrlEntry {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

interface ParsedXML {
  sitemapindex?: {
    sitemap: SitemapEntry | SitemapEntry[];
  };
  urlset?: {
    url: UrlEntry | UrlEntry[];
  };
}

export interface CrawlOptions {
  maxUrls?: number;
  timeout?: number;
}

@Injectable()
export class CrawlerService {
  constructor(
    @InjectQueue(QUEUE.CRAWLER) private crawlerQueue: Queue,
    private chatGateway: ChatGateway,
    private awsS3Service: AwsS3Service,
  ) {}

  async crawlSingle(dto: CrawlRequestDto, options?: CrawlOptions) {
    try {
      const jobData: CrawlJobData = {
        siteId: dto.siteId,
        url: dto.url,
        type: 'single',
        options,
      };

      const job = await this.crawlerQueue.add(
        JOB.CRAWLER.SINGLE_CRAWL,
        jobData,
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          // removeOnComplete: 10,
          // removeOnFail: 20,
        },
      );

      // init pending status
      const payload: CrawlJobResponseDto = {
        id: job.id,
        status: CrawlerStatus.PENDING,
        jobData: job.data as CrawlJobData,
        createdAt: new Date(job.timestamp),
      };
      this.chatGateway.handleCrawlerPending(payload);

      return {
        jobId: job.id,
        status: CrawlerStatus.PENDING,
        siteId: dto.siteId,
        url: dto.url,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new BadRequestException(errorMessage);
    }
  }

  async crawlAuto(dto: CrawlRequestDto, options?: CrawlOptions) {
    try {
      const jobData: CrawlJobData = {
        siteId: dto.siteId,
        url: this.getBaseUrl(dto.url),
        type: 'auto',
        options: {
          maxUrls: options?.maxUrls || MAX_CRAWLABLE_URLS,
          timeout: options?.timeout,
        },
      };

      const job = await this.crawlerQueue.add(JOB.CRAWLER.AUTO_CRAWL, jobData, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        // removeOnComplete: 10,
        // removeOnFail: 20,
      });

      // init pending status
      const payload: CrawlJobResponseDto = {
        id: job.id,
        status: CrawlerStatus.PENDING,
        jobData: job.data as CrawlJobData,
        createdAt: new Date(job.timestamp),
      };
      this.chatGateway.handleCrawlerPending(payload);

      return {
        jobId: job.id,
        status: CrawlerStatus.PENDING,
        siteId: dto.siteId,
        url: dto.url,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new BadRequestException(errorMessage);
    }
  }

  async getJobStatus(jobId: string): Promise<CrawlJobResponseDto> {
    const job = (await this.crawlerQueue.getJob(
      jobId,
    )) as Job<CrawlJobData> | null;

    if (!job) {
      throw new BadRequestException('Job not found');
    }

    const response: CrawlJobResponseDto = {
      id: job.id,
      status: await job.getState(),
      jobData: job.data,
      createdAt: new Date(job.timestamp),
      processedOn: job.processedOn ? new Date(job.processedOn) : null,
      finishedOn: job.finishedOn ? new Date(job.finishedOn) : null,
    };

    return response;
  }

  async getJobData(jobId: string): Promise<CrawlJobData> {
    const job = (await this.crawlerQueue.getJob(
      jobId,
    )) as Job<CrawlJobData> | null;

    if (!job) {
      throw new BadRequestException('Job not found');
    }

    return job.data;
  }

  // ==================================================
  // Helpers
  // ==================================================
  async crawlPage(url: string): Promise<CrawlResponseDto>;
  async crawlPage(urls: string[]): Promise<CrawlResponseDto[]>;
  async crawlPage(
    urlOrUrls: string | string[],
  ): Promise<CrawlResponseDto | CrawlResponseDto[]> {
    const urls = Array.isArray(urlOrUrls) ? urlOrUrls : [urlOrUrls];
    const browser = await puppeteer.launch({
      headless: 'shell',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
      ],
      executablePath: IS_PROD ? PROD_CHROME_PATH : LOCAL_CHROME_PATH,
    });

    try {
      const results: CrawlResponseDto[] = [];

      for (const url of urls) {
        const page = await browser.newPage();
        try {
          await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
          const data = await this.extractData(page);

          const { s3Key, pdfSize } = await this.uploadToS3(page);

          results.push({ url, ...data, pdfS3Key: s3Key, pdfSize });
        } catch (error) {
          results.push({
            url,
            error: error instanceof Error ? error.message : String(error),
          });
        } finally {
          await page.close();
        }
      }

      return Array.isArray(urlOrUrls) ? results : results[0];
    } finally {
      await browser.close();
    }
  }

  async getAllCrawlableUrls(
    baseUrl: string,
    maxUrls = MAX_CRAWLABLE_URLS,
  ): Promise<string[]> {
    const { disallowPatterns, sitemapUrls } = await this.parseRobots(baseUrl);
    const allUrls = await this.getAllSitemapUrls(baseUrl, sitemapUrls, maxUrls);
    const crawlableUrls = this.filterCrawlableUrls(allUrls, disallowPatterns);
    return crawlableUrls;
  }

  private getBaseUrl(url: string): string {
    const { hostname, protocol } = new URL(url);
    return `${protocol}//${hostname}`;
  }

  private async parseRobots(
    baseUrl: string,
  ): Promise<{ disallowPatterns: string[]; sitemapUrls: string[] }> {
    const robotsUrl = `${baseUrl}/robots.txt`;
    const disallowPatterns: string[] = [];
    const sitemapUrls: string[] = [];

    try {
      const response = await axios.get<string>(robotsUrl, { timeout: 10000 });
      const lines = response.data.split('\n');

      let isRelevantUserAgent = false;

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;

        const [directive, ...valueParts] = trimmed.split(':');
        const value = valueParts.join(':').trim();

        switch (directive.toLowerCase()) {
          case 'user-agent':
            isRelevantUserAgent =
              value === '*' || value.toLowerCase().includes('bot');
            break;

          case 'disallow':
            if (isRelevantUserAgent && value) {
              disallowPatterns.push(value);
            }
            break;

          case 'sitemap':
            if (value) {
              sitemapUrls.push(value);
            }
            break;
        }
      }
    } catch {
      console.warn('Could not fetch robots.txt - using defaults');
    }

    return { disallowPatterns, sitemapUrls };
  }

  private async getAllSitemapUrls(
    baseUrl: string,
    robotSitemaps: string[],
    max: number = MAX_CRAWLABLE_URLS,
  ): Promise<string[]> {
    const sitemapUrls = [...robotSitemaps];
    const defaultSitemap = `${baseUrl}/sitemap.xml`;
    if (!sitemapUrls.includes(defaultSitemap)) {
      sitemapUrls.push(defaultSitemap);
    }

    let collected: string[] = [];
    for (const sitemapUrl of sitemapUrls) {
      collected = await this.parseSitemap(sitemapUrl, max, collected);
      if (collected.length >= max) break;
    }

    return [...new Set(collected)].slice(0, max);
  }

  private async parseSitemap(
    sitemapUrl: string,
    max: number = MAX_CRAWLABLE_URLS,
    collected: string[] = [],
  ): Promise<string[]> {
    if (collected.length >= max) return collected;

    try {
      const response = await axios.get<string>(sitemapUrl, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CrawlerBot/1.0)',
        },
      });

      const parser = new Xml2JsParser({
        explicitArray: false,
        ignoreAttrs: true,
        trim: true,
      });

      const result = (await parser.parseStringPromise(
        response.data,
      )) as ParsedXML;

      if (result.sitemapindex?.sitemap && collected.length < max) {
        const sitemaps = Array.isArray(result.sitemapindex.sitemap)
          ? result.sitemapindex.sitemap
          : [result.sitemapindex.sitemap];

        for (const sitemap of sitemaps) {
          if (sitemap?.loc && collected.length < max) {
            await this.parseSitemap(sitemap.loc, max, collected);
          }
          if (collected.length >= max) break;
        }
      }

      if (result.urlset?.url && collected.length < max) {
        const urlEntries = Array.isArray(result.urlset.url)
          ? result.urlset.url
          : [result.urlset.url];

        for (const urlEntry of urlEntries) {
          if (urlEntry?.loc && collected.length < max) {
            collected.push(urlEntry.loc);
          }
          if (collected.length >= max) break;
        }
      }

      return collected;
    } catch {
      console.warn(`Could not parse sitemap: ${sitemapUrl}`);
      return collected;
    }
  }

  private filterCrawlableUrls(
    urls: string[],
    disallowPatterns: string[],
  ): string[] {
    if (disallowPatterns.length === 0) {
      return urls;
    }

    return urls.filter((url) => {
      try {
        const path = new URL(url).pathname;

        for (const pattern of disallowPatterns) {
          if (this.matchesRobotPattern(path, pattern)) {
            return false;
          }
        }

        return true;
      } catch {
        return false;
      }
    });
  }

  private matchesRobotPattern(path: string, pattern: string): boolean {
    if (pattern === '/') return true;
    if (pattern === '') return true;

    const regexPattern = pattern
      .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*');

    const regex = new RegExp('^' + regexPattern);
    return regex.test(path);
  }

  private async extractData(page: Page) {
    return await page.evaluate(() => {
      return {
        title: document.title,
        description:
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute('content') || '',
        text: document.body.innerText,
      };
    });
  }

  private async uploadToS3(
    page: Page,
  ): Promise<{ s3Key: string; pdfSize: number }> {
    const pdfBuffer = await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: {
        top: '0px',
        right: '0px',
        bottom: '0px',
        left: '0px',
      },
    });

    // Convert Uint8Array to Buffer
    const buffer = Buffer.from(pdfBuffer);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const urlPath = new URL(page.url()).pathname.replace(/\//g, '_') || 'index';
    const s3Key = `crawled-pdfs/${timestamp}_${urlPath}.pdf`;

    await this.awsS3Service.uploadBuffer(buffer, s3Key, 'application/pdf');

    return {
      s3Key,
      pdfSize: buffer.length,
    };
  }
}
