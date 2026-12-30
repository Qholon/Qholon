import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { UseJwtAuth } from '@common/decorators/auth.decorator';
import { ContactsService } from './contacts.service';
import { CreateContactDto, UpdateContactDto, ContactResponseDto } from './dto';

interface RequestWithUser extends Request {
  user?: {
    id: string;
    organizationId: string;
    role: string;
  };
}

@ApiTags('Contacts')
@UseJwtAuth()
@Controller('api/contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new contact' })
  @ApiResponse({ status: 201, description: 'Contact created successfully' })
  async create(@Req() req: RequestWithUser, @Body() createContactDto: CreateContactDto): Promise<ContactResponseDto> {
    return this.contactsService.create(req.user.organizationId, req.user.id, createContactDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all contacts' })
  @ApiQuery({ name: 'skip', required: false, type: Number, example: 0 })
  @ApiQuery({ name: 'take', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'type', required: false, enum: ['COMPANY', 'PERSON'] })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  async findAll(
    @Req() req: RequestWithUser,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
    @Query('type') type?: string,
    @Query('search') search?: string,
    @Query('isActive') isActive?: boolean,
  ) {
    return this.contactsService.findAll(req.user.organizationId, skip || 0, take || 20, {
      type,
      search,
      isActive,
    });
  }

  @Get('tags/:tag')
  @ApiOperation({ summary: 'Get contacts by tag' })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  async getByTag(
    @Req() req: RequestWithUser,
    @Param('tag') tag: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.contactsService.getContactsByTag(req.user.organizationId, tag, skip || 0, take || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contact by ID' })
  @ApiResponse({ status: 200, description: 'Contact found' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async findById(
    @Req() req: RequestWithUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ContactResponseDto> {
    return this.contactsService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a contact' })
  @ApiResponse({ status: 200, description: 'Contact updated successfully' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async update(
    @Req() req: RequestWithUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateContactDto: UpdateContactDto,
  ): Promise<ContactResponseDto> {
    return this.contactsService.update(req.user.organizationId, id, req.user.id, updateContactDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a contact' })
  @ApiResponse({ status: 204, description: 'Contact deleted successfully' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async delete(@Req() req: RequestWithUser, @Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    return this.contactsService.delete(req.user.organizationId, id, req.user.id);
  }

  @Put(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle contact active status' })
  @ApiResponse({ status: 200, description: 'Contact status updated' })
  async toggleActive(
    @Req() req: RequestWithUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('isActive') isActive: boolean,
  ): Promise<ContactResponseDto> {
    return this.contactsService.toggleActive(req.user.organizationId, id, req.user.id, isActive);
  }
}
