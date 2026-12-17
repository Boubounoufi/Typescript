import type { RecipeId } from '#shared/types/recipe'

/**
 * Erreur levée quand une recette demandée n'existe pas.
 *
 * Elle ne sait rien de HTTP : c'est la couche de présentation qui la traduit
 * en réponse 404.
 */
export class RecipeNotFoundError extends Error {
  /**
   * @param recipeId - Identifiant de la recette introuvable.
   */
  constructor(readonly recipeId: RecipeId) {
    super(`Recette ${recipeId} introuvable`)
    this.name = 'RecipeNotFoundError'
  }
}

/** Erreur levée quand une action demande d'être connecté et que personne ne l'est. */
export class UnauthorizedError extends Error {
  constructor() {
    super('Connexion requise')
    this.name = 'UnauthorizedError'
  }
}

/**
 * Erreur levée quand l'e-mail ou le mot de passe est faux.
 * Un seul message pour les deux cas : on ne révèle pas si un e-mail a un compte.
 */
export class InvalidCredentialsError extends Error {
  constructor() {
    super('E-mail ou mot de passe incorrect')
    this.name = 'InvalidCredentialsError'
  }
}

/** Erreur levée quand on crée un compte avec un e-mail déjà utilisé. */
export class EmailAlreadyUsedError extends Error {
  constructor() {
    super('Cette adresse e-mail a déjà un compte')
    this.name = 'EmailAlreadyUsedError'
  }
}
