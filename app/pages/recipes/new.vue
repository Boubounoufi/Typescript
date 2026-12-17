<script setup lang="ts">
/**
 * Création d'une recette : affiche le formulaire, envoie les données, puis ouvre la fiche créée.
 */
import type { CreateRecipeInput } from '#shared/types/recipe'
import { emptyRecipeForm } from '~/utils/recipe-form'

useHead({ title: 'Nouvelle recette' })

const api = useRecipesApi()
const { errors, formError, reset, capture } = useFormErrors()
const busy = ref(false)

/**
 * Envoie la nouvelle recette à l'API.
 *
 * @param input - Données issues du formulaire.
 * @remarks En cas d'erreur, les messages sont affichés dans le formulaire.
 */
async function onSubmit(input: CreateRecipeInput): Promise<void> {
  busy.value = true
  reset()
  try {
    const created = await api.create(input)
    clearNuxtData()
    await navigateTo(`/recipes/${encodeURIComponent(created.id)}`)
  } catch (error) {
    capture(error)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <RecipeForm
    :initial="emptyRecipeForm()"
    title="Nouvelle recette"
    submit-label="Enregistrer la recette"
    cancel-to="/"
    :busy="busy"
    :errors="errors"
    :form-error="formError"
    @submit="onSubmit"
  />
</template>
