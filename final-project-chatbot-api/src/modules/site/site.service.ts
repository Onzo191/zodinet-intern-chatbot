import { Mapper } from '@automapper/core';
import { InjectMapper } from '@automapper/nestjs';
import { S3 } from '@aws-sdk/client-s3';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { KnowledgeBaseStatus } from 'src/common/enums/knowledge-base-status.enum';
import { In, Not, Repository } from 'typeorm';
import { AwsS3Service } from '../../common/aws/aws.service';
import { SOCKET_EVENTS } from '../../common/constants/socket-constants';
import { AppearanceColor } from '../../common/enums/appearance-color.enum';
import { AppearancePosition } from '../../common/enums/appearance-position';
import { UserRole } from '../../common/enums/user-role.enum';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { getChatbotAppearanceCSS } from '../../common/utils/chatbot-appearance.util';
import { OriginValidatorService } from '../core/services/origin-validator.service';
import { UserDTO } from '../user/dto/user.dto';
import { UserService } from '../user/user.service';
import { CreateSiteDTO } from './dto/create-site.dto';
import { SiteDTO } from './dto/site.dto';
import { UpdateSiteDTO } from './dto/update-site.dto';
import { Site } from './entities/site.entity';
import { ConversationStatus } from '../../common/enums/conversation-status.enum';
import { Conversation } from '../conversation/entities/conversation.entity';

@Injectable()
export class SiteService {
  constructor(
    @InjectRepository(Site)
    private readonly siteRepository: Repository<Site>,
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>, // avoid circular dependency
    private readonly userService: UserService,
    // private readonly conversationService: ConversationService,
    @InjectMapper()
    private readonly mapper: Mapper,
    private readonly eventEmitter: EventEmitter2,
    @Inject('AWS_S3') private readonly s3Client: S3,
    private readonly awsS3Service: AwsS3Service,
    private readonly originValidatorService: OriginValidatorService,
  ) {}

  public async create(
    siteData: CreateSiteDTO,
    file?: Express.Multer.File,
  ): Promise<SiteDTO> {
    let logoKey: string | null = siteData.logo?.trim() || null;

    if (file) {
      const s3Key = `sites/${Date.now()}_${file.originalname}`;

      const { PutObjectCommand } = await import('@aws-sdk/client-s3');
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET_NAME!,
          Key: s3Key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      logoKey = s3Key;
    }

    const site = this.siteRepository.create({
      name: siteData.name.trim(),
      url: siteData.url.trim(),
      logo: logoKey,
      ownerId: siteData.ownerId,
      organizationId: siteData.organizationId,
      businessHours: siteData.businessHours || null,
      contactInfo: siteData.contactInfo || null,
      description: siteData.description?.trim() || null,
      chatbotInstructions: siteData.chatbotInstructions?.trim() || null,
      timezone: siteData.timezone || 'Asia/Ho_Chi_Minh',
      knowledgeBaseStatus: KnowledgeBaseStatus.READY,
    });

    try {
      const savedSite = await this.siteRepository.save(site);
      this.originValidatorService.addOrigin(siteData.url.trim());
      console.log(this.originValidatorService.listOrigins());
      return this.mapper.map(savedSite, SiteDTO, Site);
    } catch (error) {
      console.error('Error creating site:', error);
      throw new InternalServerErrorException('Failed to create site');
    }
  }

  public async update(
    id: string,
    updateSiteDTO: UpdateSiteDTO,
  ): Promise<SiteDTO> {
    const site = await this.siteRepository.findOne({ where: { id } });
    if (!site) {
      throw new NotFoundException(`Site with id ${id} not found`);
    }

    const oldUrl = site.url;

    const fieldsToUpdate: Partial<Site> = {
      name: updateSiteDTO.name?.trim(),
      url: updateSiteDTO.url?.trim(),
      ownerId: updateSiteDTO.ownerId,
      organizationId: updateSiteDTO.organizationId,
      businessHours: updateSiteDTO.businessHours,
      contactInfo: updateSiteDTO.contactInfo,
      description: updateSiteDTO.description?.trim() || null,
      chatbotInstructions: updateSiteDTO.chatbotInstructions?.trim() || null,
      timezone: updateSiteDTO.timezone,
      enable:
        updateSiteDTO.enable !== undefined
          ? !!updateSiteDTO.enable
          : site.enable,
    };

    Object.assign(site, fieldsToUpdate);

    try {
      const updatedSite = await this.siteRepository.save(site);

      if (oldUrl && updatedSite.url && oldUrl !== updatedSite.url) {
        this.originValidatorService.removeOrigin(oldUrl.trim());
        this.originValidatorService.addOrigin(updatedSite.url.trim());
        console.log(this.originValidatorService.listOrigins());
      }

      this.eventEmitter.emit(SOCKET_EVENTS.SITE.UPDATE, {
        payload: updatedSite.enable,
      });

      return this.mapper.map(updatedSite, Site, SiteDTO);
    } catch (error) {
      console.error('Error updating site:', error);
      throw new InternalServerErrorException('Failed to update site');
    }
  }

