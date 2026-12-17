import type { SessionDto } from '#shared/types/auth'
import { defineApiHandler } from '../../presentation/api-handler'
import { currentUser } from '../../presentation/session'
import { presentUser } from '../../presenters/user.presenter'

/** GET /api/auth/me — le compte connecté, ou `{ user: null }` (jamais d'erreur 401 : « personne » est une réponse normale). */
export default defineApiHandler(async (event): Promise<SessionDto> => {
  const user = await currentUser(event)
  return { user: user === null ? null : presentUser(user) }
})
