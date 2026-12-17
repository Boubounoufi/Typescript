import type {
  Ingredient,
  IngredientUnit,
  RecipeCategory,
  RecipeDto,
} from '../types/recipe'

const CATEGORY_LABELS: Record<RecipeCategory, string> = {
  entree: 'Entrée',
  plat: 'Plat',
  dessert: 'Dessert',
  gouter: 'Goûter',
  boisson: 'Boisson',
  autre: 'Autre',
}

/**
 * Nom d'une catégorie, tel qu'il s'affiche.
 *
 * @param category - Catégorie de la recette.
 * @returns Le libellé en français (`'gouter'` donne `'Goûter'`).
 */
export function formatCategory(category: RecipeCategory): string {
  return CATEGORY_LABELS[category]
}

/**
 * Écrit une durée en heures et minutes.
 *
 * @param minutes - Durée en minutes.
 * @returns Le texte, par exemple `'45 min'`, `'2 h'` ou `'1 h 25'`.
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  if (rest === 0) return `${hours} h`
  return `${hours} h ${String(rest).padStart(2, '0')}`
}

/**
 * Durée totale d'une recette (préparation + cuisson).
 *
 * @param recipe - Recette, ou résumé : seuls les deux temps sont lus.
 * @returns La durée écrite, ou `undefined` si aucun temps n'est renseigné.
 */
export function formatTotalTime(
  recipe: Pick<RecipeDto, 'prepTimeMin' | 'cookTimeMin'>,
): string | undefined {
  const total = (recipe.prepTimeMin ?? 0) + (recipe.cookTimeMin ?? 0)
  return total > 0 ? formatDuration(total) : undefined
}

/** Ajoute « de » ou « d' » devant un nom (« de farine », « d'huile »). */
function withPartitive(name: string): string {
  return /^[aeiouyàâäéèêëîïôöùûüœh]/i.test(name) ? `d'${name}` : `de ${name}`
}

/** Met l'unité au pluriel quand c'est nécessaire (seule « pincée » varie). */
function formatUnit(unit: IngredientUnit, quantity: number): string {
  return unit === 'pincée' && quantity > 1 ? 'pincées' : unit
}

/**
 * Écrit un ingrédient comme on le lit dans un livre de cuisine.
 *
 * @param ingredient - Ingrédient à écrire.
 * @returns Par exemple `'200 g de farine'`, `'2 œufs'` ou `'200 g de farine, tamisée'`.
 */
export function formatIngredient(ingredient: Ingredient): string {
  const { name, quantity, unit, note } = ingredient

  let text: string
  if (quantity === undefined) {
    text = name
  } else {
    const amount = quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
    text =
      !unit || unit === 'pièce'
        ? `${amount} ${name}`
        : `${amount} ${formatUnit(unit, quantity)} ${withPartitive(name)}`
  }

  return note ? `${text}, ${note}` : text
}
