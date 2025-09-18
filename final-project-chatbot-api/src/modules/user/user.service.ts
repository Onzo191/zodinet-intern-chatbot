import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';

import { User } from './entities/user.entity';
import { UserDTO } from './dto/user.dto';
import { UpdateUserDTO } from './dto/update-user.dto';
import { CreateUserDTO } from './dto/create-user.dto';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { OrganizationService } from '../organization/organization.service';
import { AgentAvailabilityStatus } from 'src/common/enums/agent-availability-status.enum';
import { S3 } from '@aws-sdk/client-s3';
import { AwsS3Service } from 'src/common/aws/aws.service';
import { Organization } from '../organization/entities/organization.entity';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UserRole } from '../../common/enums/user-role.enum';
import { UserStatsDTO } from './dto/user-stats.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectMapper() private readonly mapper: Mapper,
    private readonly organizationService: OrganizationService,
    @Inject('AWS_S3') private readonly s3Client: S3,
    private readonly awsS3Service: AwsS3Service,
  ) {}

  public async validateUser(
    email: string,
    password: string,
  ): Promise<UserDTO | null> {
    const user: User | null = await this.userRepository.findOneBy({ email });

    if (user?.password) {
      const isValidUser = await bcrypt.compare(password, user.password);
      if (isValidUser) {
        return plainToInstance(UserDTO, user);
      }
    }

    return null;
  }

  public async isUsedEmail(email: string): Promise<boolean> {
    const user: User | null = await this.userRepository.findOneBy({ email });
    return user !== null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
      relations: ['organization'],
    });
  }

  public async findUserById(id: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['organization'],
    });
  }

  public async findOne(id: string): Promise<UserDTO> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['sites', 'organization'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const dto = this.mapper.map<User, UserDTO>(user, User, UserDTO);
    // dto.organizationId = user.organizationId ?? user.organization?.id ?? null;

    if (user.avatar) {
      dto.avatar = await this.awsS3Service.getPresignedUrl(user.avatar);
    }

    return dto;
  }

  public async create(createUserData: CreateUserDTO): Promise<UserDTO> {
    const { ...rest } = createUserData;
    rest.email = rest.email.toLowerCase().trim();

    const existingUser = await this.userRepository.findOneBy({
      email: rest.email,
    });
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    const user = this.userRepository.create(rest);
    user.password = await bcrypt.hash(user.password, 10);

    try {
      const savedUser = await this.userRepository.save(user);
      return this.mapper.map<User, UserDTO>(savedUser, User, UserDTO);
    } catch (error) {
      console.error('Failed to create a user:', error);
      throw new InternalServerErrorException('Failed to create a user');
    }
  }

  public async findAll(
    query: PaginateQuery,
    user: IJwtPayload,
  ): Promise<Paginated<UserDTO>> {
    const currentUser: UserDTO = await this.findOne(user.id);

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.organization', 'organization')
      .leftJoinAndSelect('user.sites', 'sites');

    if (
      currentUser.role === UserRole.AGENT ||
      currentUser.role === UserRole.ADMIN
    ) {
      if (!currentUser.organization?.id) {
        throw new Error('AGENT/ADMIN user must have organizationId');
      }
      queryBuilder.andWhere('organization.id = :orgId', {
        orgId: currentUser.organization.id,
      });
    }

    const result = await paginate<User>(query, queryBuilder, {
      sortableColumns: ['id', 'name', 'email', 'role', 'avatar', 'bio'],
      searchableColumns: ['name', 'email'],
      filterableColumns: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        bio: true,
        organizationId: true,
        availabilityStatus: true,
        'organization.name': true,
        'sites.name': true,
      },
      defaultSortBy: [['id', 'ASC']],
    });

    return {
      ...result,
      data: await Promise.all(
        result.data.map(async (u) => {
          const dto = this.mapper.map(u, User, UserDTO);

          if (u.avatar) {
            dto.avatar = await this.awsS3Service.getPresignedUrl(u.avatar);
          }

          return dto;
        }),
      ),
    } as Paginated<UserDTO>;
  }

  public async update(id: string, updateData: UpdateUserDTO): Promise<UserDTO> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    if (updateData.password) {
      if (!updateData.oldPassword) {
        throw new BadRequestException(
          'Old password is required to change password',
        );
      }

      const isMatch = await bcrypt.compare(
        updateData.oldPassword,
        user.password,
      );
      if (!isMatch) {
        throw new BadRequestException('Old password is incorrect');
      }

      updateData.password = await bcrypt.hash(updateData.password, 10);
    } else {
      delete updateData.password;
    }

    delete updateData.oldPassword;

    this.userRepository.merge(user, updateData);

    try {
      const updated = await this.userRepository.save(user);
      return this.mapper.map<User, UserDTO>(updated, User, UserDTO);
    } catch (error) {
      console.error('Failed to update a user:', error);
      throw new InternalServerErrorException('Failed to update a user');
    }
  }

  public async adminUpdate(
    id: string,
    updateData: UpdateUserDTO,
  ): Promise<UserDTO> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['organization'],
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    if ('organizationId' in updateData) {
      if (updateData.organizationId === null) {
        user.organization = null;
      } else if (updateData.organizationId !== undefined) {
        user.organization = { id: updateData.organizationId } as Organization;
      }
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    } else {
      delete updateData.password;
    }

    this.userRepository.merge(user, updateData);

    try {
      const saved = await this.userRepository.save(user);
      return this.mapper.map<User, UserDTO>(saved, User, UserDTO);
    } catch (err) {
      console.error('Failed to update user:', err);
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  public async remove(id: string): Promise<{ id: string }> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }

    try {
      await this.userRepository.delete(id);
      return { id: user.id };
    } catch (error) {
      console.error('Failed to delete a user:', error);
      throw new InternalServerErrorException('Failed to delete a user');
    }
  }

  public async findByOrganizationId(organizationId: string): Promise<User[]> {
    try {
      return await this.userRepository.find({
        where: { organizationId },
        relations: ['organization'],
      });
    } catch (error) {
      console.error('Failed to find users by organization:', error);
      return [];
    }
  }

  public async findAvailableAgentsBySkillTags(
    topicTags: string[],
  ): Promise<User[]> {
    return this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: 'AGENT' })
      .andWhere('user.availabilityStatus = :status', { status: 'online' })
      .andWhere('user.isOnBreak = false')
      .andWhere(
        topicTags.map((tag, i) => `user.skillTags LIKE :tag${i}`).join(' OR '),
        Object.fromEntries(topicTags.map((tag, i) => [`tag${i}`, `%${tag}%`])),
      )
      .getMany();
  }

  public async updateAvailabilityStatus(
    userId: string,
    status: AgentAvailabilityStatus,
  ): Promise<void> {
    await this.userRepository.update(userId, { availabilityStatus: status });
  }

  async updateAvatar(userId: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');

    const s3Key = `avatars/${Date.now()}_${file.originalname}`;

    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME!,
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return await this.userRepository.update(userId, { avatar: s3Key });
  }

  async getUserWithAvatar(user: UserDTO): Promise<Partial<UserDTO>> {
    const bucket = process.env.AWS_S3_BUCKET_NAME!;

    let avatarUrl: string | null = null;
    if (user.avatar) {
      avatarUrl = await this.awsS3Service.getPresignedUrl(user.avatar);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: avatarUrl ?? '',
    };
  }

  async getProfile(userId: string): Promise<Partial<UserDTO>> {
    const user = await this.findOne(userId);
    return user;
  }

  async getUserStats(user: IJwtPayload): Promise<UserStatsDTO> {
    if (user.role === UserRole.SUPERADMIN) {
      const allUsers = await this.userRepository.find();
      const totalUsers = allUsers.length;
      const superAdmin = allUsers.filter(
        (user) => user.role === UserRole.SUPERADMIN,
      ).length;
      const admin = allUsers.filter(
        (user) => user.role === UserRole.ADMIN,
      ).length;
      const agent = allUsers.filter(
        (user) => user.role === UserRole.AGENT,
      ).length;
      const customer = allUsers.filter(
        (user) => user.role === UserRole.CUSTOMER,
      ).length;

      return {
        totalUsers,
        superAdmin,
        admin,
        agent,
        customer,
      };
    }

    const currentUser = await this.userRepository.findOne({
      where: { id: user.id },
      select: ['organizationId'],
    });

    if (!currentUser) {
      throw new NotFoundException('User not found');
    }

    if (!currentUser.organizationId) {
      throw new BadRequestException('User is not assigned to any organization');
    }

    const users = await this.findByOrganizationId(currentUser.organizationId);
    const totalUsers = users.length;
    const admin = users.filter((user) => user.role === UserRole.ADMIN).length;
    const agent = users.filter((user) => user.role === UserRole.AGENT).length;
    const customer = users.filter(
      (user) => user.role === UserRole.CUSTOMER,
    ).length;

    return {
      totalUsers,
      superAdmin: 0,
      admin,
      agent,
      customer,
    };
  }
}
