import 'reflect-metadata'
import { Expose } from 'class-transformer'
import type { UserDto, UserId } from '../types/auth'

/**
 * Compte tel que renvoyé par l'API.
 * Utilisé avec `plainToInstance(UserPresenter, entity, { excludeExtraneousValues: true })` :
 * le hash du mot de passe n'est pas marqué `@Expose()`, il ne peut donc jamais sortir.
 */
export class UserPresenter implements UserDto {
  @Expose()
  id!: UserId

  @Expose()
  email!: string

  @Expose()
  name!: string
}