  public async updateEnableDisable(
    id: string,
    updateSiteDTO: UpdateSiteDTO,
  ): Promise<SiteDTO> {
    const site = await this.siteRepository.findOne({ where: { id } });
    if (!site) {
      throw new NotFoundException(`Site with id ${id} not found`);
    }

    // const openCount = await this.conversationRepository.count({
    //   where: {
    //     siteId: id,
    //     status: Not(
    //       In([
    //         ConversationStatus.CLOSEDBYAGENT,
    //         ConversationStatus.CLOSEDBYVISITOR,
    //         ConversationStatus.ARCHIVED,
    //       ]),
    //     ),
    //   },
    // });

    // if (openCount > 0) {
    //   throw new BadRequestException(
    //     'Cannot update site because it has at least one not-closed conversation',
    //   );
    // }

    site.enable =
      updateSiteDTO.enable !== undefined ? !!updateSiteDTO.enable : site.enable;

    try {
      const updatedSite = await this.siteRepository.save(site);

      this.eventEmitter.emit(SOCKET_EVENTS.SITE.UPDATE, {
        enable: updatedSite.enable,
        siteId: site.id,
      });

      return this.mapper.map(updatedSite, Site, SiteDTO);
    } catch (error) {
      console.error('Error updating site:', error);
      throw new InternalServerErrorException('Failed to update site');
    }
  }

  // public async update(
  //   id: string,
  //   updateSiteDTO: UpdateSiteDTO,
  // ): Promise<SiteDTO> {
  //   const site = await this.siteRepository.findOne({ where: { id } });
  //   if (!site) {
  //     throw new NotFoundException(`Site with id ${id} not found`);
  //   }

  //   const fieldsToUpdate: Partial<Site> = {
  //     name: updateSiteDTO.name?.trim(),
  //     url: updateSiteDTO.url?.trim(),
  //     ownerId: updateSiteDTO.ownerId,
  //     organizationId: updateSiteDTO.organizationId,
  //     businessHours: updateSiteDTO.businessHours,
  //     contactInfo: updateSiteDTO.contactInfo,
  //     description: updateSiteDTO.description?.trim() || null,
  //     chatbotInstructions: updateSiteDTO.chatbotInstructions?.trim() || null,
  //     timezone: updateSiteDTO.timezone,
  //     enable:
  //       updateSiteDTO.enable !== undefined
  //         ? !!updateSiteDTO.enable
  //         : site.enable,
  //   };

  //   Object.assign(site, fieldsToUpdate);

  //   try {
  //     const updatedSite = await this.siteRepository.save(site);
  //     this.eventEmitter.emit(SOCKET_EVENTS.SITE.UPDATE, {
  //       payload: updatedSite.enable,
  //     });
  //     return this.mapper.map(updatedSite, Site, SiteDTO);
  //   } catch (error) {
  //     console.error('Error updating site:', error);
  //     throw new InternalServerErrorException('Failed to update site');
  //   }
  // }

  public async findAll(
    query: PaginateQuery,
    userToken: IJwtPayload,
  ): Promise<Paginated<Site>> {
    const user: UserDTO = await this.userService.findOne(userToken.id);

    const queryBuilder = this.siteRepository
      .createQueryBuilder('site')
      .leftJoinAndSelect('site.owner', 'owner')
      .leftJoinAndSelect('site.organization', 'organization');
    // .leftJoinAndSelect('site.conversations', 'conversations');

    if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
      if (!user.organization?.id) {
        throw new Error('AGENT/ADMIN user must have organizationId');
      }
      queryBuilder.andWhere('site.organizationId = :orgId', {
        orgId: user.organization?.id,
      });
    }
    // else if (user.role === UserRole.ADMIN) {
    //   queryBuilder.andWhere('site.ownerId = :ownerId', { ownerId: user.id });
    // }

