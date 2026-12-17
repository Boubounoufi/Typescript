import 'reflect-metadata'
import { Transform, type TransformFnParams } from 'class-transformer'
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator'
import {
  PASSWORD_MIN_LENGTH,
  type LoginInput,
  type RegisterInput,
} from '#shared/types/auth'
import type { ValidationResult } from '#shared/types/validation'
import { compose, TextRule, trimString, validateInput } from './common'

/** Longueur maximale d'un mot de passe (au-delà, le hachage coûte inutilement cher). */
const MAX_PASSWORD_LENGTH = 128

/** Longueur maximale d'une adresse e-mail. */
const MAX_EMAIL_LENGTH = 254

/** Met un texte en minuscules ; laisse les autres valeurs intactes. */
function lowerCase({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.toLowerCase() : value
}

/** Adresse e-mail valide, sans espaces ni majuscules (« Ana@Mail.fr » et « ana@mail.fr » sont le même compte). */
const EmailRule = (): PropertyDecorator =>
  compose(
    Transform(trimString),
    Transform(lowerCase),
    IsString({ message: 'doit être du texte' }),
    IsEmail({}, { message: 'doit être une adresse e-mail valide' }),
    MaxLength(MAX_EMAIL_LENGTH, { message: `ne peut pas dépasser ${MAX_EMAIL_LENGTH} caractères` }),
  )

/** Mot de passe à la création d'un compte. Les espaces sont conservés tels quels. */
const NewPasswordRule = (): PropertyDecorator =>
  compose(
    IsString({ message: 'doit être du texte' }),
    MinLength(PASSWORD_MIN_LENGTH, { message: `doit faire au moins ${PASSWORD_MIN_LENGTH} caractères` }),
    MaxLength(MAX_PASSWORD_LENGTH, { message: `ne peut pas dépasser ${MAX_PASSWORD_LENGTH} caractères` }),
  )

/** Mot de passe à la connexion : seulement présent, sans règle de longueur (les anciens comptes restent valides). */
const PasswordRule = (): PropertyDecorator =>
  compose(
    IsString({ message: 'doit être du texte' }),
    IsNotEmpty({ message: 'ne peut pas être vide' }),
    MaxLength(MAX_PASSWORD_LENGTH, { message: `ne peut pas dépasser ${MAX_PASSWORD_LENGTH} caractères` }),
  )

/** Corps attendu pour créer un compte. */
export class RegisterRequest implements RegisterInput {
  @EmailRule()
  email!: string

  @NewPasswordRule()
  password!: string

  @TextRule(50)
  name!: string
}

/** Corps attendu pour se connecter. */
export class LoginRequest implements LoginInput {
  @EmailRule()
  email!: string

  @PasswordRule()
  password!: string
}

/**
 * Valide le corps d'une inscription.
 *
 * @param raw - Corps de la requête, non vérifié.
 * @returns Les données (e-mail nettoyé et en minuscules), ou les erreurs par champ.
 */
export function validateRegister(raw: unknown): Promise<ValidationResult<RegisterInput>> {
  return validateInput(RegisterRequest, raw)
}

/**
 * Valide le corps d'une connexion.
 *
 * @param raw - Corps de la requête, non vérifié.
 * @returns Les données (e-mail nettoyé et en minuscules), ou les erreurs par champ.
 */
export function validateLogin(raw: unknown): Promise<ValidationResult<LoginInput>> {
  return validateInput(LoginRequest, raw)
}
