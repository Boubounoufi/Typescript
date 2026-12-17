import type { UserId } from '#shared/types/auth'
import type {
  IngredientUnit,
  RecipeCategory,
  RecipeId,
} from '#shared/types/recipe'

/**
 * Ingrédient tel qu'il est stocké en base.
 * Différences avec le DTO : un identifiant numérique, le lien vers la recette,
 * et `null` à la place d'un champ absent (SQL n'a pas de `undefined`).
 */
export interface IngredientEntity {
  id: number
  recipeId: RecipeId
  position: number
  name: string
  quantity: number | null
  unit: IngredientUnit | null
  note: string | null
}

/** Étape de préparation telle qu'elle est stockée en base. */
export interface StepEntity {
  id: number
  recipeId: RecipeId
  position: number
  description: string
}

/**
 * Recette telle qu'elle est stockée en base, avec ses ingrédients, ses étapes et ses mots-clés.
 * Les dates sont de vrais objets `Date` ; le presenter les convertit en texte ISO pour l'API.
 */
export interface RecipeEntity {
  id: RecipeId
  /** Propriétaire de la recette. `null` pour une recette antérieure aux comptes, pas encore attribuée. */
  ownerId: UserId | null
  title: string
  category: RecipeCategory
  servings: number | null
  prepTimeMin: number | null
  cookTimeMin: number | null
  source: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
  ingredients: IngredientEntity[]
  steps: StepEntity[]
  tags: string[]
}
