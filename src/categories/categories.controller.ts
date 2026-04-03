import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CategoryResponseDto } from './dto/category-response.dto';
import { Public } from '../auth/decorators/public.decorator';
import { ResponseDto } from '../common/dto/response.dto';
import { ApiResponseWrapper } from '../common/decorators/api-response.decorator';
import { ApiPaginatedResponse } from '../common/decorators/api-paginated-response.decorator';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new podcast category' })
  @ApiResponseWrapper(CategoryResponseDto, 'Category created successfully')
  create(@Body() dto: CreateCategoryDto): Promise<ResponseDto<CategoryResponseDto>> {
    return this.service.create(dto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all podcast categories' })
  @ApiPaginatedResponse(CategoryResponseDto, 'Categories retrieved successfully')
  findAll(): Promise<ResponseDto<CategoryResponseDto[]>> {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single podcast category' })
  @ApiResponse({ status: 200, type: CategoryResponseDto })
  findOne(@Param('id') id: number): Promise<ResponseDto<CategoryResponseDto>> {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a podcast category' })
  @ApiResponseWrapper(CategoryResponseDto, 'Category updated successfully')
  update(
    @Param('id') id: number,
    @Body() dto: UpdateCategoryDto,
  ): Promise<ResponseDto<CategoryResponseDto>> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a podcast category' })
  @ApiResponse({ status: 204 })
  remove(@Param('id') id: number) {
    return this.service.remove(id);
  }
}
