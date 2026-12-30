import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, Index } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('varchar', { length: 255 })
  name: string;

  @Column('varchar', { length: 100, unique: true })
  slug: string;

  @Column('text', { nullable: true })
  logoUrl: string;

  @Column('varchar', { length: 255, nullable: true })
  website: string;

  @Column('varchar', { length: 100, nullable: true })
  industry: string;

  @Column('varchar', { length: 100, nullable: true })
  country: string;

  @Column('varchar', { length: 50, default: 'UTC' })
  timezone: string;

  @Column('boolean', { default: true })
  isActive: boolean;

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => User, (user) => user.organization)
  users: User[];

  @OneToMany(() => Contact, (contact) => contact.organization)
  contacts: Contact[];
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, (org) => org.users, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 255, unique: true })
  email: string;

  @Column('varchar', { length: 255 })
  passwordHash: string;

  @Column('varchar', { length: 100, nullable: true })
  firstName: string;

  @Column('varchar', { length: 100, nullable: true })
  lastName: string;

  @Column('text', { nullable: true })
  avatarUrl: string;

  @Column('enum', {
    enum: ['SUPER_ADMIN', 'FINANCE_ADMIN', 'SALES_MANAGER', 'SALES_REP', 'SUPPORT_AGENT', 'WAREHOUSE_MANAGER', 'PURCHASER', 'ACCOUNTANT', 'READ_ONLY_AUDITOR'],
    default: 'SALES_REP',
  })
  role: string;

  @Column('boolean', { default: true })
  isActive: boolean;

  @Column('boolean', { default: false })
  isVerified: boolean;

  @Column('varchar', { length: 255, nullable: true })
  verificationToken: string;

  @Column('timestamp', { nullable: true })
  verificationTokenExpiresAt: Date;

  @Column('varchar', { nullable: true })
  passwordResetToken: string;

  @Column('timestamp', { nullable: true })
  passwordResetExpiresAt: Date;

  @Column('timestamp', { nullable: true })
  lastLogin: Date;

  @Column('int', { default: 0 })
  loginCount: number;

  @Column('varchar', { length: 20, nullable: true })
  phone: string;

  @Column('boolean', { default: false })
  twoFaEnabled: boolean;

  @Column('varchar', { length: 255, nullable: true })
  twoFaSecret: string;

  @Column('varchar', { length: 10, default: 'en' })
  preferredLanguage: string;

  @Column('varchar', { length: 20, default: 'light' })
  theme: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => AuditLog, (log) => log.user)
  auditLogs: AuditLog[];
}

