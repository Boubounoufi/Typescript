/** Pages accessibles sans être connecté. */
const PUBLIC_PATHS: readonly string[] = ['/login', '/register']

/**
 * Garde de routes, exécutée avant chaque navigation :
 * - personne de connecté sur une page privée : renvoi vers `/login` (en gardant la page voulue) ;
 * - quelqu'un de connecté sur `/login` ou `/register` : renvoi vers la liste.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const { user, refresh } = useAuth()
  if (user.value === undefined) await refresh()

  const isPublic = PUBLIC_PATHS.includes(to.path)
  if (!user.value && !isPublic) {
    return navigateTo({
      path: '/login',
      query: to.fullPath === '/' ? undefined : { redirect: to.fullPath },
    })
  }
  if (user.value && isPublic) return navigateTo('/')
})
