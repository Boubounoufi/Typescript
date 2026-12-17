<script setup lang="ts">
/**
 * Page d'erreur affichée par Nuxt (page introuvable, erreur du serveur).
 */
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { expire } = useAuth()
const isUnauthorized = computed(() => props.error.statusCode === 401)

const title = computed(() => {
  if (isUnauthorized.value) return 'Connexion requise'
  return props.error.statusCode === 404 ? 'Cette page est introuvable' : 'Un problème est survenu'
})
const detail = computed(() => {
  if (isUnauthorized.value) return 'Votre session a expiré. Connectez-vous pour retrouver vos recettes.'
  return props.error.statusCode === 404
    ? props.error.statusMessage || 'La page demandée n’existe pas ou a été supprimée.'
    : 'Le serveur n’a pas pu répondre. Réessayez dans un instant.'
})

useHead({ title })

/** Efface l'erreur, puis ouvre la liste des recettes (ou la connexion si la session a expiré). */
function backToRecipes(): void {
  if (isUnauthorized.value) expire()
  clearError({ redirect: isUnauthorized.value ? '/login' : '/' })
}
</script>

<template>
  <div class="notebook">
    <header class="masthead">
      <span class="wordmark">Carnetis</span>
    </header>
    <main class="content">
      <div class="empty">
        <h1 class="empty-title">{{ title }}</h1>
        <p>{{ detail }}</p>
        <button type="button" class="button button-primary" @click="backToRecipes">
          {{ isUnauthorized ? 'Se connecter' : 'Retour aux recettes' }}
        </button>
      </div>
    </main>
  </div>
</template>
