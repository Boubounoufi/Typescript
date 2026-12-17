import type { RecipeSummaryDto } from '#shared/types/recipe'

/**
 * Ce qu'affiche une fiche de la liste : le résumé renvoyé par l'API
 * **plus** des textes prêts à afficher (intersection de types).
 */
export type RecipeCardModel = RecipeSummaryDto & {
  categoryLabel: string
  totalTime: string | undefined
}

/**
 * Prépare un résumé de recette pour l'affichage.
 *
 * @param summary - Résumé renvoyé par l'API.
 * @returns Le résumé complété du nom de la catégorie et de la durée totale.
 */
export function toRecipeCardModel(summary: RecipeSummaryDto): RecipeCardModel {
  return {
    ...summary,
    categoryLabel: formatCategory(summary.category),
    totalTime: formatTotalTime(summary),
  }
}
