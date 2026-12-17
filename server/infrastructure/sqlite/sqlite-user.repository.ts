import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import type { UserId } from '#shared/types/auth'
import type { SessionEntity, UserEntity } from '../../entities/user.entity'
import type {
  NewUser,
  SessionRepository,
  UserRepository,
} from '../../repositories/user.repository'

/** Ligne de la table `users` (colonnes en snake_case). */
interface UserRow {
  id: UserId
  email: string
  name: string
  password_hash: string
  created_at: string
}

/** Ligne de la table `sessions`. */
interface SessionRow {
  token_hash: string
  user_id: UserId
  expires_at: string
}

/** Convertit une ligne SQL en entité. */
function toUserEntity(row: UserRow): UserEntity {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.password_hash,
    createdAt: new Date(row.created_at),
  }
}

/** Implémentation SQLite de `UserRepository`. */
export class SqliteUserRepository implements UserRepository {
  constructor(private readonly database: DatabaseSync) {}

  async findById(id: UserId): Promise<UserEntity | null> {
    const row = this.database.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRow | undefined
    return row === undefined ? null : toUserEntity(row)
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = this.database.prepare('SELECT * FROM users WHERE email = ?').get(email) as unknown as UserRow | undefined
    return row === undefined ? null : toUserEntity(row)
  }

  async create(data: NewUser): Promise<UserEntity> {
    const id = randomUUID()
    const createdAt = new Date()
    this.database
      .prepare('INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, data.email, data.name, data.passwordHash, createdAt.toISOString())
    return { id, ...data, createdAt }
  }

  async count(): Promise<number> {
    const row = this.database.prepare('SELECT COUNT(*) AS total FROM users').get() as unknown as { total: number }
    return row.total
  }
}

/** Implémentation SQLite de `SessionRepository`. */
export class SqliteSessionRepository implements SessionRepository {
  constructor(private readonly database: DatabaseSync) {}

  async save(session: SessionEntity): Promise<void> {
    this.database
      .prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .run(session.tokenHash, session.userId, session.expiresAt.toISOString())
  }

  async findByTokenHash(tokenHash: string): Promise<SessionEntity | null> {
    const row = this.database
      .prepare('SELECT * FROM sessions WHERE token_hash = ?')
      .get(tokenHash) as unknown as SessionRow | undefined
    if (row === undefined) return null
    return { tokenHash: row.token_hash, userId: row.user_id, expiresAt: new Date(row.expires_at) }
  }

  async delete(tokenHash: string): Promise<void> {
    this.database.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
  }

  async deleteExpired(now: Date): Promise<void> {
    this.database.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now.toISOString())
  }
}
