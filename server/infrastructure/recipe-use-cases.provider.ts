import {
  createRecipeUseCases,
  type RecipeUseCases,
} from '../application/recipe.use-cases'
import { getRecipeRepository } from './recipe-repository.provider'

let useCases: RecipeUseCases | undefined

/**
 * Fournit les cas d'usage de l'application, branchés sur le repository SQLite
 * (créés au premier appel).
 *
 * @returns Les cas d'usage partagés par toutes les routes.
 */
export function getRecipeUseCases(): RecipeUseCases {
  useCases ??= createRecipeUseCases(getRecipeRepository())
  return useCases
}
