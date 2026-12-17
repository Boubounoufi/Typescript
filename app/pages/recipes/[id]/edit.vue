<script setup lang="ts">
/**
 * Modification d'une recette : formulaire prérempli, envoi des changements, retour à la fiche.
 */
import type { CreateRecipeInput, RecipeDto } from '#shared/types/recipe'
import { recipeToForm } from '~/utils/recipe-form'

const route = useRoute()
const id = String(route.params.id)

const { data: recipe, error } = await useFetch<RecipeDto>(
  `/api/recipes/${encodeURIComponent(id)}`,
)

if (error.value || !recipe.value) {
  const body = error.value?.data
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    statusMessage: isApiError(body) ? body.message : 'Impossible de charger la recette.',
    fatal: true,
  })
}

useHead({ title: () => (recipe.value ? `Modifier ${recipe.value.title}` : 'Modifier') })

const initial = recipeToForm(recipe.value)
const api = useRecipesApi()
const { errors, formError, reset, capture } = useFormErrors()
const busy = ref(false)

/**
 * Envoie les modifications à l'API.
 *
 * @param input - Données issues du formulaire.
 */
async function onSubmit(input: CreateRecipeInput): Promise<void> {
  busy.value = true
  reset()
  try {
    await api.update(id, input)
    clearNuxtData()
    await navigateTo(`/recipes/${encodeURIComponent(id)}`)
  } catch (error) {
    capture(error)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <RecipeForm
    :initial="initial"
    title="Modifier la recette"
    submit-label="Enregistrer les changements"
    :cancel-to="`/recipes/${encodeURIComponent(id)}`"
    :busy="busy"
    :errors="errors"
    :form-error="formError"
    @submit="onSubmit"
  />
</template>
