import 'reflect-metadata'
import {
  Transform,
  Type,
  type ClassConstructor,
  type TransformFnParams,
} from 'class-transformer'
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  registerDecorator,
  type ValidationOptions,
} from 'class-validator'
import { INGREDIENT_UNITS, RECIPE_CATEGORIES } from '#shared/types/recipe'
import type {
  CreateRecipeInput,
  Ingredient,
  IngredientUnit,
  RecipeCategory,
  RecipeSearchQuery,
  Step,
  UpdateRecipeInput,
} from '#shared/types/recipe'
import type { ValidationResult } from '#shared/types/validation'
import { compose, isRecord, TextRule, trimString, validateInput } from './common'

/** Longueur maximale d'un titre de recette. */
export const MAX_TITLE_LENGTH = 120
/** Nombre de recettes par page si la requête n'en précise pas. */
export const DEFAULT_PAGE_SIZE = 20
/** Nombre maximal de recettes par page. */
export const MAX_PAGE_SIZE = 1000

/**
 * Entier, converti depuis un texte si besoin (les query params arrivent en texte).
 *
 * @param min - Valeur minimale autorisée.
 * @param max - Valeur maximale autorisée (optionnelle).
 */
const IntegerRule = (min: number, max?: number): PropertyDecorator =>
  compose(
    Type(() => Number),
    IsInt({ message: 'doit être un entier' }),
    Min(min, { message: `doit être supérieur ou égal à ${min}` }),
    ...(max === undefined
      ? []
      : [Max(max, { message: `doit être inférieur ou égal à ${max}` })]),
  )

/** Nombre décimal positif ou nul (quantité d'un ingrédient). */
const QuantityRule = (): PropertyDecorator =>
  compose(
    Type(() => Number),
    IsNumber({ allowNaN: false, allowInfinity: false }, { message: 'doit être un nombre' }),
    Min(0, { message: 'doit être supérieur ou égal à 0' }),
  )

/** Liste de tags : chaque tag est un texte non vide de 30 caractères maximum. */
const TagsRule = (): PropertyDecorator =>
  compose(
    Transform(({ value }: TransformFnParams): unknown =>
      Array.isArray(value) ? value.map((tag: unknown) => trimString({ value: tag } as TransformFnParams)) : value,
    ),
    IsArray({ message: 'doit être une liste' }),
    IsString({ each: true, message: 'chaque tag doit être du texte' }),
    IsNotEmpty({ each: true, message: 'un tag ne peut pas être vide' }),
    MaxLength(30, { each: true, message: 'un tag ne peut pas dépasser 30 caractères' }),
  )

/**
 * Liste d'objets imbriqués, eux-mêmes validés.
 *
 * @typeParam T - Classe Input des éléments de la liste.
 * @param itemType - Classe utilisée pour instancier et valider chaque élément.
 * @param minItems - Nombre minimal d'éléments.
 */
const NestedList = <T>(itemType: ClassConstructor<T>, minItems: number): PropertyDecorator =>
  compose(
    Type(() => itemType),
    IsArray({ message: 'doit être une liste' }),
    ArrayMinSize(minItems, { message: `doit contenir au moins ${minItems} élément(s)` }),
    ValidateNested({ each: true, message: 'chaque élément doit être un objet' }),
  )

/** Catégorie parmi `RECIPE_CATEGORIES`. */
const CategoryRule = (): PropertyDecorator =>
  IsIn(RECIPE_CATEGORIES, { message: `doit être parmi : ${RECIPE_CATEGORIES.join(', ')}` })

/**
 * Décorateur personnalisé : chaque élément de la liste doit avoir une `position` différente.
 *
 * @param options - Options class-validator (message personnalisé, etc.).
 * @remarks Une valeur qui n'est pas une liste est acceptée ici : c'est la règle `IsArray` qui la signale.
 */
function HasUniquePositions(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'hasUniquePositions',
      target: target.constructor,
      propertyName: String(propertyKey),
      options: { message: 'les positions doivent être uniques', ...options },
      validator: {
        validate(value: unknown): boolean {
          if (!Array.isArray(value)) return true
          const positions = value.map((item: { position?: unknown }) => item?.position)
          return new Set(positions).size === positions.length
        },
      },
    })
  }
}

/** Ingrédient reçu dans le corps d'une requête. */
export class IngredientInput implements Ingredient {
  @TextRule(100)
  name!: string

  @IsOptional()
  @QuantityRule()
  quantity?: number

  @IsOptional()
  @IsIn(INGREDIENT_UNITS, { message: `doit être parmi : ${INGREDIENT_UNITS.join(', ')}` })
  unit?: IngredientUnit

  @IsOptional()
  @TextRule(200)
  note?: string
}

