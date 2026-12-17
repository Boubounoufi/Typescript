/** Identifiant d'un compte (UUID généré par le serveur). */
export type UserId = string

/** Longueur minimale d'un mot de passe. */
export const PASSWORD_MIN_LENGTH = 8

/** Compte tel que l'API le renvoie. Le mot de passe n'en fait jamais partie. */
export interface UserDto {
  id: UserId
  email: string
  /** Prénom ou pseudo affiché dans l'en-tête. */
  name: string
}

/** Corps d'une inscription. */
export interface RegisterInput {
  email: string
  password: string
  name: string
}

/** Corps d'une connexion : une inscription sans le nom. */
export type LoginInput = Pick<RegisterInput, 'email' | 'password'>

/** Réponse de `GET /api/auth/me` : le compte connecté, ou `null` si personne ne l'est. */
export interface SessionDto {
  user: UserDto | null
}
