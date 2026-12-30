import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OpportunitiesController } from './opportunities.controller';
import { OpportunitiesService } from './opportunities.service';
import { Opportunity, Lead, Contact, User, AuditLog } from '@database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Opportunity, Lead, Contact, User, AuditLog])],
  controllers: [OpportunitiesController],
  providers: [OpportunitiesService],
  exports: [OpportunitiesService],
})
export class OpportunitiesModule {}
