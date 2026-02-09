import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { AuthGuard } from '@nestjs/passport';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get('stats/global')
  getGlobalStats() {
    return this.recipesService.getGlobalStats();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    const rawData = {
      ...body,
      cookingTime: body.cookingTime
        ? parseInt(body.cookingTime, 10)
        : undefined,
      calories: body.calories ? parseInt(body.calories, 10) : undefined,
      ingredients: body.ingredients ? JSON.parse(body.ingredients) : [],
      steps: body.steps ? JSON.parse(body.steps) : [],
    };

    const createRecipeDto = plainToInstance(CreateRecipeDto, rawData);
    const errors = await validate(createRecipeDto);

    if (errors.length > 0) {
      const messages = errors
        .map((e) => Object.values(e.constraints || {}))
        .flat();
      throw new BadRequestException(messages);
    }

    return this.recipesService.create(createRecipeDto, req.user.id, file);
  }

  @Get()
  findAll(
    @Query('q') query?: string,
    @Query('category') category?: string,
    @Query('ids') ids?: string,
    @Query('sort') sort?: string,
  ) {
    return this.recipesService.findAll(query, category, ids, sort);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('profile/me')
  getProfile(@Request() req: any) {
    return this.recipesService.getProfile(req.user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('favorites/me')
  getMyFavorites(@Request() req: any) {
    return this.recipesService.getMyFavorites(req.user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post(':id/favorite')
  toggleFavorite(@Param('id') id: string, @Request() req: any) {
    return this.recipesService.toggleFavorite(id, req.user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id/favorite')
  checkFavorite(@Param('id') id: string, @Request() req: any) {
    return this.recipesService.checkFavorite(id, req.user.id);
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.recipesService.findOne(slug);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    const rawData = {
      ...body,
      cookingTime: body.cookingTime
        ? parseInt(body.cookingTime, 10)
        : undefined,
      calories: body.calories ? parseInt(body.calories, 10) : undefined,
      ingredients: body.ingredients ? JSON.parse(body.ingredients) : undefined,
      steps: body.steps ? JSON.parse(body.steps) : undefined,
    };

    const updateRecipeDto = plainToInstance(UpdateRecipeDto, rawData);
    const errors = await validate(updateRecipeDto);

    if (errors.length > 0) {
      const messages = errors
        .map((e) => Object.values(e.constraints || {}))
        .flat();
      throw new BadRequestException(messages);
    }

    return this.recipesService.update(id, updateRecipeDto, req.user.id, file);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.recipesService.remove(id, req.user.id);
  }

  @Get(':slug/related')
  findRelated(@Param('slug') slug: string) {
    return this.recipesService.findRelated(slug);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post(':slug/reviews')
  addReview(
    @Param('slug') slug: string,
    @Body() createReviewDto: CreateReviewDto,
    @Request() req: any,
  ) {
    return this.recipesService.addReview(slug, createReviewDto, req.user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('reviews/:id')
  updateReview(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Request() req: any,
  ) {
    return this.recipesService.updateReview(id, updateReviewDto, req.user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('reviews/:id')
  removeReview(@Param('id') id: string, @Request() req: any) {
    return this.recipesService.removeReview(id, req.user.id);
  }
}
