import type { RecipeRepository } from '../repositories/recipe.repository'
import { getDatabase } from './database.provider'
import { SqliteRecipeRepository } from './sqlite/sqlite-recipe.repository'

let repository: RecipeRepository | undefined

/**
 * Fournit le repository de recettes de l'application (créé au premier appel).
 *
 * C'est, avec les autres providers, le seul endroit qui connaît SQLite : le reste du code
 * (use cases, routes) reçoit un `RecipeRepository` et ignore quelle base se cache derrière.
 *
 * @returns Le repository partagé par toute l'application.
 */
export function getRecipeRepository(): RecipeRepository {
  repository ??= new SqliteRecipeRepository(getDatabase())
  return repository
}
