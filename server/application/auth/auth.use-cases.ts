import type { LoginInput, RegisterInput } from '#shared/types/auth'
import type { UserEntity } from '../../entities/user.entity'
import type { RecipeRepository } from '../../repositories/recipe.repository'
import type { SessionRepository, UserRepository } from '../../repositories/user.repository'
import { EmailAlreadyUsedError, InvalidCredentialsError } from '../errors'
import type { UseCase } from '../use-case'
import type { PasswordHasher, SessionTokens } from './ports'

/** Durée de vie d'une session : 7 jours. */
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000

/** Résultat d'une connexion ou d'une inscription : le compte, et le jeton à placer dans le cookie. */
export interface AuthResult {
  user: UserEntity
  token: string
  expiresAt: Date
}

/** Ce que les cas d'usage de connexion partagent : dépôts et services. */
export interface AuthDependencies {
  users: UserRepository
  sessions: SessionRepository
  hasher: PasswordHasher
  tokens: SessionTokens
}

/**
 * Ouvre une session pour un compte.
 *
 * @param dependencies - Dépôts et services.
 * @param user - Compte à connecter.
 * @returns Le compte, le jeton et la date d'expiration.
 */
async function openSession(
  { sessions, tokens }: AuthDependencies,
  user: UserEntity,
): Promise<AuthResult> {
  const now = new Date()
  const { token, tokenHash } = tokens.generate()
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS)

  await sessions.deleteExpired(now)
  await sessions.save({ tokenHash, userId: user.id, expiresAt })
  return { user, token, expiresAt }
}

/**
 * Création d'un compte, puis connexion.
 *
 * @remarks Le tout premier compte reçoit les recettes qui existaient avant l'arrivée des comptes.
 */
export class RegisterUseCase implements UseCase<RegisterInput, AuthResult> {
  constructor(
    private readonly dependencies: AuthDependencies,
    private readonly recipes: Pick<RecipeRepository, 'adoptOrphans'>,
  ) {}

  async execute(input: RegisterInput): Promise<AuthResult> {
    const { users, hasher } = this.dependencies

    if ((await users.findByEmail(input.email)) !== null) throw new EmailAlreadyUsedError()

    const isFirstAccount = (await users.count()) === 0
    const user = await users.create({
      email: input.email,
      name: input.name,
      passwordHash: await hasher.hash(input.password),
    })
    if (isFirstAccount) await this.recipes.adoptOrphans(user.id)

    return openSession(this.dependencies, user)
  }
}

/** Connexion avec un e-mail et un mot de passe. */
export class LoginUseCase implements UseCase<LoginInput, AuthResult> {
  private fakeHash: Promise<string> | undefined

  constructor(private readonly dependencies: AuthDependencies) {}

  /**
   * @throws {InvalidCredentialsError} Si l'e-mail est inconnu ou le mot de passe faux.
   * @remarks Quand l'e-mail est inconnu, on vérifie quand même un faux mot de passe :
   * la réponse prend le même temps, et ne révèle pas si le compte existe.
   */
  async execute(input: LoginInput): Promise<AuthResult> {
    const { users, hasher } = this.dependencies
    const user = await users.findByEmail(input.email)

    if (user === null) {
      this.fakeHash ??= hasher.hash('mot de passe sans compte')
      await hasher.verify(input.password, await this.fakeHash)
      throw new InvalidCredentialsError()
    }
    if (!(await hasher.verify(input.password, user.passwordHash))) {
      throw new InvalidCredentialsError()
    }
    return openSession(this.dependencies, user)
  }
}

/** Retrouve le compte connecté à partir du jeton du cookie. */
export class AuthenticateUseCase implements UseCase<string, UserEntity | null> {
  constructor(private readonly dependencies: AuthDependencies) {}

  /**
   * @param token - Jeton lu dans le cookie.
   * @returns Le compte, ou `null` si le jeton est inconnu ou la session expirée.
   */
  async execute(token: string): Promise<UserEntity | null> {
    const { users, sessions, tokens } = this.dependencies
    const tokenHash = tokens.hash(token)

    const session = await sessions.findByTokenHash(tokenHash)
    if (session === null) return null
    if (session.expiresAt.getTime() <= Date.now()) {
      await sessions.delete(tokenHash)
      return null
    }
    return users.findById(session.userId)
  }
}

/** Déconnexion : supprime la session du jeton donné. */
export class LogoutUseCase implements UseCase<string, void> {
  constructor(private readonly dependencies: AuthDependencies) {}

  async execute(token: string): Promise<void> {
    const { sessions, tokens } = this.dependencies
    await sessions.delete(tokens.hash(token))
  }
}

/** Les cas d'usage d'authentification, tels que les routes les utilisent. */
export interface AuthUseCases {
  register: UseCase<RegisterInput, AuthResult>
  login: UseCase<LoginInput, AuthResult>
  authenticate: UseCase<string, UserEntity | null>
  logout: UseCase<string, void>
}

/**
 * Assemble les cas d'usage d'authentification.
 *
 * @param dependencies - Dépôts et services.
 * @param recipes - Dépôt de recettes (pour attribuer les recettes d'avant les comptes).
 * @returns Les quatre cas d'usage.
 */
export function createAuthUseCases(
  dependencies: AuthDependencies,
  recipes: Pick<RecipeRepository, 'adoptOrphans'>,
): AuthUseCases {
  return {
    register: new RegisterUseCase(dependencies, recipes),
    login: new LoginUseCase(dependencies),
    authenticate: new AuthenticateUseCase(dependencies),
    logout: new LogoutUseCase(dependencies),
  }
}