    return paginate<Site>(query, queryBuilder, {
      sortableColumns: ['id', 'name', 'url', 'createdAt', 'updatedAt'],
      searchableColumns: ['name', 'url', 'description'],
      filterableColumns: {
        id: true,
        name: true,
        url: true,
        'owner.name': true,
        'owner.email': true,
        'organization.name': true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
      // relations: ['owner', 'organization', 'conversations'],
      relations: ['owner', 'organization'],
    });
  }

  public async findOne(id: string): Promise<SiteDTO> {
    const site = await this.siteRepository.findOne({
      where: { id },
      // relations: ['organization', 'owner', 'documents', 'chunks'],
      relations: ['organization', 'owner', 'documents'],
    });
    if (!site) {
      throw new NotFoundException(`Site with id ${id} not found`);
    }
    return this.mapper.map(site, Site, SiteDTO);
  }

  public async findInfo(id: string): Promise<SiteDTO> {
    const site = await this.siteRepository.findOne({
      where: { id },
    });
    if (!site) {
      throw new NotFoundException(`Site with id ${id} not found`);
    }
    const dto = this.mapper.map(site, Site, SiteDTO);
    if (site.logo) {
      dto.logo = await this.awsS3Service.getPresignedUrl(site.logo);
    }
    return dto;
  }

  public async isEnable(id: string): Promise<boolean> {
    const site = await this.siteRepository.findOne({
      where: { id },
      select: ['enable'],
    });

    if (!site) {
      throw new NotFoundException(`Site with id ${id} not found`);
    }

    return site.enable;
  }

  public async remove(id: string): Promise<{ id: string }> {
    const site = await this.siteRepository.findOne({ where: { id } });
    if (!site) {
      throw new NotFoundException(`Site with id ${id} not found`);
    }
    await this.siteRepository.remove(site);
    return { id };
  }

  public async getAllUrls(): Promise<string[]> {
    const sites = await this.siteRepository.find({
      select: ['url'],
    });
    return sites.map((s) => s.url);
  }

  async findByDomain(url: string): Promise<Site> {
    const site = await this.siteRepository.findOne({ where: { url } });
    if (!site) throw new NotFoundException('Site not found');
    return site;
  }

  public async uploadChatbotAppearanceCSSToS3(
    siteId: string,
    color: AppearanceColor,
    position: AppearancePosition,
  ): Promise<{ s3Key: string; presignedUrl: string }> {
    const filename = `${siteId}-chatbot-appearance.css`;
    const cssContent = getChatbotAppearanceCSS(color, position);

    // Create S3 key for the CSS file
    const s3Key = `css/${filename}`;
    try {
      await this.awsS3Service.ensureObjectExists(s3Key);
      // If we reach here, the file exists, so delete it
      await this.awsS3Service.deleteObject(s3Key);
      if (
        color === AppearanceColor.DEFAULT &&
        position === AppearancePosition.DEFAULT
      ) {
        await this.siteRepository.update(
          { id: siteId },
          { chatbotCSSKey: undefined },
        );
        return {
          s3Key: '',
          presignedUrl: '',
        };
      }
      console.log(`Existing CSS file deleted: ${s3Key}`);
    } catch (error) {
      // File doesn't exist, which is fine - we'll create a new one
      console.log(`No existing CSS file to delete: ${s3Key}`);
    }

    // Convert CSS content to buffer
    const cssBuffer = Buffer.from(cssContent, 'utf-8');

    try {
      // Upload to S3 using your existing service
      const presignedUrl = await this.awsS3Service.uploadFilePresignMax(
        cssBuffer,
        s3Key,
        'text/css',
      );

      return {
        s3Key,
        presignedUrl,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to upload CSS file to S3: ${error.message}`,
      );
    } finally {
      await this.siteRepository.update(
        { id: siteId },
        { chatbotCSSKey: s3Key },
      );
    }
  }
}
