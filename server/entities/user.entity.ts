import type { UserId } from '#shared/types/auth'

/** Compte tel qu'il est stocké en base. */
export interface UserEntity {
  id: UserId
  email: string
  name: string
  /** Mot de passe haché (`sel:hash`). Ne quitte jamais le serveur. */
  passwordHash: string
  createdAt: Date
}

/** Session de connexion. On ne garde que l'empreinte du jeton : le jeton lui-même n'est que dans le cookie. */
export interface SessionEntity {
  /** Empreinte SHA-256 du jeton du cookie. */
  tokenHash: string
  userId: UserId
  expiresAt: Date
}
