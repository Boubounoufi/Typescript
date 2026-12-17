import type { SessionEntity, UserEntity } from '../entities/user.entity'
import type { Repository } from './repository'

/** Données nécessaires pour créer un compte : tout sauf l'identifiant et la date, gérés par le dépôt. */
export type NewUser = Omit<UserEntity, 'id' | 'createdAt'>

/**
 * Dépôt des comptes : seulement ce dont l'application a besoin.
 * `Pick` reprend deux opérations du dépôt générique, `findByEmail` s'y ajoute (intersection).
 */
export type UserRepository = Pick<Repository<UserEntity, NewUser>, 'findById' | 'create'> & {
  /** Cherche un compte par e-mail (déjà mis en minuscules). */
  findByEmail(email: string): Promise<UserEntity | null>
  /** Nombre de comptes existants. */
  count(): Promise<number>
}

/** Dépôt des sessions de connexion. */
export interface SessionRepository {
  save(session: SessionEntity): Promise<void>
  findByTokenHash(tokenHash: string): Promise<SessionEntity | null>
  delete(tokenHash: string): Promise<void>
  /** Supprime les sessions expirées avant `now`. */
  deleteExpired(now: Date): Promise<void>
}
