import { getAuthUseCases } from '../../infrastructure/auth-use-cases.provider'
import { defineApiHandler, unwrap } from '../../presentation/api-handler'
import { setSessionCookie } from '../../presentation/session'
import { presentUser } from '../../presenters/user.presenter'
import { validateLogin } from '../../validation/auth.validation'

/** POST /api/auth/login — connecte un compte existant. */
export default defineApiHandler(async (event) => {
  const input = unwrap(await validateLogin(await readBody(event)))
  const { user, token, expiresAt } = await getAuthUseCases().login.execute(input)
  setSessionCookie(event, token, expiresAt)
  return presentUser(user)
})
