import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { ProductCardService } from './product-card.service';
import { CreateProductCardDTO } from './dto/create-product-card.dto';
import { UpdateProductCardDTO } from './dto/update-product-card.dto';
import { ProductCard } from './entities/product-card.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { UserRole } from '../../common/enums/user-role.enum';
import { Roles } from '../../common/decorators/roles.decorator';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { Paginate, PaginateQuery } from 'nestjs-paginate';

@ApiTags('product-cards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('product-cards')
export class ProductCardController {
  constructor(private readonly service: ProductCardService) {}

  @Post()
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create product card (Super Admin)' })
  @ApiOkResponse({ type: ProductCard })
  @UseInterceptors(FileInterceptor('imageFile'))
  @ApiConsumes('multipart/form-data')
  create(
    @UploadedFile() imageFile: Express.Multer.File,
    @Body() body: CreateProductCardDTO,
    @GetUser() user: IJwtPayload,
  ) {
    console.log('Received file:', imageFile);

    return this.service.create(body, imageFile, user);
  }

  @Get()
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Fetch all product cards (Super Admin)' })
  @ApiOkResponse({ type: [ProductCard] })
  findAll(@Paginate() query: PaginateQuery, @GetUser() user: IJwtPayload) {
    return this.service.findAll(query, user);
  }

  @Get(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Fetch detail product card (Super Admin)' })
  @ApiOkResponse({ type: ProductCard })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('imageFile'))
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update product card (Super Admin)' })
  @ApiOkResponse({ type: ProductCard })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductCardDTO,
    @UploadedFile() imageFile?: Express.Multer.File,
  ) {
    return this.service.update(id, dto, imageFile);
  }

  @Delete(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete product card (Super Admin)' })
  @ApiOkResponse({ description: 'Delete Successfully' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
