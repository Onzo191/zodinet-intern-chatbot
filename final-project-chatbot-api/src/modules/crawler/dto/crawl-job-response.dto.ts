import { CrawlJobData } from '../crawler.processor';

export interface CrawlJobResponseDto {
  id: string | number;
  status: string;
  jobData: CrawlJobData;
  createdAt?: Date;
  processedOn?: Date | null;
  finishedOn?: Date | null;
}
