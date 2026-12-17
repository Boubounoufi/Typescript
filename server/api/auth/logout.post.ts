import { getAuthUseCases } from '../../infrastructure/auth-use-cases.provider'
import { defineApiHandler } from '../../presentation/api-handler'
import { clearSessionCookie, readSessionToken } from '../../presentation/session'

/** POST /api/auth/logout — termine la session ; répond 204 même si personne n'était connecté. */
export default defineApiHandler(async (event) => {
  const token = readSessionToken(event)
  if (token !== undefined) await getAuthUseCases().logout.execute(token)
  clearSessionCookie(event)
  setResponseStatus(event, 204)
  return null
})
