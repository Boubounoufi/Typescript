import { getRecipeUseCases } from '../../infrastructure/recipe-use-cases.provider'
import { defineApiHandler, unwrap } from '../../presentation/api-handler'
import { requireUser } from '../../presentation/session'
import { presentRecipe } from '../../presenters/recipe.presenter'
import { validateUpdateRecipe } from '../../validation/recipe.validation'

/** PUT /api/recipes/:id — modification partielle d'une recette du compte connecté. */
export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') ?? ''
  const changes = unwrap(await validateUpdateRecipe(await readBody(event)))
  const recipe = await getRecipeUseCases().update.execute({ id, changes, ownerId: user.id })
  return presentRecipe(recipe)
})
