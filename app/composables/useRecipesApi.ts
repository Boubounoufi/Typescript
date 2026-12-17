import type {
  CreateRecipeInput,
  RecipeDto,
  RecipeId,
  UpdateRecipeInput,
} from '#shared/types/recipe'

/**
 * Appels d'écriture vers l'API des recettes (la lecture passe par `useFetch` dans les pages).
 *
 * @returns Les fonctions `create`, `update` et `remove`.
 * @remarks Si le serveur répond « connexion requise » (session expirée), le compte est
 * oublié et la page de connexion s'ouvre.
 */
export function useRecipesApi() {
  const { expire } = useAuth()
  const router = useRouter()

  /** Appel réseau, avec renvoi vers la connexion si la session a expiré. */
  async function guarded<T>(call: () => Promise<T>): Promise<T> {
    try {
      return await apiRequest(call)
    } catch (error) {
      if (error instanceof ApiRequestError && error.apiError.code === 'UNAUTHORIZED') {
        expire()
        await router.push('/login')
      }
      throw error
    }
  }

  return {
    /** Crée une recette. */
    create: (input: CreateRecipeInput) =>
      guarded(() => $fetch<RecipeDto>('/api/recipes', { method: 'POST', body: input })),

    /** Modifie une recette. */
    update: (id: RecipeId, changes: UpdateRecipeInput) =>
      guarded(() =>
        $fetch<RecipeDto>(`/api/recipes/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: changes,
        }),
      ),

    /** Supprime une recette. */
    remove: (id: RecipeId) =>
      guarded(() =>
        $fetch<void>(`/api/recipes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      ),
  }
}
