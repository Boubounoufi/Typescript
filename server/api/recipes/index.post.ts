import { getRecipeUseCases } from '../../infrastructure/recipe-use-cases.provider'
import { defineApiHandler, unwrap } from '../../presentation/api-handler'
import { requireUser } from '../../presentation/session'
import { presentRecipe } from '../../presenters/recipe.presenter'
import { validateCreateRecipe } from '../../validation/recipe.validation'

/** POST /api/recipes — création d'une recette au nom du compte connecté. */
export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  const input = unwrap(await validateCreateRecipe(await readBody(event)))
  const recipe = await getRecipeUseCases().create.execute({ ...input, ownerId: user.id })
  setResponseStatus(event, 201)
  return presentRecipe(recipe)
})
