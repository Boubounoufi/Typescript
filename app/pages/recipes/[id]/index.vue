<script setup lang="ts">
/**
 * Fiche détaillée d'une recette : ingrédients, étapes, mots-clés, boutons Modifier et Supprimer.
 */
import type { RecipeDto } from '#shared/types/recipe'

const route = useRoute()
const id = computed(() => String(route.params.id))

const { data: recipe, error } = await useFetch<RecipeDto>(
  () => `/api/recipes/${encodeURIComponent(id.value)}`,
)

if (error.value || !recipe.value) {
  const body = error.value?.data
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    statusMessage: isApiError(body) ? body.message : 'Impossible de charger la recette.',
    fatal: true,
  })
}

useHead({ title: () => recipe.value?.title })

const sortedSteps = computed(() =>
  [...(recipe.value?.steps ?? [])].sort((a, b) => a.position - b.position),
)

const facts = computed(() => {
  const current = recipe.value
  if (!current) return []
  const entries: { label: string; value: string }[] = []
  if (current.servings) entries.push({ label: 'Personnes', value: String(current.servings) })
  if (current.prepTimeMin !== undefined) entries.push({ label: 'Préparation', value: formatDuration(current.prepTimeMin) })
  if (current.cookTimeMin !== undefined) entries.push({ label: 'Cuisson', value: formatDuration(current.cookTimeMin) })
  return entries
})

const api = useRecipesApi()
const deleteError = ref<string>()
const deleting = ref(false)

/** Supprime la recette après confirmation, puis revient à la liste. */
async function onDelete(): Promise<void> {
  const current = recipe.value
  if (!current || !window.confirm(`Supprimer « ${current.title} » ? Cette action est définitive.`)) return

  deleting.value = true
  deleteError.value = undefined
  try {
    await api.remove(current.id)
    clearNuxtData()
    await navigateTo('/')
  } catch (error) {
    deleteError.value =
      error instanceof ApiRequestError ? error.apiError.message : 'La suppression a échoué. Réessayez dans un instant.'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <article v-if="recipe" class="fiche" :data-category="recipe.category">
    <NuxtLink class="back-link" :to="{ path: '/', query: { category: recipe.category } }">
      Retour aux recettes
    </NuxtLink>

    <h1 class="fiche-title">{{ recipe.title }}</h1>
    <p class="fiche-category">{{ formatCategory(recipe.category) }}</p>

    <dl v-if="facts.length" class="facts">
      <div v-for="fact in facts" :key="fact.label">
        <dt>{{ fact.label }}</dt>
        <dd>{{ fact.value }}</dd>
      </div>
    </dl>

    <div class="fiche-body">
      <section class="ingredients" aria-labelledby="ingredients-title">
        <h2 id="ingredients-title" class="section-title">Ingrédients</h2>
        <ul class="ingredient-list">
          <li v-for="(ingredient, index) in recipe.ingredients" :key="index">
            {{ formatIngredient(ingredient) }}
          </li>
        </ul>
      </section>

      <section aria-labelledby="steps-title">
        <h2 id="steps-title" class="section-title">Préparation</h2>
        <ol class="steps">
          <li v-for="step in sortedSteps" :key="step.position">
            <span>{{ step.description }}</span>
          </li>
        </ol>
      </section>
    </div>

    <p v-if="recipe.notes" class="fiche-notes">{{ recipe.notes }}</p>
    <p v-if="recipe.source" class="fiche-source">Source : {{ recipe.source }}</p>

    <ul v-if="recipe.tags.length" class="tag-list fiche-tags" aria-label="Mots-clés">
      <li v-for="tag in recipe.tags" :key="tag">
        <NuxtLink class="tag" :to="{ path: '/', query: { tag } }">{{ tag }}</NuxtLink>
      </li>
    </ul>

    <p v-if="deleteError" class="form-summary" role="alert">{{ deleteError }}</p>

    <div class="fiche-actions">
      <NuxtLink class="button button-primary" :to="`/recipes/${encodeURIComponent(recipe.id)}/edit`">
        Modifier
      </NuxtLink>
      <button type="button" class="button button-danger" :disabled="deleting" @click="onDelete">
        {{ deleting ? 'Suppression…' : 'Supprimer' }}
      </button>
    </div>
  </article>
</template>
