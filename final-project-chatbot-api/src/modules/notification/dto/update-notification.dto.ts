import { PartialType } from '@nestjs/swagger';
import { CreateNotificationDTO } from './create-notification.dto';

export class UpdateNotificationDto extends PartialType(CreateNotificationDTO) {}
