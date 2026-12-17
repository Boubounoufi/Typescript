<script setup lang="ts">
/**
 * Liste des recettes : recherche et onglets de catégories. Toutes les recettes sont affichées à la suite, sans pagination.
 * La recherche se lance toute seule pendant la frappe. Les filtres vivent dans l'URL (`?q=…&category=…`) : le bouton « retour » et les liens partagés fonctionnent.
 */
import type { Paginated } from '#shared/types/api'
import {
  RECIPE_CATEGORIES,
  isRecipeCategory,
  type RecipeCategory,
  type RecipeSummaryDto,
} from '#shared/types/recipe'
import { toRecipeCardModel } from '~/utils/recipe-card'

/** Nombre maximal de fiches demandées à l'API (toutes les recettes tiennent sur une seule page). */
const LIST_SIZE = 1000

/** Filtres de la liste, lus dans l'URL. */
interface Filters {
  q: string | undefined
  ingredient: string | undefined
  category: RecipeCategory | undefined
  tag: string | undefined
}

const route = useRoute()
const router = useRouter()

/** Première valeur texte non vide d'un paramètre d'URL. */
function firstText(value: unknown): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' && first.trim() !== '' ? first.trim() : undefined
}

/** Les filtres sont lus dans l'URL : le bouton « retour » et les liens partagés fonctionnent. */
const filters = computed<Filters>(() => {
  const category = firstText(route.query.category)
  return {
    q: firstText(route.query.q),
    ingredient: firstText(route.query.ingredient),
    category: isRecipeCategory(category) ? category : undefined,
    tag: firstText(route.query.tag),
  }
})

/** Construit les paramètres d'URL à partir des filtres actuels, modifiés par `patch`. */
function queryWith(patch: Partial<Filters>): Record<string, string> {
  const merged: Partial<Filters> = { ...filters.value, ...patch }
  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries(merged)) {
    if (value === undefined) continue
    query[key] = String(value)
  }
  return query
}

const { data, status, error } = await useFetch<Paginated<RecipeSummaryDto>>('/api/recipes', {
  query: computed(() => ({ ...filters.value, pageSize: LIST_SIZE })),
})

const cards = computed(() => (data.value?.items ?? []).map(toRecipeCardModel))
const total = computed(() => data.value?.total ?? 0)
const hasFilters = computed(() => Boolean(filters.value.q || filters.value.ingredient || filters.value.tag || filters.value.category))
const errorMessage = computed(() => {
  const body = error.value?.data
  return isApiError(body) ? body.message : error.value ? 'Impossible de charger les recettes.' : undefined
})

const searchText = ref(filters.value.q ?? '')
const ingredientText = ref(filters.value.ingredient ?? '')

/** Délai sans frappe avant de lancer la recherche, en millisecondes. */
const SEARCH_DELAY_MS = 350

/**
 * Écrit le nom et l'ingrédient saisis dans l'URL, 
 * Ne fait rien si l'URL est déjà à jour. Utilise `replace` : chaque recherche ne doit pas
 * ajouter une entrée à l'historique (sinon le bouton « retour » repasserait lettre par lettre).
 */
function applySearch(): void {
  const q = searchText.value.trim() || undefined
  const ingredient = ingredientText.value.trim() || undefined
  if (q === filters.value.q && ingredient === filters.value.ingredient) return
  router.replace({ path: '/', query: queryWith({ q, ingredient }) })
}

const applySearchLater = debounce(applySearch, SEARCH_DELAY_MS)
watch([searchText, ingredientText], applySearchLater)
onBeforeUnmount(applySearchLater.cancel)

/** Touche Entrée (ou « Rechercher » du clavier mobile) : lance la recherche sans attendre. */
function submitSearch(): void {
  applySearchLater.cancel()
  applySearch()
}

/** Quand l'URL change autrement qu'en tapant (retour, lien), les champs suivent. */
watch(filters, (next) => {
  if ((next.q ?? '') !== searchText.value.trim()) searchText.value = next.q ?? ''
  if ((next.ingredient ?? '') !== ingredientText.value.trim()) ingredientText.value = next.ingredient ?? ''
})

const { expire } = useAuth()
watch(
  () => error.value?.statusCode,
  async (code) => {
    if (code !== 401) return
    expire()
    await navigateTo('/login')
  },
  { immediate: true },
)

const summary = computed(() => {
  if (total.value === 0) return ''
  const word = total.value > 1 ? 'recettes' : 'recette'
  return hasFilters.value ? `${total.value} ${word} trouvée${total.value > 1 ? 's' : ''}` : `${total.value} ${word}`
})

useHead({ title: 'Mes recettes' })
</script>

<template>
  <section>
    <h1 class="visually-hidden">Mes recettes</h1>

    <form class="search" role="search" @submit.prevent="submitSearch">
      <FormField label="Nom de la recette" v-slot="{ id }">
        <input :id="id" v-model="searchText" type="search" autocomplete="off" enterkeyhint="search" />
      </FormField>
      <FormField label="Un ingrédient" v-slot="{ id }">
        <input :id="id" v-model="ingredientText" type="search" autocomplete="off" enterkeyhint="search" placeholder="par exemple : pommes" />
      </FormField>
    </form>

    <nav class="tabs" aria-label="Catégories">
      <NuxtLink
        class="tab"
        :to="{ path: '/', query: queryWith({ category: undefined }) }"
        :aria-current="filters.category === undefined ? 'page' : undefined"
      >
        Toutes
      </NuxtLink>
      <NuxtLink
        v-for="category in RECIPE_CATEGORIES"
        :key="category"
        class="tab"
        :data-category="category"
        :to="{ path: '/', query: queryWith({ category }) }"
        :aria-current="filters.category === category ? 'page' : undefined"
      >
        {{ formatCategory(category) }}
      </NuxtLink>
    </nav>

    <div class="sheet" :aria-busy="status === 'pending'">
      <NuxtLink
        v-if="filters.tag"
        class="filter-chip"
        :to="{ path: '/', query: queryWith({ tag: undefined }) }"
      >
        Mot-clé : {{ filters.tag }} — retirer
      </NuxtLink>

      <p v-if="errorMessage" class="form-summary" role="alert">{{ errorMessage }}</p>

      <template v-else-if="cards.length > 0">
        <p class="summary" aria-live="polite">{{ summary }}</p>
        <ul class="card-grid">
          <li v-for="card in cards" :key="card.id">
            <RecipeCard :recipe="card" />
          </li>
        </ul>
      </template>

      <div v-else-if="hasFilters" class="empty">
        <p class="empty-title">Aucune recette ne correspond.</p>
        <p>Essayez un autre mot, ou retirez un filtre.</p>
        <NuxtLink class="button" to="/">Voir toutes les recettes</NuxtLink>
      </div>

      <div v-else class="empty">
        <p class="empty-title">Le carnet est vide pour l’instant.</p>
        <p>Ajoutez une première recette pour la retrouver ici.</p>
        <NuxtLink class="button button-primary" to="/recipes/new">Ajouter une recette</NuxtLink>
      </div>
    </div>
  </section>
</template>
