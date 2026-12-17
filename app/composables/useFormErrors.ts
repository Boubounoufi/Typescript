/**
 * Garde les erreurs d'un formulaire envoyé à l'API : un message par champ,
 * plus un message général.
 *
 * @returns Les erreurs réactives et les fonctions `reset` et `capture`.
 */
export function useFormErrors() {
  /** Message par champ, indexé par chemin (`title`, `ingredients[0].name`…). */
  const errors = ref<Record<string, string>>({})
  /** Message général affiché en haut du formulaire. */
  const formError = ref<string>()

  /** Efface toutes les erreurs (avant un nouvel envoi). */
  function reset(): void {
    errors.value = {}
    formError.value = undefined
  }

  /**
   * Enregistre une erreur levée pendant l'envoi.
   *
   * @param error - Erreur attrapée ; une `ApiRequestError` donne des messages par champ.
   */
  function capture(error: unknown): void {
    if (error instanceof ApiRequestError) {
      errors.value = error.apiError.fields ?? {}
      formError.value =
        error.apiError.code === 'VALIDATION_ERROR'
          ? 'Le formulaire contient des erreurs. Corrigez les champs signalés en rouge.'
          : error.apiError.message
      return
    }
    formError.value = 'Le serveur ne répond pas. Réessayez dans un instant.'
  }

  return { errors, formError, reset, capture }
}
