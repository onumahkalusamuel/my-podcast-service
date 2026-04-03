import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ResponseModule } from '../response/response.module';

@Module({
  imports: [PrismaModule, ResponseModule],
  providers: [CategoriesService],
  controllers: [CategoriesController],
  exports: [CategoriesService],
})
export class CategoriesModule implements OnApplicationBootstrap {
  constructor(private readonly categoriesService: CategoriesService) {}

  async onApplicationBootstrap() {
    await this.categoriesService.seedDefaultCategories();
  }
}
