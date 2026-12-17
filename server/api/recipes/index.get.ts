import { getRecipeUseCases } from '../../infrastructure/recipe-use-cases.provider'
import { defineApiHandler, unwrap } from '../../presentation/api-handler'
import { requireUser } from '../../presentation/session'
import { presentRecipePage } from '../../presenters/recipe.presenter'
import { validateRecipeSearch } from '../../validation/recipe.validation'

/** GET /api/recipes — recherche paginée parmi les recettes du compte connecté. */
export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  const query = unwrap(await validateRecipeSearch(getQuery(event)))
  const page = await getRecipeUseCases().search.execute({ ...query, ownerId: user.id })
  return presentRecipePage(page)
})
