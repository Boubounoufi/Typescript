<script setup lang="ts">
/**
 * Formulaire de connexion ou d'inscription, selon `mode`.
 * Après un succès, ouvre la page demandée avant la connexion (paramètre `redirect`), ou la liste.
 */
const props = defineProps<{ mode: 'login' | 'register' }>()

const route = useRoute()
const { login, register } = useAuth()
const { errors, formError, reset, capture } = useFormErrors()

const isRegister = computed(() => props.mode === 'register')
const values = reactive({ name: '', email: '', password: '' })
const busy = ref(false)

/**
 * Message d'un champ, formulé pour être lu seul : « Ce champ doit faire au moins 8 caractères ».
 *
 * @param field - Nom du champ.
 */
function errorOf(field: 'name' | 'email' | 'password'): string | undefined {
  const message = errors.value[field]
  return message ? `Ce champ ${message}` : undefined
}

/** Envoie le formulaire ; en cas d'erreur, les messages s'affichent sous les champs. */
async function submit(): Promise<void> {
  busy.value = true
  reset()
  try {
    if (isRegister.value) await register({ ...values })
    else await login({ email: values.email, password: values.password })
    await navigateTo(safeRedirect(route.query.redirect))
  } catch (error) {
    capture(error)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="fiche auth-card" novalidate @submit.prevent="submit">
    <h1 class="form-title">{{ isRegister ? 'Créer un compte' : 'Se connecter' }}</h1>
    <p class="hint">
      {{ isRegister ? 'Chaque compte a son propre carnet de recettes.' : 'Retrouvez votre carnet de recettes.' }}
    </p>

    <div v-if="formError" class="form-summary" role="alert">{{ formError }}</div>

    <FormField v-if="isRegister" label="Votre prénom" :error="errorOf('name')" v-slot="{ id, describedBy, invalid }">
      <input
        :id="id"
        v-model="values.name"
        type="text"
        autocomplete="given-name"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <FormField label="Adresse e-mail" :error="errorOf('email')" v-slot="{ id, describedBy, invalid }">
      <input
        :id="id"
        v-model="values.email"
        type="email"
        autocomplete="email"
        inputmode="email"
        autocapitalize="none"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <FormField
      label="Mot de passe"
      :hint="isRegister ? 'Au moins 8 caractères.' : undefined"
      :error="errorOf('password')"
      v-slot="{ id, describedBy, invalid }"
    >
      <input
        :id="id"
        v-model="values.password"
        type="password"
        :autocomplete="isRegister ? 'new-password' : 'current-password'"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <div class="form-actions">
      <button type="submit" class="button button-primary" :disabled="busy">
        {{ busy ? 'Un instant…' : isRegister ? 'Créer mon compte' : 'Se connecter' }}
      </button>
    </div>

    <p class="auth-switch">
      <template v-if="isRegister">
        Vous avez déjà un compte ?
        <NuxtLink to="/login">Se connecter</NuxtLink>
      </template>
      <template v-else>
        Pas encore de compte ?
        <NuxtLink to="/register">Créer un compte</NuxtLink>
      </template>
    </p>
  </form>
</template>
