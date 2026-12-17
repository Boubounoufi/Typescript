<script setup lang="ts">
/**
 * Structure commune à toutes les pages : lien d'accès rapide, en-tête, puis la page courante.
 * L'en-tête propose « Nouvelle recette » et la déconnexion quand un compte est connecté.
 */
useHead({
  titleTemplate: (title) => (title ? `${title} – Carnetis` : 'Carnetis'),
})

const { user, logout } = useAuth()
</script>

<template>
  <div class="notebook">
    <NuxtRouteAnnouncer />
    <a class="skip-link" href="#contenu">Aller au contenu</a>
    <header class="masthead">
      <NuxtLink to="/" class="wordmark">Carnetis</NuxtLink>
      <nav v-if="user" class="account" aria-label="Mon compte">
        <span class="account-name">{{ user.name }}</span>
        <NuxtLink to="/recipes/new" class="button button-primary">Nouvelle recette</NuxtLink>
        <button type="button" class="button button-quiet" @click="logout">Se déconnecter</button>
      </nav>
    </header>
    <main id="contenu" class="content">
      <NuxtPage />
    </main>
  </div>
</template>
