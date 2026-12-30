import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SuppliersService } from './suppliers.service';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierResponseDto,
  SupplierFilterDto,
  AddPricingAgreementDto,
  UpdatePricingAgreementDto,
  SupplierPerformanceDto,
  SupplierComparisonDto,
} from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/suppliers')
@ApiTags('Suppliers')
@ApiBearerAuth()
export class SuppliersController {
  constructor(private suppliersService: SuppliersService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new supplier' })
  @ApiResponse({ status: 201, description: 'Supplier created successfully', type: SupplierResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createSupplierDto: CreateSupplierDto): Promise<SupplierResponseDto> {
    return this.suppliersService.create(req.user.organizationId, req.user.id, createSupplierDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all suppliers with filtering' })
  @ApiResponse({ status: 200, description: 'Suppliers retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('minQualityRating') minQualityRating?: number,
    @Query('isActive') isActive?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ): Promise<{ data: SupplierResponseDto[]; total: number }> {
    const filterDto: SupplierFilterDto = {
      search,
      category,
      minQualityRating,
      isActive,
      page,
      limit,
      sortBy,
      sortOrder,
    };

    return this.suppliersService.findAll(req.user.organizationId, filterDto);
  }

  @Get('category/:category')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get suppliers by category' })
  @ApiResponse({ status: 200, description: 'Suppliers retrieved successfully' })
  async getByCategory(@Request() req: any, @Param('category') category: string): Promise<SupplierResponseDto[]> {
    return this.suppliersService.getSuppliersByCategory(req.user.organizationId, category);
  }

  @Get('quality/:minRating')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get suppliers by minimum quality rating' })
  @ApiResponse({ status: 200, description: 'Suppliers retrieved successfully' })
  async getByQuality(@Request() req: any, @Param('minRating') minRating: number): Promise<SupplierResponseDto[]> {
    return this.suppliersService.getSuppliersByQuality(req.user.organizationId, minRating);
  }

  @Get('product/:productSku')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get suppliers for a product' })
  @ApiResponse({ status: 200, description: 'Suppliers retrieved successfully' })
  async getSupplierForProduct(@Request() req: any, @Param('productSku') productSku: string): Promise<SupplierComparisonDto> {
    return this.suppliersService.getSupplierForProduct(req.user.organizationId, productSku);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a supplier by ID' })
  @ApiResponse({ status: 200, description: 'Supplier retrieved successfully', type: SupplierResponseDto })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<SupplierResponseDto> {
    return this.suppliersService.findById(req.user.organizationId, id);
  }

  @Get(':id/performance')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get supplier performance metrics' })
  @ApiResponse({ status: 200, description: 'Performance metrics retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async getPerformance(@Request() req: any, @Param('id') id: string): Promise<SupplierPerformanceDto> {
    return this.suppliersService.getSupplierPerformance(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update a supplier' })
  @ApiResponse({ status: 200, description: 'Supplier updated successfully', type: SupplierResponseDto })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateSupplierDto: UpdateSupplierDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.update(req.user.organizationId, id, req.user.id, updateSupplierDto);
  }

  @Post(':id/pricing-agreements')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Add pricing agreement' })
  @ApiResponse({ status: 200, description: 'Pricing agreement added successfully', type: SupplierResponseDto })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async addPricingAgreement(
    @Request() req: any,
    @Param('id') id: string,
    @Body() addPricingAgreementDto: AddPricingAgreementDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.addPricingAgreement(req.user.organizationId, id, req.user.id, addPricingAgreementDto);
  }

  @Put(':id/pricing-agreements/:agreementId')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update pricing agreement' })
  @ApiResponse({ status: 200, description: 'Pricing agreement updated successfully', type: SupplierResponseDto })
  @ApiResponse({ status: 404, description: 'Supplier or agreement not found' })
  async updatePricingAgreement(
    @Request() req: any,
    @Param('id') id: string,
    @Param('agreementId') agreementId: string,
    @Body() updatePricingAgreementDto: UpdatePricingAgreementDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.updatePricingAgreement(req.user.organizationId, id, agreementId, req.user.id, updatePricingAgreementDto);
  }

  @Delete(':id/pricing-agreements/:agreementId')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Delete pricing agreement' })
  @ApiResponse({ status: 200, description: 'Pricing agreement deleted successfully', type: SupplierResponseDto })
  @ApiResponse({ status: 404, description: 'Supplier or agreement not found' })
  async removePricingAgreement(
    @Request() req: any,
    @Param('id') id: string,
    @Param('agreementId') agreementId: string,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.removePricingAgreement(req.user.organizationId, id, agreementId, req.user.id);
  }

  @Delete(':id')
  @UseJwtAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a supplier' })
  @ApiResponse({ status: 204, description: 'Supplier deleted successfully' })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async delete(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.suppliersService.delete(req.user.organizationId, id, req.user.id);
  }
}
