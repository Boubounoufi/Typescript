/**
 * Adresse vers laquelle renvoyer après une connexion.
 *
 * @param value - Valeur du paramètre `redirect` de l'URL (non fiable).
 * @returns Un chemin du site (`/recipes/new`), ou `/` si la valeur n'est pas un chemin interne.
 * @remarks Refuse `//autre-site.com` et `https://…` : sinon un lien piégé pourrait
 * envoyer l'utilisateur sur un autre site juste après sa connexion.
 */
export function safeRedirect(value: unknown): string {
  const target = Array.isArray(value) ? value[0] : value
  if (typeof target !== 'string') return '/'
  return target.startsWith('/') && !target.startsWith('//') && !target.includes('\\') ? target : '/'
}
