<script setup lang="ts">
/**
 * Formulaire de recette, commun à la création et à la modification.
 * Il ne parle pas à l'API : il émet `submit` avec les données prêtes à envoyer.
 * Les erreurs de validation du serveur lui sont données par `errors`.
 */
import { INGREDIENT_UNITS, RECIPE_CATEGORIES } from '#shared/types/recipe'
import type { CreateRecipeInput } from '#shared/types/recipe'
import {
  emptyIngredientRow,
  emptyStepRow,
  formToRecipeInput,
  withoutBlankRows,
  type RecipeFormValues,
} from '~/utils/recipe-form'

const props = defineProps<{
  /** Valeurs de départ (formulaire vide ou recette à modifier). */
  initial: RecipeFormValues
  title: string
  submitLabel: string
  cancelTo: string
  busy: boolean
  /** Messages d'erreur de l'API, indexés par chemin de champ. */
  errors: Record<string, string>
  /** Message général affiché en haut. */
  formError?: string
}>()

const emit = defineEmits<{ submit: [input: CreateRecipeInput] }>()

const values = reactive<RecipeFormValues>(JSON.parse(JSON.stringify(props.initial)))
const summary = ref<HTMLElement>()

/**
 * Message d'erreur d'un champ, formulé pour être lu seul.
 *
 * @param path - Chemin du champ (`title`, `ingredients[0].name`…).
 * @returns Par exemple « Ce champ ne peut pas être vide », ou `undefined` s'il n'y a pas d'erreur.
 */
function errorOf(path: string): string | undefined {
  const message = props.errors[path]
  return message ? `Ce champ ${message}` : undefined
}

/**
 * Retire les lignes vides, puis émet les données à envoyer.
 *
 * @remarks Les lignes vides sont retirées du formulaire lui-même, pas seulement de
 * l'envoi : ainsi les erreurs de l'API (`ingredients[1].name`) désignent la bonne ligne.
 */
function submit(): void {
  Object.assign(values, withoutBlankRows(values))
  emit('submit', formToRecipeInput(values))
}

watch(
  () => props.formError,
  async (message) => {
    if (!message) return
    await nextTick()
    summary.value?.focus()
  },
)
</script>

