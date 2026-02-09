import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { StorageService } from '../storage/storage.service';
import { SearchService } from '../search/search.service';

@Injectable()
export class RecipesService implements OnModuleInit {
  private readonly logger = new Logger(RecipesService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private storageService: StorageService,
    private searchService: SearchService,
  ) {}

  async onModuleInit() {
    try {
      await this.syncSearchIndex();
    } catch (error) {
      this.logger.warn(
        'Could not sync search index on startup. Is the database ready?',
        error,
      );
    }
  }

  async syncSearchIndex() {
    try {
      const count = await this.searchService.countDocuments();
      if (count === 0) {
        this.logger.log('Search index is empty. Syncing from database...');
        const recipes = await this.prisma.recipe.findMany({
          include: { ingredients: true, reviews: true, categories: true },
        });

        if (recipes.length > 0) {
          const documents = recipes.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            categorySlug: r.categories[0]?.slug,
            difficulty: r.difficulty,
            createdAt: r.createdAt.getTime(),
            reviewsCount: r.reviews.length,
            ingredients: r.ingredients.map((i) => i.name).join(' '),
          }));
          await this.searchService.addDocuments(documents);
          this.logger.log(`Synced ${recipes.length} recipes to Meilisearch.`);
        }
      }
    } catch (error) {
      this.logger.error('Failed to sync search index', error);
      throw error;
    }
  }

  async getGlobalStats() {
    const cached = await this.cacheManager.get('stats:global');
    if (cached) return cached;

    const [recipesCount, usersCount, reviewsCount] = await Promise.all([
      this.prisma.recipe.count(),
      this.prisma.user.count(),
      this.prisma.review.count(),
    ]);
    const result = {
      recipes: recipesCount,
      chefs: usersCount,
      reviews: reviewsCount,
    };
    await this.cacheManager.set('stats:global', result, 600000);
    return result;
  }

  async create(
    createRecipeDto: CreateRecipeDto,
    userId: string,
    file?: Express.Multer.File,
  ) {
    const { ingredients, steps, categorySlug, ...recipeData } = createRecipeDto;

    let imageUrl = recipeData.image;
    if (file) {
      imageUrl = await this.storageService.uploadFile(file);
    }

    const recipe = await this.prisma.recipe.create({
      data: {
        ...recipeData,
        image: imageUrl,
        authorId: userId,
        ingredients: { create: ingredients },
        steps: { create: steps },
        categories: { connect: { slug: categorySlug } },
      },
      include: { author: true, ingredients: true, categories: true },
    });

    await this.searchService.addDocuments([
      {
        id: recipe.id,
        title: recipe.title,
        description: recipe.description,
        categorySlug: categorySlug,
        difficulty: recipe.difficulty,
        createdAt: recipe.createdAt.getTime(),
        reviewsCount: 0,
        ingredients: recipe.ingredients.map((i) => i.name).join(' '),
      },
    ]);

    await this.cacheManager.del('stats:global');
    await this.cacheManager.del('recipes:popular');
    return recipe;
  }

  async findAll(
    query?: string,
    categorySlug?: string,
    ids?: string,
    sort?: string,
  ) {
    const where: Prisma.RecipeWhereInput = {};

    if (query) {
      const searchIds = await this.searchService.search(query, categorySlug);
      if (searchIds.length === 0) return [];
      where.id = { in: searchIds };
    } else if (ids) {
      const idList = ids.split(',').filter((id) => id.length > 0);
      if (idList.length > 0) where.id = { in: idList };
    } else if (categorySlug) {
      where.categories = { some: { slug: categorySlug } };
    }

    let orderBy:
      | Prisma.RecipeOrderByWithRelationInput
      | Prisma.RecipeOrderByWithRelationInput[] = { createdAt: 'desc' };

    if (sort === 'popular') {
      const cached = await this.cacheManager.get('recipes:popular');
      if (cached && !query && !categorySlug) return cached;

      orderBy = [{ reviews: { _count: 'desc' } }, { createdAt: 'desc' }];
    }

    const results = await this.prisma.recipe.findMany({
      where,
      include: {
        ingredients: true,
        categories: true,
        author: { select: { name: true, avatar: true } },
        reviews: true,
      },
      orderBy,
    });

    if (sort === 'popular' && !query && !categorySlug) {
      await this.cacheManager.set('recipes:popular', results, 300000);
    }

    return results;
  }

  async findOne(slug: string) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { slug },
      include: {
        ingredients: true,
        steps: { orderBy: { order: 'asc' } },
        categories: true,
        author: { select: { id: true, name: true, avatar: true, role: true } },
        reviews: {
          include: { user: { select: { name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!recipe) throw new NotFoundException(`Recipe not found`);
    return recipe;
  }

  async update(
    id: string,
    updateRecipeDto: UpdateRecipeDto,
    userId: string,
    file?: Express.Multer.File,
  ) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id } });
    if (!recipe) throw new NotFoundException('Recipe not found');

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (recipe.authorId !== userId && user?.role !== 'ADMIN') {
      throw new ForbiddenException('You can only edit your own recipes');
    }

    const { ingredients, steps, categorySlug, ...recipeData } = updateRecipeDto;

    let imageUrl = recipeData.image;
    if (file) {
      imageUrl = await this.storageService.uploadFile(file);
    }

    const updated = await this.prisma.recipe.update({
      where: { id },
      data: {
        ...recipeData,
        image: imageUrl,
        ...(categorySlug && {
          categories: {
            set: [],
            connect: { slug: categorySlug },
          },
        }),
        ...(ingredients && {
          ingredients: {
            deleteMany: {},
            create: ingredients,
          },
        }),
        ...(steps && {
          steps: {
            deleteMany: {},
            create: steps,
          },
        }),
      },
      include: { reviews: true, ingredients: true, categories: true },
    });

    await this.searchService.addDocuments([
      {
        id: updated.id,
        title: updated.title,
        description: updated.description,
        categorySlug: categorySlug || updated.categories[0]?.slug,
        difficulty: updated.difficulty,
        createdAt: updated.createdAt.getTime(),
        reviewsCount: updated.reviews.length,
        ingredients: updated.ingredients.map((i) => i.name).join(' '),
      },
    ]);

    await this.cacheManager.del('recipes:popular');
    return updated;
  }

  async remove(id: string, userId: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id } });
    if (!recipe) throw new NotFoundException('Recipe not found');

    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (recipe.authorId !== userId && user?.role !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own recipes');
    }

    await this.searchService.deleteDocument(id);
    await this.cacheManager.del('stats:global');
    await this.cacheManager.del('recipes:popular');

    return this.prisma.recipe.delete({ where: { id } });
  }

  async toggleFavorite(recipeId: string, userId: string) {
    const existing = await this.prisma.favorite.findUnique({
      where: { userId_recipeId: { userId, recipeId } },
    });

    if (existing) {
      await this.prisma.favorite.delete({
        where: { userId_recipeId: { userId, recipeId } },
      });
      return { isFavorite: false };
    } else {
      await this.prisma.favorite.create({
        data: { userId, recipeId },
      });
      return { isFavorite: true };
    }
  }

  async checkFavorite(recipeId: string, userId: string) {
    const existing = await this.prisma.favorite.findUnique({
      where: { userId_recipeId: { userId, recipeId } },
    });
    return { isFavorite: !!existing };
  }

  async getMyFavorites(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: {
        recipe: {
          include: {
            categories: true,
            author: { select: { name: true, avatar: true } },
            reviews: true,
          },
        },
      },
      orderBy: { addedAt: 'desc' },
    });
    return favorites.map((f) => f.recipe);
  }

  async findRelated(slug: string) {
    const currentRecipe = await this.prisma.recipe.findUnique({
      where: { slug },
      include: { categories: true },
    });
    if (!currentRecipe) return [];
    const categorySlug = currentRecipe.categories[0]?.slug;

    return this.prisma.recipe.findMany({
      where: {
        slug: { not: slug },
        categories: { some: { slug: categorySlug } },
      },
      take: 3,
      include: {
        categories: true,
        author: { select: { name: true, avatar: true } },
        reviews: true,
      },
      orderBy: { reviews: { _count: 'desc' } },
    });
  }

  async addReview(slug: string, dto: CreateReviewDto, userId: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { slug } });
    if (!recipe) throw new NotFoundException('Recipe not found');

    const review = await this.prisma.review.create({
      data: {
        rating: dto.rating,
        text: dto.text,
        recipeId: recipe.id,
        userId: userId,
      },
      include: { user: { select: { name: true, avatar: true } } },
    });

    const count = await this.prisma.review.count({
      where: { recipeId: recipe.id },
    });
    await this.searchService.addDocuments([
      {
        id: recipe.id,
        reviewsCount: count,
      },
    ]);

    await this.cacheManager.del('recipes:popular');
    await this.cacheManager.del('stats:global');

    return review;
  }

  async updateReview(id: string, dto: UpdateReviewDto, userId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId !== userId)
      throw new ForbiddenException('Not your review');

    const updated = await this.prisma.review.update({
      where: { id },
      data: dto,
      include: { user: { select: { name: true, avatar: true } } },
    });

    await this.cacheManager.del('recipes:popular');
    return updated;
  }

  async removeReview(id: string, userId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId !== userId)
      throw new ForbiddenException('Not your review');

    const result = await this.prisma.review.delete({ where: { id } });

    const count = await this.prisma.review.count({
      where: { recipeId: review.recipeId },
    });
    await this.searchService.addDocuments([
      {
        id: review.recipeId,
        reviewsCount: count,
      },
    ]);

    await this.cacheManager.del('recipes:popular');
    await this.cacheManager.del('stats:global');

    return result;
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        recipes: {
          include: {
            reviews: true,
            categories: true,
            author: { select: { name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const totalRecipes = user.recipes.length;

    let totalReviewsReceived = 0;
    let sumOfRatings = 0;

    user.recipes.forEach((recipe) => {
      recipe.reviews.forEach((review) => {
        sumOfRatings += review.rating;
        totalReviewsReceived++;
      });
    });

    const averageRating =
      totalReviewsReceived > 0
        ? (sumOfRatings / totalReviewsReceived).toFixed(1)
        : '0.0';

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
      stats: { totalRecipes, totalReviewsReceived, averageRating },
      recipes: user.recipes,
    };
  }
}
