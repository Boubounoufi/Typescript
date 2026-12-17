import type { LoginInput, RegisterInput, SessionDto, UserDto } from '#shared/types/auth'

/**
 * Compte connecté, partagé par toute l'application.
 *
 * @returns Le compte (`undefined` tant qu'on ne sait pas, `null` si personne n'est connecté),
 * et les actions `refresh`, `login`, `register`, `logout` et `expire`.
 */
export function useAuth() {
  /** `undefined` : pas encore demandé au serveur ; `null` : personne n'est connecté. */
  const user = useState<UserDto | null | undefined>('auth-user', () => undefined)

  /** Demande au serveur qui est connecté (le cookie est transmis, y compris pendant le rendu serveur). */
  async function refresh(): Promise<void> {
    const requestFetch = useRequestFetch()
    try {
      const session = await requestFetch<SessionDto>('/api/auth/me')
      user.value = session.user
    } catch {
      user.value = null
    }
  }

  /**
   * Connecte un compte existant.
   *
   * @param input - E-mail et mot de passe.
   * @throws {ApiRequestError} Si les identifiants sont refusés.
   */
  async function login(input: LoginInput): Promise<void> {
    user.value = await apiRequest(() =>
      $fetch<UserDto>('/api/auth/login', { method: 'POST', body: input }),
    )
    clearNuxtData()
  }

  /**
   * Crée un compte et le connecte.
   *
   * @param input - E-mail, mot de passe et nom.
   * @throws {ApiRequestError} Si les données sont refusées (e-mail déjà utilisé…).
   */
  async function register(input: RegisterInput): Promise<void> {
    user.value = await apiRequest(() =>
      $fetch<UserDto>('/api/auth/register', { method: 'POST', body: input }),
    )
    clearNuxtData()
  }

  /** Déconnecte, efface les données en mémoire (celles du compte précédent), puis ouvre la page de connexion. */
  async function logout(): Promise<void> {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    clearNuxtData()
    await navigateTo('/login')
  }

  /** Oublie le compte : la session a expiré côté serveur. */
  function expire(): void {
    user.value = null
  }

  return { user, refresh, login, register, logout, expire }
}
