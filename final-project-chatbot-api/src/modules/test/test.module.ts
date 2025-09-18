import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../user/entities/user.entity';
import { ConversationModule } from '../conversation/conversation.module';
import { DebugController } from './assign-test';
@Module({
  imports: [TypeOrmModule.forFeature([User]), ConversationModule],
  controllers: [DebugController],
})
export class DebugModule {}
