import { getRecipeUseCases } from '../../infrastructure/recipe-use-cases.provider'
import { defineApiHandler } from '../../presentation/api-handler'
import { requireUser } from '../../presentation/session'
import { presentRecipe } from '../../presenters/recipe.presenter'

/** GET /api/recipes/:id — une recette complète du compte connecté. */
export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') ?? ''
  const recipe = await getRecipeUseCases().get.execute({ id, ownerId: user.id })
  return presentRecipe(recipe)
})
