import type { ApiError } from '#shared/types/api'

/**
 * Erreur levée quand l'API répond par une erreur au format `ApiError`
 * (validation refusée, recette introuvable, connexion requise…).
 */
export class ApiRequestError extends Error {
  /**
   * @param apiError - Corps de la réponse d'erreur de l'API.
   */
  constructor(readonly apiError: ApiError) {
    super(apiError.message)
    this.name = 'ApiRequestError'
  }
}

/**
 * Exécute un appel réseau et traduit une réponse d'erreur de l'API en `ApiRequestError`.
 *
 * @typeParam T - Type de la réponse en cas de succès.
 * @param call - Appel réseau à exécuter.
 * @returns La réponse de l'API.
 * @throws {ApiRequestError} Si l'API répond avec une `ApiError`.
 */
export async function apiRequest<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call()
  } catch (error) {
    const body = typeof error === 'object' && error !== null && 'data' in error ? error.data : undefined
    if (isApiError(body)) throw new ApiRequestError(body)
    throw error
  }
}