/** Étape reçue dans le corps d'une requête. */
export class StepInput implements Step {
  @IntegerRule(1)
  position!: number

  @TextRule(2000)
  description!: string
}

/**
 * Corps attendu pour créer une recette.
 * `implements CreateRecipeInput` fait vérifier à la compilation que la classe
 * respecte le contrat défini dans `shared/types/recipe.ts`.
 */
export class CreateRecipeRequest implements CreateRecipeInput {
  @TextRule(MAX_TITLE_LENGTH)
  title!: string

  @CategoryRule()
  category!: RecipeCategory

  @IsOptional()
  @IntegerRule(1)
  servings?: number

  @IsOptional()
  @IntegerRule(0)
  prepTimeMin?: number

  @IsOptional()
  @IntegerRule(0)
  cookTimeMin?: number

  @NestedList(IngredientInput, 1)
  ingredients!: IngredientInput[]

  @NestedList(StepInput, 1)
  @HasUniquePositions()
  steps!: StepInput[]

  /** Vaut `[]` si le client n'envoie pas de tags. */
  @TagsRule()
  tags: string[] = []

  @IsOptional()
  @TextRule(200)
  source?: string

  @IsOptional()
  @TextRule(2000)
  notes?: string
}

/**
 * Corps attendu pour modifier une recette : tous les champs sont optionnels,
 * mais ceux qui sont fournis doivent être valides.
 */
export class UpdateRecipeRequest implements UpdateRecipeInput {
  @IsOptional()
  @TextRule(MAX_TITLE_LENGTH)
  title?: string

  @IsOptional()
  @CategoryRule()
  category?: RecipeCategory

  @IsOptional()
  @IntegerRule(1)
  servings?: number

  @IsOptional()
  @IntegerRule(0)
  prepTimeMin?: number

  @IsOptional()
  @IntegerRule(0)
  cookTimeMin?: number

  @IsOptional()
  @NestedList(IngredientInput, 1)
  ingredients?: IngredientInput[]

  @IsOptional()
  @NestedList(StepInput, 1)
  @HasUniquePositions()
  steps?: StepInput[]

  @IsOptional()
  @TagsRule()
  tags?: string[]

  @IsOptional()
  @TextRule(200)
  source?: string

  @IsOptional()
  @TextRule(2000)
  notes?: string
}

/** Paramètres de recherche (query string). Page et taille ont une valeur par défaut. */
export class RecipeSearchRequest implements RecipeSearchQuery {
  @IsOptional()
  @TextRule(100)
  q?: string

  @IsOptional()
  @TextRule(100)
  ingredient?: string

  @IsOptional()
  @CategoryRule()
  category?: RecipeCategory

  @IsOptional()
  @TextRule(30)
  tag?: string

  @IntegerRule(1)
  page: number = 1

  @IntegerRule(1, MAX_PAGE_SIZE)
  pageSize: number = DEFAULT_PAGE_SIZE
}

/**
 * Valide le corps d'une création de recette.
 *
 * @param raw - Corps de la requête, non vérifié.
 * @returns La recette à créer, ou les erreurs par champ.
 * @example
 * ```ts
 * const result = await validateCreateRecipe(await readBody(event))
 * if (!result.success) throw createError({ statusCode: 400, data: toValidationApiError(result.errors) })
 * // result.data est un CreateRecipeInput
 * ```
 */
export function validateCreateRecipe(
  raw: unknown,
): Promise<ValidationResult<CreateRecipeInput>> {
  return validateInput(CreateRecipeRequest, raw)
}

/**
 * Valide le corps d'une modification de recette.
 *
 * @param raw - Corps de la requête, non vérifié.
 * @returns Les champs à modifier, ou les erreurs par champ.
 * @remarks Refuse un corps qui ne contient aucun champ à modifier.
 */
export async function validateUpdateRecipe(
  raw: unknown,
): Promise<ValidationResult<UpdateRecipeInput>> {
  const result = await validateInput(UpdateRecipeRequest, raw)

  if (result.success && Object.values(result.data).every((value) => value === undefined)) {
    return { success: false, errors: { body: 'aucun champ à modifier' } }
  }
  return result
}

/**
 * Valide les paramètres de recherche d'une requête GET.
 *
 * @param raw - Query string déjà parsée (valeurs en texte).
 * @returns Les critères de recherche (page et taille renseignées), ou les erreurs.
 * @remarks Un paramètre vide (`?q=`) est traité comme absent.
 */
export function validateRecipeSearch(
  raw: unknown,
): Promise<ValidationResult<RecipeSearchQuery>> {
  const withoutEmpty = isRecord(raw)
    ? Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== ''))
    : raw
  return validateInput(RecipeSearchRequest, withoutEmpty)
}
