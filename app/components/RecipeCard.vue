<script setup lang="ts">
/**
 * Fiche d'une recette dans la liste : titre, catégorie, durée totale et mots-clés.
 * Toute la fiche est un lien vers la recette.
 */
import type { RecipeCardModel } from '~/utils/recipe-card'

defineProps<{ recipe: RecipeCardModel }>()
</script>

<template>
  <NuxtLink
    :to="`/recipes/${encodeURIComponent(recipe.id)}`"
    class="fiche-card"
    :data-category="recipe.category"
  >
    <h2 class="fiche-card-title">{{ recipe.title }}</h2>
    <p class="fiche-card-category">{{ recipe.categoryLabel }}</p>
    <p v-if="recipe.totalTime" class="fiche-card-time">{{ recipe.totalTime }} en tout</p>
    <ul v-if="recipe.tags.length" class="tag-list" aria-label="Mots-clés">
      <li v-for="tag in recipe.tags" :key="tag" class="tag">{{ tag }}</li>
    </ul>
  </NuxtLink>
</template>
