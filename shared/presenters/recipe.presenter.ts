import 'reflect-metadata'
import {
  Expose,
  Transform,
  Type,
  type TransformFnParams,
} from 'class-transformer'
import type {
  Ingredient,
  IngredientUnit,
  RecipeCategory,
  RecipeDto,
  RecipeId,
  RecipeSummaryDto,
  Step,
} from '../types/recipe'

/**
 * Presenters : classes qui décrivent ce que l'API renvoie.
 * Utilisés avec `plainToInstance(Presenter, source, { excludeExtraneousValues: true })`
 * (voir server/presenters) : seules les propriétés `@Expose()` sortent, les autres
 * sont supprimées.
 * `implements` vérifie à la compilation que chaque presenter respecte son DTO.
 */

/** NULL (base de données) devient `undefined` : le champ disparaît du JSON. */
function nullToUndefined({ value }: TransformFnParams): unknown {
  return value ?? undefined
}

/** Une `Date` devient une chaîne ISO 8601, seule forme possible en JSON. */
function dateToIso({ value }: TransformFnParams): unknown {
  return value instanceof Date ? value.toISOString() : value
}

/** Expose une propriété optionnelle en convertissant `null` en `undefined`. */
function ExposeOptional(): PropertyDecorator {
  return (target, propertyKey) => {
    Expose()(target, propertyKey)
    Transform(nullToUndefined)(target, propertyKey)
  }
}

/** Expose une date sous forme de chaîne ISO 8601. */
function ExposeDate(): PropertyDecorator {
  return (target, propertyKey) => {
    Expose()(target, propertyKey)
    Transform(dateToIso)(target, propertyKey)
  }
}

/** Ingrédient tel que renvoyé par l'API. */
export class IngredientPresenter implements Ingredient {
  @Expose()
  name!: string

  @ExposeOptional()
  quantity?: number

  @ExposeOptional()
  unit?: IngredientUnit

  @ExposeOptional()
  note?: string
}

/** Étape telle que renvoyée par l'API. */
export class StepPresenter implements Step {
  @Expose()
  position!: number

  @Expose()
  description!: string
}

/**
 * Recette complète renvoyée par l'API.
 *
 * @remarks Les ingrédients et les étapes doivent arriver déjà triés par position
 * (c'est le rôle du repository, via `ORDER BY position`).
 */
export class RecipePresenter implements RecipeDto {
  @Expose()
  id!: RecipeId

  @Expose()
  title!: string

  @Expose()
  category!: RecipeCategory

  @ExposeOptional()
  servings?: number

  @ExposeOptional()
  prepTimeMin?: number

  @ExposeOptional()
  cookTimeMin?: number

  @Expose()
  @Type(() => IngredientPresenter)
  ingredients!: IngredientPresenter[]

  @Expose()
  @Type(() => StepPresenter)
  steps!: StepPresenter[]

  @Expose()
  tags!: string[]

  @ExposeOptional()
  source?: string

  @ExposeOptional()
  notes?: string

  @ExposeDate()
  createdAt!: string

  @ExposeDate()
  updatedAt!: string
}

/** Recette résumée pour les listes (sans étapes ni ingrédients). */
export class RecipeSummaryPresenter implements RecipeSummaryDto {
  @Expose()
  id!: RecipeId

  @Expose()
  title!: string

  @Expose()
  category!: RecipeCategory

  @Expose()
  tags!: string[]

  @ExposeOptional()
  prepTimeMin?: number

  @ExposeOptional()
  cookTimeMin?: number
}
