import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import slugify from 'slugify';
import { ResponseService } from '../response/response.service';
import { ResponseDto } from '../common/dto/response.dto';
import { CategoryResponseDto } from './dto/category-response.dto';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly response: ResponseService,
  ) {}

  async create(dto: CreateCategoryDto): Promise<ResponseDto<CategoryResponseDto>> {
    const slug = slugify(dto.name, { lower: true, strict: true });
    const create = await this.prisma.podcastCategory.create({ data: { ...dto, slug } });
    return this.response.success<CategoryResponseDto>(create);
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<ResponseDto<CategoryResponseDto>> {
    const data = { ...dto };
    if (dto.name) {
      data['slug'] = slugify(dto.name, { lower: true, strict: true });
    }
    return this.response.success<CategoryResponseDto>(
      await this.prisma.podcastCategory.update({
        where: { id },
        data,
      }),
    );
  }

  async findAll(): Promise<ResponseDto<CategoryResponseDto[]>> {
    const all = await this.prisma.podcastCategory.findMany({
      orderBy: { id: 'asc' },
      include: {
        _count: {
          select: { podcasts: true },
        },
      },
    });
    return this.response.success<CategoryResponseDto[]>(all);
  }

  async findOne(id: number): Promise<ResponseDto<CategoryResponseDto>> {
    const category = await this.prisma.podcastCategory.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return this.response.success<CategoryResponseDto>(category);
  }

  async remove(id: number): Promise<ResponseDto<null>> {
    await this.prisma.podcastCategory.delete({ where: { id } });
    return this.response.success<null>(null, 'Deleted successfully');
  }

  async seedDefaultCategories() {
    const count = await this.prisma.podcastCategory.count();
    if (count > 0) return;

    const categories: { name: string; children?: string[] }[] = [
      {
        name: 'Arts',
        children: ['Books', 'Design', 'Fashion & Beauty', 'Food', 'Performing Arts', 'Visual Arts'],
      },
      {
        name: 'Business',
        children: [
          'Careers',
          'Entrepreneurship',
          'Investing',
          'Management',
          'Marketing',
          'Non-Profit',
        ],
      },
      { name: 'Comedy', children: ['Comedy Interviews', 'Improv', 'Stand-Up'] },
      {
        name: 'Education',
        children: ['Courses', 'How To', 'Language Learning', 'Self-Improvement'],
      },
      { name: 'Fiction', children: ['Comedy Fiction', 'Drama', 'Science Fiction'] },
      {
        name: 'Health & Fitness',
        children: [
          'Alternative Health',
          'Fitness',
          'Medicine',
          'Mental Health',
          'Nutrition',
          'Sexuality',
        ],
      },
      {
        name: 'Kids & Family',
        children: ['Education for Kids', 'Parenting', 'Pets & Animals', 'Stories for Kids'],
      },
      {
        name: 'Leisure',
        children: [
          'Animation & Manga',
          'Automotive',
          'Aviation',
          'Crafts',
          'Games',
          'Hobbies',
          'Home & Garden',
          'Video Games',
        ],
      },
      { name: 'Music', children: ['Music Commentary', 'Music History', 'Music Interviews'] },
      {
        name: 'News',
        children: [
          'Business News',
          'Daily News',
          'Entertainment News',
          'News Commentary',
          'Politics',
          'Sports News',
          'Tech News',
        ],
      },
      {
        name: 'Religion & Spirituality',
        children: [
          'Buddhism',
          'Christianity',
          'Hinduism',
          'Islam',
          'Judaism',
          'Religion',
          'Spirituality',
        ],
      },
      {
        name: 'Science',
        children: [
          'Astronomy',
          'Chemistry',
          'Earth Sciences',
          'Life Sciences',
          'Mathematics',
          'Natural Sciences',
          'Nature',
          'Physics',
          'Social Sciences',
        ],
      },
      {
        name: 'Society & Culture',
        children: [
          'Documentary',
          'Personal Journals',
          'Philosophy',
          'Places & Travel',
          'Relationships',
        ],
      },
      {
        name: 'Sports',
        children: [
          'Baseball',
          'Basketball',
          'Cricket',
          'Fantasy Sports',
          'Football',
          'Golf',
          'Hockey',
          'Rugby',
          'Running',
          'Soccer',
          'Swimming',
          'Tennis',
          'Volleyball',
          'Wilderness',
          'Wrestling',
        ],
      },
      { name: 'Technology', children: [] },
      { name: 'True Crime', children: [] },
      {
        name: 'TV & Film',
        children: ['After Shows', 'Film History', 'Film Interviews', 'Film Reviews', 'TV Reviews'],
      },
    ];

    for (const cat of categories) {
      const parent = await this.prisma.podcastCategory.create({
        data: { name: cat.name, slug: slugify(cat.name, { lower: true, strict: true }) },
      });

      if (cat.children?.length) {
        for (const child of cat.children) {
          await this.prisma.podcastCategory.create({
            data: {
              name: child,
              slug: slugify(child, { lower: true, strict: true }),
              parentId: parent.id,
            },
          });
        }
      }
    }

    this.logger.log('Podcast categories seeded successfully');
  }
}
