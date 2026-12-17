<script setup lang="ts">
/**
 * Un champ de formulaire : étiquette, aide, message d'erreur.
 * Le champ lui-même est fourni dans le slot, qui reçoit `id`, `describedBy` et `invalid`
 * à brancher sur l'`<input>` pour l'accessibilité.
 */
defineProps<{ label: string; error?: string; hint?: string }>()

const id = useId()
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label :for="id">{{ label }}</label>
    <slot :id="id" :described-by="error ? `${id}-error` : undefined" :invalid="Boolean(error)" />
    <p v-if="hint" class="hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</p>
  </div>
</template>
