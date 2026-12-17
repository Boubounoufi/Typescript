/**
 * Page de résultats renvoyée par l'API pour une liste.
 *
 * @typeParam T - Type des éléments de la page.
 */
export interface Paginated<T> {
  /** Éléments de la page demandée. */
  items: T[]
  /** Nombre total d'éléments, toutes pages confondues. */
  total: number
  /** Numéro de la page (à partir de 1). */
  page: number
  /** Nombre maximal d'éléments par page. */
  pageSize: number
}

/** Codes d'erreur que l'API peut renvoyer. */
export type ApiErrorCode =
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'CONFLICT'
  | 'INTERNAL_ERROR'

/** Corps de réponse de l'API en cas d'erreur. */
export interface ApiError {
  code: ApiErrorCode
  /** Message lisible, en français. */
  message: string
  /** Pour `VALIDATION_ERROR` : un message par champ, indexé par chemin (`ingredients[0].name`). */
  fields?: Record<string, string>
}

/** Statut HTTP associé à chaque code d'erreur. */
export const API_ERROR_STATUS: Record<ApiErrorCode, number> = {
  NOT_FOUND: 404,
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
}
