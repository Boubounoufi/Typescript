import { getAuthUseCases } from '../../infrastructure/auth-use-cases.provider'
import { defineApiHandler, unwrap } from '../../presentation/api-handler'
import { setSessionCookie } from '../../presentation/session'
import { presentUser } from '../../presenters/user.presenter'
import { validateRegister } from '../../validation/auth.validation'

/** POST /api/auth/register — crée un compte et connecte son propriétaire. */
export default defineApiHandler(async (event) => {
  const input = unwrap(await validateRegister(await readBody(event)))
  const { user, token, expiresAt } = await getAuthUseCases().register.execute(input)
  setSessionCookie(event, token, expiresAt)
  setResponseStatus(event, 201)
  return presentUser(user)
})
