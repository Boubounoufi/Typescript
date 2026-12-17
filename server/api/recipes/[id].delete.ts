import { getRecipeUseCases } from '../../infrastructure/recipe-use-cases.provider'
import { defineApiHandler } from '../../presentation/api-handler'
import { requireUser } from '../../presentation/session'

/** DELETE /api/recipes/:id — suppression d'une recette du compte connecté ; répond 204 sans contenu. */
export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') ?? ''
  await getRecipeUseCases().remove.execute({ id, ownerId: user.id })
  setResponseStatus(event, 204)
  return null
})