@Entity('contacts')
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, (org) => org.contacts, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('enum', { enum: ['COMPANY', 'PERSON'] })
  type: string;

  @Column('varchar', { length: 255 })
  name: string;

  @Column('varchar', { length: 255, nullable: true })
  email: string;

  @Column('varchar', { length: 20, nullable: true })
  phone: string;

  @Column('varchar', { length: 20, nullable: true })
  mobile: string;

  @Column('varchar', { length: 255, nullable: true })
  website: string;

  @Column('text', { nullable: true })
  linkedinUrl: string;

  @Column('uuid', { nullable: true })
  primaryContactId: string;

  @Column('uuid', { nullable: true })
  parentCompanyId: string;

  @Column('varchar', { length: 50, nullable: true })
  companyType: string;

  @Column('varchar', { length: 100, nullable: true })
  industry: string;

  @Column('int', { nullable: true })
  employeeCount: number;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  annualRevenue: number;

  @Column('int', { nullable: true })
  rating: number;

  @Column('text', { nullable: true })
  description: string;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column('boolean', { default: true })
  isActive: boolean;

  @Column('uuid', { nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;
}

@Entity('addresses')
export class Address {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  contactId: string;

  @Column('varchar', { length: 50, nullable: true })
  type: string;

  @Column('varchar', { length: 255 })
  street1: string;

  @Column('varchar', { length: 255, nullable: true })
  street2: string;

  @Column('varchar', { length: 100, nullable: true })
  city: string;

  @Column('varchar', { length: 100, nullable: true })
  stateProvince: string;

  @Column('varchar', { length: 20, nullable: true })
  postalCode: string;

  @Column('varchar', { length: 100, nullable: true })
  country: string;

  @Column('boolean', { default: false })
  isDefault: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('uuid', { nullable: true })
  userId: string;

  @ManyToOne(() => User, (user) => user.auditLogs, { onDelete: 'SET NULL' })
  user: User;

  @Column('varchar', { length: 100 })
  entityType: string;

  @Column('uuid', { nullable: true })
  entityId: string;

  @Column('varchar', { length: 50 })
  action: string;

  @Column('jsonb', { nullable: true })
  oldValues: Record<string, any>;

  @Column('jsonb', { nullable: true })
  newValues: Record<string, any>;

  @Column('inet', { nullable: true })
  ipAddress: string;

  @Column('text', { nullable: true })
  userAgent: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 255 })
  firstName: string;

  @Column('varchar', { length: 255, nullable: true })
  lastName: string;

  @Column('varchar', { length: 255 })
  email: string;

  @Column('varchar', { length: 20, nullable: true })
  phone: string;

  @Column('varchar', { length: 255, nullable: true })
  companyName: string;

  @Column('varchar', { length: 100, nullable: true })
  jobTitle: string;

  @Column('varchar', { length: 100, nullable: true })
  industry: string;

  @Column('enum', {
    enum: ['WEBSITE', 'PHONE_CALL', 'EMAIL', 'TRADE_SHOW', 'REFERRAL', 'SOCIAL_MEDIA', 'ADVERTISING', 'INBOUND', 'OTHER'],
    default: 'OTHER',
  })
  leadSource: string;

  @Column('enum', {
    enum: ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'NOT_QUALIFIED', 'NURTURING'],
    default: 'NEW',
  })
  status: string;

  @Column('int', { default: 0 })
  leadScore: number;

  @Column('uuid', { nullable: true })
  assignedToId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  assignedTo: User;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  estimatedValue: number;

  @Column('varchar', { length: 50, nullable: true })
  priority: string;

  @Column('text', { nullable: true })
  notes: string;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column('timestamp', { nullable: true })
  followUpDate: Date;

  @Column('uuid', { nullable: true })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  createdBy: User;

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('opportunities')
export class Opportunity {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 255 })
  name: string;

  @Column('uuid', { nullable: true })
  leadId: string;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  lead: Lead;

  @Column('uuid', { nullable: true })
  contactId: string;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  contact: Contact;

  @Column('text', { nullable: true })
  description: string;

  @Column('enum', {
    enum: ['PROSPECT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'],
    default: 'PROSPECT',
  })
  stage: string;

  @Column('int', { default: 0 })
  probability: number;

  @Column('decimal', { precision: 15, scale: 2 })
  value: number;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  forecastValue: number;

  @Column('varchar', { length: 50, nullable: true })
  priority: string;

  @Column('uuid', { nullable: true })
  assignedToId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  assignedTo: User;

  @Column('timestamp', { nullable: true })
  expectedCloseDate: Date;

  @Column('text', { nullable: true })
  winReason: string;

  @Column('text', { nullable: true })
  lossReason: string;

  @Column('timestamp', { nullable: true })
  closedDate: Date;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column('uuid', { nullable: true })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  createdBy: User;

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('quotes')
export class Quote {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 50, unique: true })
  quoteNumber: string;

  @Column('uuid', { nullable: true })
  opportunityId: string;

  @ManyToOne(() => Opportunity, { onDelete: 'SET NULL', nullable: true })
  opportunity: Opportunity;

  @Column('uuid')
  contactId: string;

  @ManyToOne(() => Contact, { onDelete: 'CASCADE' })
  contact: Contact;

  @Column('text', { nullable: true })
  description: string;

  @Column('enum', {
    enum: ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'],
    default: 'DRAFT',
  })
  status: string;

  @Column('decimal', { precision: 15, scale: 2 })
  subtotal: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @Column('decimal', { precision: 15, scale: 2 })
  taxAmount: number;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  discountAmount: number;

  @Column('decimal', { precision: 15, scale: 2 })
  totalAmount: number;

  @Column('varchar', { length: 50, nullable: true })
  currency: string;

  @Column('date')
  quoteDate: Date;

  @Column('date')
  expiryDate: Date;

  @Column('text', { nullable: true })
  notes: string;

  @Column('text', { nullable: true })
  terms: string;

  @Column('jsonb', { default: '[]' })
  lineItems: any[];

  @Column('uuid', { nullable: true })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('sales_orders')
