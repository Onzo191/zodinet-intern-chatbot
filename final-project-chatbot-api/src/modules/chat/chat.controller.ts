import { Controller } from '@nestjs/common';
import { ChatService } from './services/chat.service';

@Controller({
  path: '/chat',
  version: '1',
})
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // @Post()
  // @ApiOperation({ summary: 'Create a new chat' })
  // @ApiResponse({ status: 201, description: 'Chat created successfully' })
  // create(@Body() createChatDTO: CreateChatDTO) {
  //   return this.chatService.create(createChatDTO);
  // }

  // @Get()
  // @ApiOperation({ summary: 'Get all chats' })
  // @ApiResponse({ status: 200, description: 'List of chats' })
  // findAll() {
  //   return this.chatService.findAll();
  // }

  // @Get(':id')
  // @ApiOperation({ summary: 'Get chat by ID' })
  // @ApiResponse({ status: 200, description: 'Chat data' })
  // findOne(@Param('id') id: string) {
  //   return this.chatService.findOne(id);
  // }

  // @Patch(':id')
  // @ApiOperation({ summary: 'Update chat by ID' })
  // @ApiResponse({ status: 200, description: 'Chat updated successfully' })
  // update(@Param('id') id: string, @Body() updateChatDTO: UpdateChatDTO) {
  //   return this.chatService.update(id, updateChatDTO);
  // }

  // @Delete(':id')
  // @ApiOperation({ summary: 'Delete chat by ID' })
  // @ApiResponse({ status: 200, description: 'Chat deleted successfully' })
  // remove(@Param('id') id: string) {
  //   return this.chatService.remove(id);
  // }
}
