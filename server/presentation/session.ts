import type { H3Event } from 'h3'
import { UnauthorizedError } from '../application/errors'
import type { UserEntity } from '../entities/user.entity'
import { getAuthUseCases } from '../infrastructure/auth-use-cases.provider'

/** Nom du cookie de session. */
export const SESSION_COOKIE = 'carnetis_session'

/**
 * Place le jeton de session dans un cookie.
 *
 * @param event - Requête en cours.
 * @param token - Jeton de la session.
 * @param expiresAt - Date d'expiration de la session.
 * @remarks Le cookie est `httpOnly` (illisible par JavaScript, donc protégé d'un vol par XSS)
 * et `sameSite: 'lax'` (non envoyé par un autre site lors d'un envoi de formulaire : protection CSRF).
 * Il est `secure` en production.
 */
export function setSessionCookie(event: H3Event, token: string, expiresAt: Date): void {
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  })
}

/**
 * Supprime le cookie de session.
 *
 * @param event - Requête en cours.
 */
export function clearSessionCookie(event: H3Event): void {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

/**
 * Lit le jeton de session de la requête.
 *
 * @param event - Requête en cours.
 * @returns Le jeton, ou `undefined` s'il n'y a pas de cookie.
 */
export function readSessionToken(event: H3Event): string | undefined {
  return getCookie(event, SESSION_COOKIE)
}

/**
 * Retrouve le compte connecté.
 *
 * @param event - Requête en cours.
 * @returns Le compte, ou `null` si personne n'est connecté.
 */
export async function currentUser(event: H3Event): Promise<UserEntity | null> {
  const token = readSessionToken(event)
  if (token === undefined) return null
  return getAuthUseCases().authenticate.execute(token)
}

/**
 * Exige un compte connecté.
 *
 * @param event - Requête en cours.
 * @returns Le compte connecté.
 * @throws {UnauthorizedError} Si personne n'est connecté (la réponse sera un 401).
 */
export async function requireUser(event: H3Event): Promise<UserEntity> {
  const user = await currentUser(event)
  if (user === null) throw new UnauthorizedError()
  return user
}
