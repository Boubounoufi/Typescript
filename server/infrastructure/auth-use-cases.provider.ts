import { createAuthUseCases, type AuthUseCases } from '../application/auth/auth.use-cases'
import { getDatabase } from './database.provider'
import { getRecipeRepository } from './recipe-repository.provider'
import { ScryptPasswordHasher } from './security/scrypt-password-hasher'
import { Sha256SessionTokens } from './security/sha256-session-tokens'
import { SqliteSessionRepository, SqliteUserRepository } from './sqlite/sqlite-user.repository'

let useCases: AuthUseCases | undefined

/**
 * Fournit les cas d'usage d'authentification, branchés sur SQLite (créés au premier appel).
 *
 * @returns Les cas d'usage partagés par toutes les routes.
 */
export function getAuthUseCases(): AuthUseCases {
  if (useCases === undefined) {
    const database = getDatabase()
    useCases = createAuthUseCases(
      {
        users: new SqliteUserRepository(database),
        sessions: new SqliteSessionRepository(database),
        hasher: new ScryptPasswordHasher(),
        tokens: new Sha256SessionTokens(),
      },
      getRecipeRepository(),
    )
  }
  return useCases
}
