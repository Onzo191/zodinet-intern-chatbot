import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductCard } from './entities/product-card.entity';
import { CreateProductCardDTO } from './dto/create-product-card.dto';
import { UpdateProductCardDTO } from './dto/update-product-card.dto';
import { SiteService } from '../site/site.service';
import { OrganizationService } from '../organization/organization.service';
import { UserService } from '../user/user.service';
import { DocumentService } from '../document/document.service';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { Document } from '../document/entities/document.entity';
import { AwsS3Service } from '../../common/aws/aws.service';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { S3 } from '@aws-sdk/client-s3';
import { UserDTO } from '../user/dto/user.dto';
import { UserRole } from '../../common/enums/user-role.enum';
const Fuse = require('fuse.js');

@Injectable()
export class ProductCardService {
  constructor(
    @InjectRepository(ProductCard)
    private readonly productCardRepository: Repository<ProductCard>,
    private readonly siteService: SiteService,
    private readonly organizationService: OrganizationService,
    private readonly userService: UserService,
    private readonly documentService: DocumentService,
    @Inject('AWS_S3') private readonly s3Client: S3,
    private readonly awsS3Service: AwsS3Service,
  ) {}

  async create(
    createDto: CreateProductCardDTO,
    imageFile: Express.Multer.File,
    user: IJwtPayload,
  ): Promise<ProductCard> {
    const site = await this.siteService.findOne(createDto.siteId);
    if (!site)
      throw new NotFoundException(`Site with id ${createDto.siteId} not found`);

    const organization = await this.organizationService.findOne(
      createDto.organizationId,
    );
    if (!organization)
      throw new NotFoundException(
        `Organization with id ${createDto.organizationId} not found`,
      );

    const creator = await this.userService.findOne(user.id);
    if (!creator)
      throw new NotFoundException(`User with id ${user.id} not found`);

    let documents: Document[] = [];
    if (createDto.documentIds?.length) {
      documents = await this.documentService.findByIds(createDto.documentIds);
    }

    let s3Key: string | undefined = undefined;

    if (imageFile) {
      // const key = `product-images/${Date.now()}-${imageFile.originalname}`;
      s3Key = `product-images/${Date.now()}_${imageFile.originalname}`;

      const { PutObjectCommand } = await import('@aws-sdk/client-s3');
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET_NAME!,
          Key: s3Key,
          Body: imageFile.buffer,
          ContentType: imageFile.mimetype,
        }),
      );
      // s3Key = await this.awsS3Service.uploadFilePresignMax(
      //   imageFile.buffer,
      //   s3Key,
      //   imageFile.mimetype,
      // );
    }
    const priceNumber =
      typeof createDto.price === 'string'
        ? parseFloat(createDto.price)
        : createDto.price;

    if (isNaN(priceNumber)) {
      throw new BadRequestException('Invalid price value');
    }

    const priceAsString = priceNumber.toFixed(2);

    const productCard = this.productCardRepository.create({
      ...createDto,
      price: priceAsString,
      s3Key: s3Key,
      createdById: creator.id,
      updatedById: creator.id,
      siteId: site.id,
      organizationId: organization.id,
      documents,
    });

    console.log('tét: ', productCard);

    return this.productCardRepository.save(productCard);
  }

  public async findAll(
    query: PaginateQuery,
    userToken: IJwtPayload,
  ): Promise<Paginated<ProductCard>> {
    const user: UserDTO = await this.userService.findOne(userToken.id);

    const queryBuilder = this.productCardRepository
      .createQueryBuilder('productCard')
      .leftJoinAndSelect('productCard.organization', 'organization')
      .leftJoinAndSelect('productCard.site', 'site')
      .leftJoinAndSelect('productCard.createdBy', 'createdBy')
      .leftJoinAndSelect('productCard.updatedBy', 'updatedBy')
      .leftJoinAndSelect('productCard.documents', 'documents');

    if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
      if (!user.organization?.id) {
        throw new Error('AGENT/ADMIN user must have organizationId');
      }
      queryBuilder.andWhere('productCard.organizationId = :orgId', {
        orgId: user.organization?.id,
      });
    }

    const result = await paginate<ProductCard>(query, queryBuilder, {
      sortableColumns: [
        'id',
        'name',
        'price',
        'currency',
        'isActive',
        'createdAt',
      ],
      searchableColumns: ['name', 'description', 'productUrl'],
      filterableColumns: {
        id: true,
        name: true,
        description: true,
        price: true,
        currency: true,
        isActive: true,
        organizationId: true,
        siteId: true,
        'organization.name': true,
        'site.name': true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
    });

    return {
      ...result,
      data: await Promise.all(
        result.data.map(async (product) => {
          if (product.s3Key) {
            product.s3Key = await this.awsS3Service.getPresignedUrl(
              product.s3Key,
            );
          }
          return product;
        }),
      ),
    } as Paginated<ProductCard>;
  }

  async getProductInfoByNameList(
    names: string[],
    siteId: string,
  ): Promise<ProductCard[]> {
    if (!names || names.length === 0) {
      return [];
    }

    // Fetch all products for the site
    const allProducts = await this.productCardRepository.find({
      where: { siteId },
    });
    if (names.length === 1 || names[0] === 'all') {
      return allProducts;
    }

    // Set up Fuse.js for fuzzy searching
    const fuse = new Fuse(allProducts, {
      keys: ['name'],
      threshold: 0.4, // Adjust for strictness (lower = stricter)
    });

    // Collect unique matches for all input names
    const matchedProducts: ProductCard[] = [];
    const matchedIds = new Set<string>();

    for (const inputName of names) {
      const results = fuse.search(inputName);
      if (results.length > 0) {
        const product = results[0].item;
        if (!matchedIds.has(product.id)) {
          matchedProducts.push(product);
          matchedIds.add(product.id);
        }
      }
    }

    return matchedProducts;
  }

  async findOne(id: string): Promise<ProductCard> {
    const found = await this.productCardRepository.findOne({ where: { id } });
    if (!found) throw new NotFoundException(`Product with id ${id} not found`);

    if (found.s3Key) {
      found.s3Key = await this.awsS3Service.getPresignedUrl(found.s3Key);
    }
    return found;
  }

  async findOneRaw(id: string): Promise<ProductCard> {
    const found = await this.productCardRepository.findOne({ where: { id } });
    if (!found) throw new NotFoundException(`Product with id ${id} not found`);
    return found;
  }

  async update(
    id: string,
    dto: UpdateProductCardDTO,
    imageFile?: Express.Multer.File,
  ): Promise<ProductCard> {
    const existing = await this.findOneRaw(id);

    const patched = this.productCardRepository.merge(existing, {
      ...dto,
      price: dto.price !== undefined ? String(dto.price) : existing.price,
    });

    if (imageFile) {
      const s3Key = `product-images/${Date.now()}_${imageFile.originalname}`;

      const { PutObjectCommand } = await import('@aws-sdk/client-s3');
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET_NAME!,
          Key: s3Key,
          Body: imageFile.buffer,
          ContentType: imageFile.mimetype,
        }),
      );

      patched.s3Key = s3Key;
    }

    return this.productCardRepository.save(patched);
  }

  async remove(id: string): Promise<void> {
    const result = await this.productCardRepository.delete(id);
    if (!result.affected)
      throw new NotFoundException(`Product with id ${id} not found`);
  }
}
