import type { H3Event } from 'h3'
import { API_ERROR_STATUS, type ApiError } from '#shared/types/api'
import type { ValidationResult } from '#shared/types/validation'
import {
  EmailAlreadyUsedError,
  InvalidCredentialsError,
  RecipeNotFoundError,
  UnauthorizedError,
} from '../application/errors'
import { toValidationApiError } from '../validation/common'

/** Erreur levée quand les données reçues ne respectent pas les règles de validation. */
export class RequestValidationError extends Error {
  /**
   * @param fields - Message d'erreur par champ.
   */
  constructor(readonly fields: Record<string, string>) {
    super('Données invalides')
    this.name = 'RequestValidationError'
  }
}

/**
 * Extrait les données d'un résultat de validation.
 *
 * @typeParam T - Type des données validées.
 * @param result - Résultat d'une fonction `validate...`.
 * @returns Les données validées.
 * @throws {RequestValidationError} Si la validation a échoué.
 */
export function unwrap<T>(result: ValidationResult<T>): T {
  if (!result.success) throw new RequestValidationError(result.errors)
  return result.data
}

/** Traduit une erreur quelconque en corps de réponse d'API. */
function toApiError(error: unknown): ApiError {
  if (error instanceof RequestValidationError) return toValidationApiError(error.fields)
  if (error instanceof RecipeNotFoundError) {
    return { code: 'NOT_FOUND', message: error.message }
  }
  if (error instanceof UnauthorizedError || error instanceof InvalidCredentialsError) {
    return { code: 'UNAUTHORIZED', message: error.message }
  }
  if (error instanceof EmailAlreadyUsedError) {
    return {
      code: 'CONFLICT',
      message: error.message,
      fields: { email: 'est déjà utilisé par un autre compte' },
    }
  }
  if (isError(error) && error.statusCode === 400) {
    return toValidationApiError({ body: 'JSON invalide ou illisible' })
  }
  console.error(error)
  return { code: 'INTERNAL_ERROR', message: 'Erreur interne du serveur' }
}

/**
 * Crée un handler de route qui renvoie toujours le même format d'erreur.
 * Toute erreur levée dans `handler` devient une `ApiError` avec le bon code HTTP,
 * donc les routes n'ont aucun `try/catch` à écrire.
 *
 * @typeParam T - Type de la réponse en cas de succès.
 * @param handler - Logique de la route.
 * @returns Un handler Nitro.
 */
export function defineApiHandler<T>(handler: (event: H3Event) => T | Promise<T>) {
  return defineEventHandler(async (event) => {
    try {
      return await handler(event)
    } catch (error) {
      const apiError = toApiError(error)
      setResponseStatus(event, API_ERROR_STATUS[apiError.code])
      return apiError
    }
  })
}
