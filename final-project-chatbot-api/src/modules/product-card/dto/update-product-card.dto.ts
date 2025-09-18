import { PartialType } from '@nestjs/swagger';
import { CreateProductCardDTO } from './create-product-card.dto';

export class UpdateProductCardDTO extends PartialType(CreateProductCardDTO) {}