<template>
  <form class="fiche fiche-form" novalidate @submit.prevent="submit">
    <h1 class="form-title">{{ title }}</h1>

    <div v-if="formError" ref="summary" class="form-summary" role="alert" tabindex="-1">
      {{ formError }}
    </div>

    <FormField label="Titre de la recette" :error="errorOf('title')" v-slot="{ id, describedBy, invalid }">
      <input
        :id="id"
        v-model="values.title"
        type="text"
        autocomplete="off"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <FormField label="Catégorie" :error="errorOf('category')" v-slot="{ id, describedBy, invalid }">
      <select
        :id="id"
        v-model="values.category"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      >
        <option v-for="category in RECIPE_CATEGORIES" :key="category" :value="category">
          {{ formatCategory(category) }}
        </option>
      </select>
    </FormField>

    <div class="form-row">
      <FormField label="Pour combien de personnes" :error="errorOf('servings')" v-slot="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="values.servings"
          type="number"
          min="1"
          step="1"
          inputmode="numeric"
          :aria-describedby="describedBy"
          :aria-invalid="invalid"
        />
      </FormField>
      <FormField label="Préparation (minutes)" :error="errorOf('prepTimeMin')" v-slot="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="values.prepTimeMin"
          type="number"
          min="0"
          step="1"
          inputmode="numeric"
          :aria-describedby="describedBy"
          :aria-invalid="invalid"
        />
      </FormField>
      <FormField label="Cuisson (minutes)" :error="errorOf('cookTimeMin')" v-slot="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="values.cookTimeMin"
          type="number"
          min="0"
          step="1"
          inputmode="numeric"
          :aria-describedby="describedBy"
          :aria-invalid="invalid"
        />
      </FormField>
    </div>

    <fieldset class="group">
      <legend>Ingrédients</legend>
      <p v-if="errorOf('ingredients')" class="field-error">{{ errorOf('ingredients') }}</p>

      <div v-for="(row, index) in values.ingredients" :key="index" class="line-item">
        <div class="ingredient-fields">
          <FormField label="Quantité" :error="errorOf(`ingredients[${index}].quantity`)" v-slot="{ id, describedBy, invalid }">
            <input
              :id="id"
              v-model="row.quantity"
              type="number"
              min="0"
              step="any"
              inputmode="decimal"
              :aria-describedby="describedBy"
              :aria-invalid="invalid"
            />
          </FormField>
          <FormField label="Unité" :error="errorOf(`ingredients[${index}].unit`)" v-slot="{ id, describedBy, invalid }">
            <select
              :id="id"
              v-model="row.unit"
              :aria-describedby="describedBy"
              :aria-invalid="invalid"
            >
              <option value="">Aucune</option>
              <option v-for="unit in INGREDIENT_UNITS" :key="unit" :value="unit">{{ unit }}</option>
            </select>
          </FormField>
          <div class="name-field">
            <FormField label="Ingrédient" :error="errorOf(`ingredients[${index}].name`)" v-slot="{ id, describedBy, invalid }">
              <input
                :id="id"
                v-model="row.name"
                type="text"
                autocomplete="off"
                :aria-describedby="describedBy"
                :aria-invalid="invalid"
              />
            </FormField>
          </div>
          <div class="span-all">
            <FormField label="Précision (facultatif)" :error="errorOf(`ingredients[${index}].note`)" v-slot="{ id, describedBy, invalid }">
              <input
                :id="id"
                v-model="row.note"
                type="text"
                autocomplete="off"
                :aria-describedby="describedBy"
                :aria-invalid="invalid"
              />
            </FormField>
          </div>
        </div>
        <div class="line-item-actions">
          <button
            type="button"
            class="button button-quiet"
            :aria-label="`Retirer l’ingrédient ${index + 1}`"
            @click="values.ingredients.splice(index, 1)"
          >
            Retirer
          </button>
        </div>
      </div>

      <div>
        <button type="button" class="button" @click="values.ingredients.push(emptyIngredientRow())">
          Ajouter un ingrédient
        </button>
      </div>
    </fieldset>

    <fieldset class="group">
      <legend>Préparation</legend>
      <p v-if="errorOf('steps')" class="field-error">{{ errorOf('steps') }}</p>

      <div v-for="(row, index) in values.steps" :key="index" class="line-item">
        <FormField
          :label="`Étape ${index + 1}`"
          :error="errorOf(`steps[${index}].description`)"
          v-slot="{ id, describedBy, invalid }"
        >
          <textarea
            :id="id"
            v-model="row.description"
            rows="3"
            :aria-describedby="describedBy"
            :aria-invalid="invalid"
          />
        </FormField>
        <div class="line-item-actions">
          <button
            type="button"
            class="button button-quiet"
            :aria-label="`Retirer l’étape ${index + 1}`"
            @click="values.steps.splice(index, 1)"
          >
            Retirer
          </button>
        </div>
      </div>

      <div>
        <button type="button" class="button" @click="values.steps.push(emptyStepRow())">
          Ajouter une étape
        </button>
      </div>
    </fieldset>

    <FormField
      label="Mots-clés (facultatif)"
      hint="Séparés par des virgules, par exemple : rapide, hiver"
      :error="errorOf('tags')"
      v-slot="{ id, describedBy, invalid }"
    >
      <input
        :id="id"
        v-model="values.tagsText"
        type="text"
        autocomplete="off"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <FormField label="D’où vient cette recette (facultatif)" :error="errorOf('source')" v-slot="{ id, describedBy, invalid }">
      <input
        :id="id"
        v-model="values.source"
        type="text"
        autocomplete="off"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <FormField label="Remarques (facultatif)" :error="errorOf('notes')" v-slot="{ id, describedBy, invalid }">
      <textarea
        :id="id"
        v-model="values.notes"
        rows="3"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
      />
    </FormField>

    <div class="form-actions">
      <button type="submit" class="button button-primary" :disabled="busy">
        {{ busy ? 'Enregistrement…' : submitLabel }}
      </button>
      <NuxtLink :to="cancelTo" class="button button-quiet">Annuler</NuxtLink>
    </div>
  </form>
</template>
