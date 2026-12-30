import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, ProductResponseDto, ProductFilterDto, AddVariantDto, AddPricingTierDto } from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/products')
@ApiTags('Products')
@ApiBearerAuth()
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created successfully', type: ProductResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    return this.productsService.create(req.user.organizationId, req.user.id, createProductDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all products with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('type') type?: string,
    @Query('gender') gender?: string,
    @Query('isActive') isActive?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ): Promise<{ data: ProductResponseDto[]; total: number }> {
    const filterDto: ProductFilterDto = {
      search,
      category,
      type,
      gender,
      isActive,
      page,
      limit,
      sortBy,
      sortOrder,
    };

    return this.productsService.findAll(req.user.organizationId, filterDto);
  }

  @Get('category/:category')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get products by category' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  async getByCategory(@Request() req: any, @Param('category') category: string): Promise<ProductResponseDto[]> {
    return this.productsService.getProductsByCategory(req.user.organizationId, category);
  }

  @Get('low-stock')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get low stock products' })
  @ApiResponse({ status: 200, description: 'Low stock products retrieved successfully' })
  async getLowStock(@Request() req: any): Promise<ProductResponseDto[]> {
    return this.productsService.getLowStockProducts(req.user.organizationId);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a single product by ID' })
  @ApiResponse({ status: 200, description: 'Product retrieved successfully', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<ProductResponseDto> {
    return this.productsService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update a product' })
  @ApiResponse({ status: 200, description: 'Product updated successfully', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async update(@Request() req: any, @Param('id') id: string, @Body() updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
    return this.productsService.update(req.user.organizationId, id, req.user.id, updateProductDto);
  }

  @Post(':id/variants')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Add product variant' })
  @ApiResponse({ status: 200, description: 'Variant added successfully', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async addVariant(@Request() req: any, @Param('id') id: string, @Body() addVariantDto: AddVariantDto): Promise<ProductResponseDto> {
    return this.productsService.addVariant(req.user.organizationId, id, req.user.id, addVariantDto);
  }

  @Post(':id/pricing-tiers')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Add pricing tier' })
  @ApiResponse({ status: 200, description: 'Pricing tier added successfully', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async addPricingTier(@Request() req: any, @Param('id') id: string, @Body() addPricingTierDto: AddPricingTierDto): Promise<ProductResponseDto> {
    return this.productsService.addPricingTier(req.user.organizationId, id, req.user.id, addPricingTierDto);
  }

  @Get(':id/pricing/:quantity')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get price for quantity' })
  @ApiResponse({ status: 200, description: 'Price retrieved successfully' })
  async getPricingTierPrice(@Request() req: any, @Param('id') id: string, @Param('quantity') quantity: number): Promise<{ price: number }> {
    const price = await this.productsService.getPricingTierPrice(req.user.organizationId, id, Number(quantity));
    return { price };
  }

  @Delete(':id')
  @UseJwtAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a product' })
  @ApiResponse({ status: 204, description: 'Product deleted successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async delete(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.productsService.delete(req.user.organizationId, id, req.user.id);
  }
}
