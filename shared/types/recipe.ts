/** Identifiant d'une recette (UUID généré par le serveur). */
export type RecipeId = string

/** Catégories de recettes, dans l'ordre d'affichage. */
export const RECIPE_CATEGORIES = [
  'entree',
  'plat',
  'dessert',
  'gouter',
  'boisson',
  'autre',
] as const

/** Une des catégories de `RECIPE_CATEGORIES` (type union dérivé du tableau). */
export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number]

/** Unités de mesure acceptées pour un ingrédient. */
export const INGREDIENT_UNITS = [
  'g',
  'kg',
  'ml',
  'cl',
  'l',
  'c. à café',
  'c. à soupe',
  'pincée',
  'pièce',
] as const

/** Une des unités de `INGREDIENT_UNITS`. */
export type IngredientUnit = (typeof INGREDIENT_UNITS)[number]

/** Ligne de la liste d'ingrédients d'une recette. */
export interface Ingredient {
  name: string
  quantity?: number
  unit?: IngredientUnit
  /** Précision libre, par exemple « environ 2 kg ». */
  note?: string
}

/** Étape de préparation. */
export interface Step {
  /** Rang de l'étape, à partir de 1 ; unique dans une recette. */
  position: number
  description: string
}

/**
 * Recette telle que l'API la renvoie et que le front l'affiche.
 * Les dates sont des chaînes ISO 8601 : un objet `Date` ne survit pas au JSON.
 */
export interface RecipeDto {
  id: RecipeId
  title: string
  category: RecipeCategory
  /** Nombre de personnes. */
  servings?: number
  /** Temps de préparation, en minutes. */
  prepTimeMin?: number
  /** Temps de cuisson, en minutes. */
  cookTimeMin?: number
  ingredients: Ingredient[]
  steps: Step[]
  tags: string[]
  /** Origine de la recette (livre, personne…). */
  source?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

/** Corps d'une création : une recette sans les champs gérés par le serveur. */
export type CreateRecipeInput = Omit<RecipeDto, 'id' | 'createdAt' | 'updatedAt'>

/** Corps d'une modification : tous les champs modifiables sont facultatifs. */
export type UpdateRecipeInput = Partial<Omit<RecipeDto, 'id' | 'createdAt' | 'updatedAt'>>

/** Version allégée d'une recette, pour les listes. */
export type RecipeSummaryDto = Pick<RecipeDto, 'id' | 'title' | 'category' | 'tags' | 'prepTimeMin' | 'cookTimeMin'>

/** Paramètres de recherche d'une liste de recettes. Tous sont facultatifs. */
export interface RecipeSearchQuery {
  /** Texte cherché dans le titre. */
  q?: string
  /** Texte cherché dans les noms d'ingrédients. */
  ingredient?: string
  category?: RecipeCategory
  /** Mot-clé exact. */
  tag?: string
  /** Numéro de page, à partir de 1. */
  page?: number
  pageSize?: number
}

/**
 * Type guard : indique si une valeur inconnue est une catégorie valide.
 * Après un `if`, TypeScript traite la valeur comme un `RecipeCategory`.
 *
 * @param value - Valeur à tester (paramètre d'URL, corps de requête…).
 * @returns `true` si `value` fait partie de `RECIPE_CATEGORIES`.
 * @example
 * ```ts
 * const raw: unknown = 'plat'
 * if (isRecipeCategory(raw)) {
 *   formatCategory(raw) // raw est typé RecipeCategory
 * }
 * ```
 */
export function isRecipeCategory(value: unknown): value is RecipeCategory {
  return (RECIPE_CATEGORIES as readonly unknown[]).includes(value)
}

/**
 * Type guard : indique si une valeur inconnue est une unité valide.
 *
 * @param value - Valeur à tester.
 * @returns `true` si `value` fait partie de `INGREDIENT_UNITS`.
 */
export function isIngredientUnit(value: unknown): value is IngredientUnit {
  return (INGREDIENT_UNITS as readonly unknown[]).includes(value)
}
