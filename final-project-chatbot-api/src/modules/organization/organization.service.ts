import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateOrganizationDTO } from './dto/update-organization.dto';
import { Organization } from './entities/organization.entity';
import { CreateOrganizationDTO } from './dto/create-organization.dto';
import { OrganizationDTO } from './dto/organization.dto';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UserService } from '../user/user.service';
import { UserDTO } from '../user/dto/user.dto';
import { UserRole } from '../../common/enums/user-role.enum';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectMapper()
    private readonly mapper: Mapper,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  public async create(dto: CreateOrganizationDTO): Promise<OrganizationDTO> {
    const existing = await this.organizationRepository.findOne({
      where: { slug: dto.slug.trim() },
    });
    if (existing) {
      throw new ConflictException(
        `Organization with slug "${dto.slug}" already exists`,
      );
    }

    const organization = this.organizationRepository.create({
      name: dto.name.trim(),
      slug: dto.slug.trim(),
    });

    try {
      const savedOrg = await this.organizationRepository.save(organization);
      return this.mapper.map<Organization, OrganizationDTO>(
        savedOrg,
        Organization,
        OrganizationDTO,
      );
    } catch (error) {
      console.error('Failed to create organization:', error);
      throw new InternalServerErrorException('Failed to create organization');
    }
  }

  public async findOne(id: string): Promise<OrganizationDTO> {
    const org = await this.organizationRepository.findOne({
      where: { id },
      relations: ['sites', 'users'],
    });

    if (!org) {
      throw new NotFoundException(`Organization with id ${id} not found`);
    }

    return this.mapper.map<Organization, OrganizationDTO>(
      org,
      Organization,
      OrganizationDTO,
    );
  }

  public async findAll(
    query: PaginateQuery,
    userToken: IJwtPayload,
  ): Promise<Paginated<OrganizationDTO>> {
    const user: UserDTO = await this.userService.findOne(userToken.id);

    const queryBuilder = this.organizationRepository
      .createQueryBuilder('organization')
      .leftJoinAndSelect('organization.sites', 'sites')
      .leftJoinAndSelect('organization.users', 'users');

    if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
      if (!user.organization?.id) {
        throw new Error('AGENT/ADMIN user must have organizationId');
      }
      queryBuilder.andWhere('organization.id = :orgId', {
        orgId: user.organization.id,
      });
    }

    const result = await paginate<Organization>(query, queryBuilder, {
      sortableColumns: ['id', 'name', 'slug', 'createdAt', 'updatedAt'],
      searchableColumns: ['name', 'slug'],
      filterableColumns: {
        id: true,
        name: true,
        slug: true,
        'sites.name': true,
        'users.name': true,
        'users.email': true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
      relations: ['sites', 'users'],
    });

    return {
      ...result,
      data: result.data.map((org) =>
        this.mapper.map(org, Organization, OrganizationDTO),
      ),
    } as Paginated<OrganizationDTO>;
  }

  public async update(
    id: string,
    updateData: UpdateOrganizationDTO,
  ): Promise<OrganizationDTO> {
    const org = await this.organizationRepository.findOne({ where: { id } });

    if (!org) {
      throw new NotFoundException(`Organization with id ${id} not found`);
    }

    Object.assign(org, updateData);

    const updated = await this.organizationRepository.save(org);

    return this.mapper.map(updated, Organization, OrganizationDTO);
  }

  public async remove(id: string): Promise<{ id: string }> {
    const org = await this.organizationRepository.findOne({ where: { id } });
    if (!org) {
      throw new NotFoundException(`Organization with id "${id}" not found`);
    }
    await this.organizationRepository.remove(org);
    return { id };
  }
}
