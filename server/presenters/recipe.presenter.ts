import { plainToInstance, type ClassTransformOptions } from 'class-transformer'
import {
  RecipePresenter,
  RecipeSummaryPresenter,
} from '#shared/presenters/recipe.presenter'
import type { Paginated } from '#shared/types/api'
import type { RecipeEntity } from '../entities/recipe.entity'

/**
 * Options communes à tous les presenters : seules les propriétés marquées
 * `@Expose()` dans la classe presenter sont conservées. Les autres (identifiants
 * internes, champs techniques) sont supprimées.
 */
const PRESENT_OPTIONS: ClassTransformOptions = { excludeExtraneousValues: true }

/**
 * Présente une recette complète.
 *
 * @param entity - Recette lue en base.
 * @returns Le DTO à renvoyer au client (dates en ISO, champs internes retirés).
 */
export function presentRecipe(entity: RecipeEntity): RecipePresenter {
  return plainToInstance(RecipePresenter, entity, PRESENT_OPTIONS)
}

/**
 * Présente une recette sous forme résumée (pour les listes).
 *
 * @param entity - Recette lue en base.
 * @returns Le résumé à renvoyer au client.
 */
export function presentRecipeSummary(entity: RecipeEntity): RecipeSummaryPresenter {
  return plainToInstance(RecipeSummaryPresenter, entity, PRESENT_OPTIONS)
}

/**
 * Présente plusieurs recettes sous forme résumée.
 *
 * @param entities - Recettes lues en base.
 * @returns Les résumés, dans le même ordre.
 */
export function presentRecipeSummaries(entities: RecipeEntity[]): RecipeSummaryPresenter[] {
  return plainToInstance(RecipeSummaryPresenter, entities, PRESENT_OPTIONS)
}

/**
 * Présente une page de résultats de recherche.
 *
 * @param page - Page de recettes lue en base, avec son total.
 * @returns La même page, dont chaque recette est présentée sous forme résumée.
 */
export function presentRecipePage(
  page: Paginated<RecipeEntity>,
): Paginated<RecipeSummaryPresenter> {
  return { ...page, items: presentRecipeSummaries(page.items) }
}
