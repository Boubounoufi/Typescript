/**
 * Résultat d'une validation : une union discriminée par `success`.
 * Après avoir testé `result.success`, TypeScript sait si `data` ou `errors` est disponible.
 *
 * @typeParam T - Type des données une fois validées.
 * @example
 * ```ts
 * const result = validateCreateRecipe(body)
 * if (result.success) {
 *   console.log(result.data.title)
 * } else {
 *   console.log(result.errors)
 * }
 * ```
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string> }
