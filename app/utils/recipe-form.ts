import type {
  CreateRecipeInput,
  Ingredient,
  IngredientUnit,
  RecipeCategory,
  RecipeDto,
} from '#shared/types/recipe'

/**
 * Valeur d'un champ numérique du formulaire. Avec `v-model`, un `<input type="number">`
 * donne un `number` quand il est rempli, et une chaîne vide quand il est vide.
 */
export type NumberField = number | string | null

/**
 * État d'un formulaire de recette. Les champs de saisie sont des textes
 * (c'est ce que fournit un `<input>`) ; `formToRecipeInput` les convertit.
 */
export interface RecipeFormValues {
  title: string
  category: RecipeCategory
  servings: NumberField
  prepTimeMin: NumberField
  cookTimeMin: NumberField
  ingredients: IngredientFormRow[]
  steps: StepFormRow[]
  /** Mots-clés séparés par des virgules. */
  tagsText: string
  source: string
  notes: string
}

/** Ligne d'ingrédient du formulaire : les champs sont du texte saisi, sauf la quantité (`NumberField`). */
export interface IngredientFormRow {
  name: string
  quantity: NumberField
  unit: IngredientUnit | ''
  note: string
}

/** Étape du formulaire. La position est déduite de l'ordre des lignes. */
export interface StepFormRow {
  description: string
}

/** Ligne d'ingrédient vide, pour le bouton « Ajouter un ingrédient ». */
export function emptyIngredientRow(): IngredientFormRow {
  return { name: '', quantity: '', unit: '', note: '' }
}

/** Étape vide, pour le bouton « Ajouter une étape ». */
export function emptyStepRow(): StepFormRow {
  return { description: '' }
}

/** Formulaire vide, avec une ligne d'ingrédient et une étape à remplir. */
export function emptyRecipeForm(): RecipeFormValues {
  return {
    title: '',
    category: 'plat',
    servings: '',
    prepTimeMin: '',
    cookTimeMin: '',
    ingredients: [emptyIngredientRow()],
    steps: [emptyStepRow()],
    tagsText: '',
    source: '',
    notes: '',
  }
}

/**
 * Remplit un formulaire à partir d'une recette existante (modification).
 *
 * @param recipe - Recette renvoyée par l'API.
 * @returns Les valeurs du formulaire.
 */
export function recipeToForm(recipe: RecipeDto): RecipeFormValues {
  return {
    title: recipe.title,
    category: recipe.category,
    servings: recipe.servings ?? '',
    prepTimeMin: recipe.prepTimeMin ?? '',
    cookTimeMin: recipe.cookTimeMin ?? '',
    ingredients: recipe.ingredients.map((ingredient) => ({
      name: ingredient.name,
      quantity: ingredient.quantity ?? '',
      unit: ingredient.unit ?? '',
      note: ingredient.note ?? '',
    })),
    steps: [...recipe.steps]
      .sort((a, b) => a.position - b.position)
      .map((step) => ({ description: step.description })),
    tagsText: recipe.tags.join(', '),
    source: recipe.source ?? '',
    notes: recipe.notes ?? '',
  }
}

/** Indique qu'aucun champ de la ligne n'est rempli. */
function isBlankIngredient(row: IngredientFormRow): boolean {
  return !row.name.trim() && toNumber(row.quantity) === undefined && !row.unit && !row.note.trim()
}

/**
 * Retire les lignes d'ingrédients et d'étapes laissées vides.
 *
 * @param values - Valeurs du formulaire.
 * @returns Une copie sans ligne vide.
 */
export function withoutBlankRows(values: RecipeFormValues): RecipeFormValues {
  return {
    ...values,
    ingredients: values.ingredients.filter((row) => !isBlankIngredient(row)),
    steps: values.steps.filter((row) => row.description.trim() !== ''),
  }
}

/**
 * Convertit un champ numérique du formulaire.
 *
 * @param value - Valeur du champ : nombre, texte ou `null`.
 * @returns `undefined` si le champ est vide ou n'est pas un nombre valide, sinon le nombre.
 */
function toNumber(value: NumberField): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }
  return undefined
}

/**
 * Convertit les valeurs du formulaire en données à envoyer à l'API.
 * Les champs facultatifs laissés vides sont omis.
 *
 * @param values - Valeurs du formulaire (sans ligne vide, voir `withoutBlankRows`).
 * @returns Le corps de la requête de création ou de modification.
 */
export function formToRecipeInput(values: RecipeFormValues): CreateRecipeInput {
  const input: CreateRecipeInput = {
    title: values.title,
    category: values.category,
    ingredients: values.ingredients.map((row) => {
      const ingredient: Ingredient = { name: row.name }
      const quantity = toNumber(row.quantity)
      if (quantity !== undefined) ingredient.quantity = quantity
      if (row.unit) ingredient.unit = row.unit
      if (row.note.trim()) ingredient.note = row.note
      return ingredient
    }),
    steps: values.steps.map((row, index) => ({
      position: index + 1,
      description: row.description,
    })),
    tags: values.tagsText
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag !== ''),
  }

  const servings = toNumber(values.servings)
  if (servings !== undefined) input.servings = servings
  const prepTimeMin = toNumber(values.prepTimeMin)
  if (prepTimeMin !== undefined) input.prepTimeMin = prepTimeMin
  const cookTimeMin = toNumber(values.cookTimeMin)
  if (cookTimeMin !== undefined) input.cookTimeMin = cookTimeMin
  if (values.source.trim()) input.source = values.source
  if (values.notes.trim()) input.notes = values.notes

  return input
}
