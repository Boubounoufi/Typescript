import { API_ERROR_STATUS, type ApiError } from '../types/api'

/**
 * Type guard : indique si une valeur inconnue est une `ApiError` renvoyée par l'API.
 *
 * Une réponse d'erreur arrive du réseau sous forme de JSON non typé ; ce test
 * permet de l'utiliser ensuite avec son vrai type.
 *
 * @param value - Valeur à examiner (corps d'une réponse d'erreur, par exemple).
 * @returns `true` si la valeur a la forme d'une `ApiError`.
 * @example
 * ```ts
 * if (isApiError(error.data)) {
 *   console.log(error.data.code) // typé : ApiErrorCode
 * }
 * ```
 */
export function isApiError(value: unknown): value is ApiError {
  if (typeof value !== 'object' || value === null) return false

  const { code, message } = value as Record<string, unknown>
  return typeof message === 'string' && typeof code === 'string' && code in API_ERROR_STATUS
}
