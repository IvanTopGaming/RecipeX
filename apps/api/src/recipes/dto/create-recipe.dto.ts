import {
  IsString,
  IsInt,
  IsOptional,
  IsArray,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Difficulty } from '@prisma/client';

class CreateIngredientDto {
  @IsString()
  name: string;

  @IsString()
  amount: string;
}

class CreateStepDto {
  @IsInt()
  order: number;

  @IsString()
  description: string;
}

export class CreateRecipeDto {
  @IsString()
  title: string;

  @IsString()
  slug: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsEnum(Difficulty)
  @IsOptional()
  difficulty?: Difficulty;

  @IsInt()
  cookingTime: number;

  @IsInt()
  @IsOptional()
  calories?: number;

  @IsString()
  categorySlug: string;

  @IsString()
  @IsOptional()
  authorId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateIngredientDto)
  ingredients: CreateIngredientDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStepDto)
  steps: CreateStepDto[];
}
