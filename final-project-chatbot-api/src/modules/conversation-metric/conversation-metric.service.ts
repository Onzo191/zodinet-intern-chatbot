import { Injectable, NotFoundException } from '@nestjs/common';
import { SiteService } from '../site/site.service';
import { Repository } from 'typeorm';
import { ConversationMetrics } from './entities/conversation-metric.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateConversationMetricsDTO } from '../conversation/dto/create-conversation.dto';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { ConversationService } from '../conversation/services/conversation.service';
import { UpdateConversationMetricDTO } from './dto/update-conversation-metric.dto';

interface ConversationAnalyticsRaw {
  date: string;
  conversationCount: string;
  avgDuration: string | null;
  handoffCount: string;
  feedbacks: string;
}

interface DailyAnalytics {
  date: string;
  conversationCount: number;
  avgDuration: number;
  handoffCount: number;
  handoffRate: number;
  aiResolvedCount: number;
  aiResolvedRate: number;
}

type DailyAnalyticsWithFeedback = DailyAnalytics & {
  feedbacks: string[];
};

@Injectable()
export class ConversationMetricService {
  constructor(
    private readonly siteService: SiteService,
    private readonly conversationService: ConversationService,
    @InjectRepository(ConversationMetrics)
    private readonly conversationMetricRepository: Repository<ConversationMetrics>,
  ) {}

  public async getDailySiteAnalytics(
    siteId: string,
    days = 30,
  ): Promise<DailyAnalyticsWithFeedback[]> {
    const site = await this.siteService.findOne(siteId);
    if (!site) {
      throw new NotFoundException('Site not found');
    }

    const rawData = (await this.conversationService.getDailySiteAnalytics(
      siteId,
      days,
    )) as ConversationAnalyticsRaw[];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result: DailyAnalyticsWithFeedback[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const isoDate = date.toISOString().split('T')[0];

      const dayData = rawData.find((r) =>
        new Date(r.date).toISOString().startsWith(isoDate),
      );

      if (dayData) {
        const conversationCount = Number(dayData.conversationCount || 0);
        const avgDuration = dayData.avgDuration
          ? Math.round(Number(dayData.avgDuration))
          : 0;
        const handoffCount = Number(dayData.handoffCount || 0);
        const aiResolvedCount = conversationCount - handoffCount;

        const feedbacks = Array.isArray(dayData.feedbacks)
          ? dayData.feedbacks
              .map((f) => {
                try {
                  return typeof f === 'string' ? JSON.parse(f) : f;
                } catch {
                  return null;
                }
              })
              .filter((f) => f !== null)
          : [];

        result.push({
          date: isoDate + 'T00:00:00.000Z',
          conversationCount,
          avgDuration,
          handoffCount,
          handoffRate:
            conversationCount > 0
              ? Math.round((handoffCount / conversationCount) * 100)
              : 0,
          aiResolvedCount,
          aiResolvedRate:
            conversationCount > 0
              ? Math.round((aiResolvedCount / conversationCount) * 100)
              : 0,
          feedbacks,
        });
      } else {
        result.push({
          date: isoDate + 'T00:00:00.000Z',
          conversationCount: 0,
          avgDuration: 0,
          handoffCount: 0,
          handoffRate: 0,
          aiResolvedCount: 0,
          aiResolvedRate: 0,
          feedbacks: [],
        });
      }
    }

    return result;
  }

  public async create(dto: CreateConversationMetricsDTO) {
    const site = await this.siteService.findOne(dto.siteId);
    if (!site) {
      throw new NotFoundException(`Site with ID ${dto.siteId} not found`);
    }

    const metrics = this.conversationMetricRepository.create({
      site,
      date: dto.date,
      conversationCount: dto.conversationCount,
      avgDuration: dto.avgDuration,
      handoffCount: dto.handoffCount,
    });

    const saved = await this.conversationMetricRepository.save(metrics);
    return saved;
  }

  public async findAll(
    query: PaginateQuery,
  ): Promise<Paginated<ConversationMetrics>> {
    const result = await paginate<ConversationMetrics>(
      query,
      this.conversationMetricRepository,
      {
        sortableColumns: [
          'id',
          'date',
          'conversationCount',
          'avgDuration',
          'handoffCount',
          'createdAt',
        ],
        searchableColumns: [],
        filterableColumns: {
          'site.id': true,
          date: true,
        },
        defaultSortBy: [['date', 'DESC']],
        relations: ['site'],
      },
    );

    return result;
  }

  public async findOne(id: string) {
    const metrics = await this.conversationMetricRepository.findOne({
      where: { id },
      relations: ['site'],
    });
    if (!metrics) {
      throw new NotFoundException(
        `ConversationMetrics with id ${id} not found`,
      );
    }
    return metrics;
  }

  public async update(id: string, dto: UpdateConversationMetricDTO) {
    const metrics = await this.conversationMetricRepository.findOne({
      where: { id },
      relations: ['site'],
    });
    if (!metrics) {
      throw new NotFoundException(
        `ConversationMetrics with id ${id} not found`,
      );
    }

    if (dto.siteId) {
      const site = await this.siteService.findOne(dto.siteId);
      if (!site) {
        throw new NotFoundException(`Site with ID ${dto.siteId} not found`);
      }
      metrics.siteId = site.id;
    }

    Object.assign(metrics, dto);
    const updated = await this.conversationMetricRepository.save(metrics);

    return updated;
  }

  public async remove(id: string) {
    const result = await this.conversationMetricRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(
        `ConversationMetrics with id ${id} not found`,
      );
    }
    return id;
  }
}
