import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact, AuditLog } from '@database/entities';
import { CreateContactDto, UpdateContactDto, ContactResponseDto } from './dto';

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private contactsRepository: Repository<Contact>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
  ) {}

  async create(
    organizationId: string,
    userId: string,
    createContactDto: CreateContactDto,
  ): Promise<ContactResponseDto> {
    // Validate unique email within organization if provided
    if (createContactDto.email) {
      const existingContact = await this.contactsRepository.findOne({
        where: {
          organizationId,
          email: createContactDto.email,
        },
      });

      if (existingContact) {
        throw new BadRequestException('Contact with this email already exists in this organization');
      }
    }

    const contact = this.contactsRepository.create({
      ...createContactDto,
      organizationId,
      createdById: userId,
    });

    const savedContact = await this.contactsRepository.save(contact);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'Contact',
      entityId: savedContact.id,
      action: 'CREATE',
      newValues: savedContact,
    });

    return this.toResponseDto(savedContact);
  }

  async findAll(
    organizationId: string,
    skip: number = 0,
    take: number = 20,
    filters?: {
      type?: string;
      search?: string;
      isActive?: boolean;
      tags?: string[];
    },
  ) {
    const query = this.contactsRepository.createQueryBuilder('contact').where('contact.organizationId = :organizationId', {
      organizationId,
    });

    if (filters?.type) {
      query.andWhere('contact.type = :type', { type: filters.type });
    }

    if (filters?.search) {
      query.andWhere(
        '(contact.name ILIKE :search OR contact.email ILIKE :search OR contact.phone ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters?.isActive !== undefined) {
      query.andWhere('contact.isActive = :isActive', { isActive: filters.isActive });
    }

    if (filters?.tags && filters.tags.length > 0) {
      query.andWhere('contact.tags && :tags', { tags: filters.tags });
    }

    const [data, total] = await query.skip(skip).take(take).getManyAndCount();

    return {
      data: data.map((contact) => this.toResponseDto(contact)),
      total,
      skip,
      take,
    };
  }

  async findById(organizationId: string, contactId: string): Promise<ContactResponseDto> {
    const contact = await this.contactsRepository.findOne({
      where: {
        id: contactId,
        organizationId,
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    return this.toResponseDto(contact);
  }

  async update(
    organizationId: string,
    contactId: string,
    userId: string,
    updateContactDto: UpdateContactDto,
  ): Promise<ContactResponseDto> {
    const contact = await this.contactsRepository.findOne({
      where: {
        id: contactId,
        organizationId,
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    // Check for unique email if changing email
    if (updateContactDto.email && updateContactDto.email !== contact.email) {
      const existingContact = await this.contactsRepository.findOne({
        where: {
          organizationId,
          email: updateContactDto.email,
        },
      });

      if (existingContact) {
        throw new BadRequestException('Another contact with this email already exists');
      }
    }

    const oldValues = { ...contact };
    const updatedContact = this.contactsRepository.merge(contact, updateContactDto);
    const savedContact = await this.contactsRepository.save(updatedContact);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'Contact',
      entityId: savedContact.id,
      action: 'UPDATE',
      oldValues,
      newValues: updateContactDto,
    });

    return this.toResponseDto(savedContact);
  }

  async delete(organizationId: string, contactId: string, userId: string): Promise<void> {
    const contact = await this.contactsRepository.findOne({
      where: {
        id: contactId,
        organizationId,
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    await this.contactsRepository.remove(contact);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'Contact',
      entityId: contactId,
      action: 'DELETE',
      oldValues: contact,
    });
  }

  async toggleActive(
    organizationId: string,
    contactId: string,
    userId: string,
    isActive: boolean,
  ): Promise<ContactResponseDto> {
    const contact = await this.contactsRepository.findOne({
      where: {
        id: contactId,
        organizationId,
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    const oldValues = { ...contact };
    contact.isActive = isActive;
    const savedContact = await this.contactsRepository.save(contact);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'Contact',
      entityId: savedContact.id,
      action: isActive ? 'ACTIVATE' : 'DEACTIVATE',
      oldValues,
      newValues: { isActive },
    });

    return this.toResponseDto(savedContact);
  }

  async getContactsByTag(
    organizationId: string,
    tag: string,
    skip: number = 0,
    take: number = 20,
  ) {
    const [data, total] = await this.contactsRepository
      .createQueryBuilder('contact')
      .where('contact.organizationId = :organizationId', { organizationId })
      .andWhere('contact.tags @> :tag', { tag: [tag] })
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return {
      data: data.map((contact) => this.toResponseDto(contact)),
      total,
      skip,
      take,
    };
  }

  private toResponseDto(contact: Contact): ContactResponseDto {
    return {
      id: contact.id,
      organizationId: contact.organizationId,
      type: contact.type,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      mobile: contact.mobile,
      website: contact.website,
      industry: contact.industry,
      rating: contact.rating,
      tags: contact.tags,
      isActive: contact.isActive,
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
    };
  }
}
