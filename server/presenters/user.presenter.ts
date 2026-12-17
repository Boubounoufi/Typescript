import { plainToInstance } from 'class-transformer'
import { UserPresenter } from '#shared/presenters/user.presenter'
import type { UserEntity } from '../entities/user.entity'

/**
 * Présente un compte.
 *
 * @param entity - Compte lu en base.
 * @returns Le DTO à renvoyer au client : `id`, `email` et `name` seulement.
 * Le hash du mot de passe ne sort jamais, il n'est pas exposé par `UserPresenter`.
 */
export function presentUser(entity: UserEntity): UserPresenter {
  return plainToInstance(UserPresenter, entity, { excludeExtraneousValues: true })
}
