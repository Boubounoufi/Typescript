/** Fonction « retardée » : voir `debounce`. */
export interface Debounced<TArgs extends unknown[]> {
  (...args: TArgs): void
  /** Annule l'appel en attente, s'il y en a un. */
  cancel(): void
}

/**
 * Retarde l'appel d'une fonction jusqu'à ce qu'on arrête de la solliciter.
 * Utile pour une recherche pendant la frappe : on cherche une fois la frappe terminée,
 * pas à chaque lettre.
 *
 * @typeParam TArgs - Paramètres de la fonction.
 * @param fn - Fonction à appeler.
 * @param delayMs - Délai sans nouvel appel, en millisecondes.
 * @returns La fonction retardée, avec une méthode `cancel`.
 * @example
 * ```ts
 * const search = debounce((text: string) => load(text), 300)
 * search('p'); search('po'); search('pom') // un seul appel : load('pom')
 * ```
 */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delayMs: number,
): Debounced<TArgs> {
  let timer: ReturnType<typeof setTimeout> | undefined

  const debounced = (...args: TArgs): void => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delayMs)
  }
  debounced.cancel = (): void => {
    clearTimeout(timer)
    timer = undefined
  }
  return debounced
}
