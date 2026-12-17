import type { UserId } from '#shared/types/auth'

/**
 * Contrat d'un cas d'usage : une action que l'utilisateur peut effectuer.
 *
 * @typeParam TInput - Données nécessaires à l'action.
 * @typeParam TOutput - Résultat de l'action.
 */
export interface UseCase<TInput, TOutput> {
  /**
   * Exécute l'action.
   *
   * @param input - Données de l'action.
   * @returns Le résultat de l'action.
   */
  execute(input: TInput): Promise<TOutput>
}

/**
 * Données d'un cas d'usage, accompagnées du compte qui l'exécute.
 *
 * @typeParam T - Données de l'action.
 */
export type Owned<T> = T & { readonly ownerId: UserId }