export class SalesOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 50, unique: true })
  orderNumber: string;

  @Column('uuid', { nullable: true })
  quoteId: string;

  @ManyToOne(() => Quote, { onDelete: 'SET NULL', nullable: true })
  quote: Quote;

  @Column('uuid')
  contactId: string;

  @ManyToOne(() => Contact, { onDelete: 'CASCADE' })
  contact: Contact;

  @Column('text', { nullable: true })
  description: string;

  @Column('enum', {
    enum: ['DRAFT', 'PENDING', 'CONFIRMED', 'MANUFACTURING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
    default: 'DRAFT',
  })
  status: string;

  @Column('decimal', { precision: 15, scale: 2 })
  subtotal: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @Column('decimal', { precision: 15, scale: 2 })
  taxAmount: number;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  discountAmount: number;

  @Column('decimal', { precision: 15, scale: 2 })
  totalAmount: number;

  @Column('varchar', { length: 50, nullable: true })
  currency: string;

  @Column('date')
  orderDate: Date;

  @Column('date', { nullable: true })
  requiredDate: Date;

  @Column('date', { nullable: true })
  shippedDate: Date;

  @Column('date', { nullable: true })
  deliveredDate: Date;

  @Column('varchar', { length: 100, nullable: true })
  shippingMethod: string;

  @Column('varchar', { length: 100, nullable: true })
  trackingNumber: string;

  @Column('text', { nullable: true })
  notes: string;

  @Column('jsonb', { default: '[]' })
  lineItems: any[];

  @Column('uuid', { nullable: true })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 50, unique: true })
  invoiceNumber: string;

  @Column('uuid', { nullable: true })
  orderId: string;

  @ManyToOne(() => SalesOrder, { onDelete: 'SET NULL', nullable: true })
  order: SalesOrder;

  @Column('uuid')
  contactId: string;

  @ManyToOne(() => Contact, { onDelete: 'CASCADE' })
  contact: Contact;

  @Column('text', { nullable: true })
  description: string;

  @Column('enum', {
    enum: ['DRAFT', 'SENT', 'VIEWED', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED'],
    default: 'DRAFT',
  })
  status: string;

  @Column('decimal', { precision: 15, scale: 2 })
  subtotal: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @Column('decimal', { precision: 15, scale: 2 })
  taxAmount: number;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  discountAmount: number;

  @Column('decimal', { precision: 15, scale: 2 })
  totalAmount: number;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  amountPaid: number;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  amountDue: number;

  @Column('varchar', { length: 50, nullable: true })
  currency: string;

  @Column('date')
  invoiceDate: Date;

  @Column('date')
  dueDate: Date;

  @Column('date', { nullable: true })
  paidDate: Date;

  @Column('varchar', { length: 100, nullable: true })
  paymentMethod: string;

  @Column('text', { nullable: true })
  notes: string;

  @Column('text', { nullable: true })
  terms: string;

  @Column('jsonb', { default: '[]' })
  lineItems: any[];

  @Column('jsonb', { default: '[]' })
  payments: any[];

  @Column('uuid', { nullable: true })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('service_catalog')
@Index(['organizationId', 'code'], { unique: true })
export class ServiceCatalogItem {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 255 })
  name: string;

  @Column('varchar', { length: 80 })
  code: string;

  @Column('varchar', { length: 100 })
  category: string;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  price: number;

  @Column('enum', { enum: ['HOURLY', 'FIXED', 'RETAINER'], default: 'FIXED' })
  billingType: string;

  @Column('enum', { enum: ['ACTIVE', 'DRAFT', 'INACTIVE'], default: 'ACTIVE' })
  status: string;

  @Column('varchar', { length: 255, nullable: true })
  owner: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;

  @Column('uuid', { nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 80, unique: true })
  shipmentNumber: string;

  @Column('enum', { enum: ['PLANNED', 'PICKED_UP', 'IN_TRANSIT', 'DELAYED', 'DELIVERED', 'CANCELLED'], default: 'PLANNED' })
  status: string;

  @Column('varchar', { length: 255 })
  originName: string;

  @Column('varchar', { length: 255 })
  destinationName: string;

  @Column('decimal', { precision: 10, scale: 7, nullable: true })
  currentLatitude: number;

  @Column('decimal', { precision: 10, scale: 7, nullable: true })
  currentLongitude: number;

  @Column('timestamp', { nullable: true })
  eta: Date;

  @Column('varchar', { length: 255, nullable: true })
  carrierName: string;

  @Column('varchar', { length: 255, nullable: true })
  trackingNumber: string;

  @Column('boolean', { default: false })
  temperatureControlled: boolean;

  @Column('jsonb', { default: '[]' })
  lines: any[];

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;

  @Column('uuid', { nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('shipment_events')
export class ShipmentEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('uuid')
  shipmentId: string;

  @ManyToOne(() => Shipment, { onDelete: 'CASCADE' })
  shipment: Shipment;

  @Column('varchar', { length: 100 })
  eventType: string;

  @Column('text', { nullable: true })
  message: string;

  @Column('decimal', { precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column('jsonb', { default: '{}' })
  payload: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('contracts')
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  organization: Organization;

  @Column('varchar', { length: 255 })
  title: string;

  @Column('uuid', { nullable: true })
  counterpartyId: string;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  counterparty: Contact;

  @Column('enum', { enum: ['MSA', 'NDA', 'SOW', 'PO_TERMS', 'SUPPLIER_AGREEMENT', 'SERVICE_AGREEMENT'], default: 'MSA' })
  type: string;

  @Column('enum', { enum: ['DRAFT', 'REVIEW', 'APPROVAL', 'SIGNING', 'ACTIVE', 'EXPIRED', 'TERMINATED'], default: 'DRAFT' })
  status: string;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  value: number;

  @Column('varchar', { length: 10, default: 'USD' })
  currency: string;

  @Column('date', { nullable: true })
  effectiveDate: Date;

  @Column('date', { nullable: true })
  expirationDate: Date;

  @Column('boolean', { default: false })
  autoRenew: boolean;

  @Column('int', { default: 0 })
  riskScore: number;

  @Column('simple-array', { nullable: true })
  clauseFlags: string[];

  @Column('jsonb', { default: '{}' })
  metadata: Record<string, any>;

  @Column('uuid', { nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('contract_versions')
export class ContractVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('uuid')
  contractId: string;

  @ManyToOne(() => Contract, { onDelete: 'CASCADE' })
  contract: Contract;

  @Column('int')
  versionNumber: number;

  @Column('text')
  body: string;

  @Column('varchar', { length: 255, nullable: true })
  storageKey: string;

  @Column('jsonb', { default: '[]' })
  redlines: any[];

  @Column('uuid', { nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('obligations')
export class Obligation {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('uuid')
  contractId: string;

  @ManyToOne(() => Contract, { onDelete: 'CASCADE' })
  contract: Contract;

  @Column('varchar', { length: 255 })
  title: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('date', { nullable: true })
  dueDate: Date;

  @Column('enum', { enum: ['OPEN', 'IN_PROGRESS', 'COMPLETE', 'OVERDUE', 'WAIVED'], default: 'OPEN' })
  status: string;

  @Column('uuid', { nullable: true })
  ownerId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('approvals')
export class Approval {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('varchar', { length: 100 })
  entityType: string;

  @Column('uuid')
  entityId: string;

  @Column('uuid')
  approverId: string;

  @Column('enum', { enum: ['PENDING', 'APPROVED', 'REJECTED', 'DELEGATED', 'ESCALATED'], default: 'PENDING' })
  status: string;

  @Column('text', { nullable: true })
  comment: string;

  @Column('timestamp', { nullable: true })
  decidedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('workflow_definitions')
@Index(['organizationId', 'key', 'version'], { unique: true })
export class WorkflowDefinition {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('varchar', { length: 150 })
  key: string;

  @Column('int')
  version: number;

  @Column('varchar', { length: 150 })
  trigger: string;

  @Column('jsonb')
  definition: Record<string, any>;

  @Column('boolean', { default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('agent_tasks')
export class AgentTask {
  @PrimaryGeneratedColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  organizationId: string;

  @Column('enum', {
    enum: [
      'CONTRACT_ASSISTANT',
      'NEGOTIATION_AGENT',
      'RENEWAL_BOT',
      'DELIVERY_EXCEPTION_HANDLER',
      'ETA_PREDICTOR',
      'SUPPLIER_RISK_SCORER',
      'PRODUCTION_OPTIMIZER',
      'SUPPORT_CHATBOT',
    ],
  })
  agentType: string;

  @Column('enum', { enum: ['QUEUED', 'RUNNING', 'WAITING_FOR_HUMAN', 'COMPLETED', 'FAILED'], default: 'QUEUED' })
  status: string;

  @Column('varchar', { length: 100, nullable: true })
  entityType: string;

  @Column('uuid', { nullable: true })
  entityId: string;

  @Column('jsonb')
  input: Record<string, any>;

  @Column('jsonb', { nullable: true })
  output: Record<string, any>;

  @Column('decimal', { precision: 5, scale: 4, nullable: true })
  confidence: number;

  @Column('varchar', { length: 120, nullable: true })
  promptVersion: string;

  @Column('text', { nullable: true })
  error: string;

  @Column('uuid', { nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
