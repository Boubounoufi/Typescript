import type { Paginated } from '#shared/types/api'
import type { UserId } from '#shared/types/auth'
import type {
  CreateRecipeInput,
  RecipeSearchQuery,
  UpdateRecipeInput,
} from '#shared/types/recipe'
import type { RecipeEntity } from '../entities/recipe.entity'
import type { Repository } from './repository'

/** Recette à créer : les données du formulaire, plus le compte propriétaire. */
export type NewRecipe = CreateRecipeInput & { ownerId: UserId }

/** Critères de recherche : ceux de l'API, restreints aux recettes d'un compte. */
export type RecipeCriteria = RecipeSearchQuery & { ownerId: UserId }

/**
 * Dépôt des recettes : le dépôt générique, plus la recherche.
 * Le dépôt ne contrôle pas à qui appartient une recette : c'est le rôle des cas d'usage.
 */
export interface RecipeRepository
  extends Repository<RecipeEntity, NewRecipe, UpdateRecipeInput> {
  search(criteria: RecipeCriteria): Promise<Paginated<RecipeEntity>>

  /**
   * Attribue à un compte les recettes qui n'ont pas de propriétaire
   * (celles créées avant l'arrivée des comptes).
   *
   * @param ownerId - Compte qui reçoit les recettes.
   * @returns Le nombre de recettes attribuées.
   */
  adoptOrphans(ownerId: UserId): Promise<number>
}
