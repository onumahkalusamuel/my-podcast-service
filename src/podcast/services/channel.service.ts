import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PodcastRepository } from '../repositories/podcast.repository';
import { ResponseService } from '../../response/response.service';
import { CreateChannelDto } from '../dto/create-channel.dto';
import { UpdateChannelDto } from '../dto/update-channel.dto';
import { ListChannelsDto } from '../dto/list-channels.dto';
import { PodcastChannel, Prisma } from '@prisma/client';
import { PodcastChannelDto } from '../dto/podcast-channel.dto';
import { ResponseDto } from '../../common/dto/response.dto';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { CategoriesService } from '../../categories/categories.service';

@Injectable()
export class ChannelService {
  logger = new Logger(ChannelService.name);

  constructor(
    private repo: PodcastRepository,
    private response: ResponseService,
    private categoriesService: CategoriesService,
  ) {}

  async createChannel(
    userId: number,
    dto: CreateChannelDto,
  ): Promise<ResponseDto<PodcastChannelDto>> {
    if (!dto.title) throw new BadRequestException('Title cannot be empty');
    if (!dto.description) throw new BadRequestException('Description cannot be empty');

    const exists = await this.repo.findChannelByTitle(dto.title);

    if (exists) {
      throw new ConflictException('Channel with given title already exists');
    }

    const categoriesConnect: Prisma.PodcastCategoryMapCreateOrConnectWithoutPodcastInput[] = [];
    if (dto.categories) {
      for (const category of dto.categories) {
        try {
          const fetchedCategory = await this.categoriesService.findOne(category.categoryId);
          categoriesConnect.push({
            where: {
              id: fetchedCategory.data?.id,
            },
            create: {
              categoryId: category.categoryId,
              type: category.type,
            },
          });
        } catch (e) {
          this.logger.log(`Category with ID ${category.categoryId} not found.`, e);
        }
      }
    }

    const channel = await this.repo.createChannel({
      ownerId: userId,
      title: dto.title,
      description: dto.description,
      coverImage: dto.coverImage,
      categories: { connectOrCreate: categoriesConnect },
    });

    return this.response.success<PodcastChannel>(channel, 'Channel created');
  }

  async updateChannel(id: number, dto: UpdateChannelDto): Promise<ResponseDto<PodcastChannelDto>> {
    const exists = await this.repo.getChannel(id);

    if (!exists) {
      throw new NotFoundException('Podcast channel with given id not found');
    }

    const update: Prisma.PodcastChannelUpdateInput = {};

    if (dto.title && exists.title !== dto.title) {
      const otherWithSameTitle = await this.repo.findChannelByTitle(dto.title);

      if (otherWithSameTitle) {
        throw new ConflictException('Channel with given title already exists');
      }

      update.title = dto.title;
    }

    if (dto.description) update.description = dto.description;
    if (dto.coverImage) update.coverImage = dto.coverImage;

    if (dto.categories) {
      const categoriesCreate: Prisma.PodcastCategoryMapCreateWithoutPodcastInput[] = [];

      for (const category of dto.categories) {
        try {
          await this.categoriesService.findOne(category.categoryId);

          categoriesCreate.push({
            category: { connect: { id: category.categoryId } },
            type: category.type,
          });
        } catch (e) {
          this.logger.warn(`Category ${category.categoryId} not found`, e);
        }
      }

      update.categories = {
        deleteMany: {}, // remove old category mappings
        create: categoriesCreate,
      };
    }

    const channel = await this.repo.updateChannel(id, update);

    return this.response.success<PodcastChannel>(channel, 'Channel updated');
  }

  async getChannel(id: number): Promise<ResponseDto<PodcastChannelDto>> {
    const channel = await this.repo.getChannel(id);

    if (!channel) {
      throw new NotFoundException(['Channel not found']);
    }

    return this.response.success<PodcastChannelDto>(channel, 'Channel fetched');
  }

  async listChannels(
    userId: number,
    query: ListChannelsDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastChannelDto>>> {
    const { page = 1, limit = 20, search, categoryIds } = query;

    const { data, total } = await this.repo.listChannels({
      page,
      limit,
      search,
      categoryIds,
      ownerId: userId,
    });

    const totalPages = Math.ceil(total / limit);

    return this.response.success<PaginatedDto<PodcastChannelDto>>(
      {
        items: data,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      'Channels fetched',
    );
  }

  async searchChannels(query: ListChannelsDto): Promise<ResponseDto<PaginatedDto<PodcastChannelDto>>> {
    const { page = 1, limit = 20, search, categoryIds } = query;

    const { data, total } = await this.repo.listChannels({
      page,
      limit,
      search,
      categoryIds,
    });

    const totalPages = Math.ceil(total / limit);

    return this.response.success<PaginatedDto<PodcastChannelDto>>(
      {
        items: data,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      'Channels fetched',
    );
  }
}
