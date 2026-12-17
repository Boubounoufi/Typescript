import 'reflect-metadata'
import {
  plainToInstance,
  Transform,
  type ClassConstructor,
  type TransformFnParams,
} from 'class-transformer'
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  validate,
  type ValidationError,
} from 'class-validator'
import type { ApiError } from '#shared/types/api'
import type { ValidationResult } from '#shared/types/validation'

/** Supprime les espaces autour d'un texte ; laisse les autres valeurs intactes. */
export function trimString({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.trim() : value
}

/**
 * Regroupe plusieurs décorateurs de propriété en un seul.
 * Permet de nommer une règle (« un texte non vide ») et de la réutiliser.
 *
 * @param decorators - Décorateurs à appliquer, dans l'ordre.
 * @returns Un décorateur de propriété unique.
 */
export function compose(...decorators: PropertyDecorator[]): PropertyDecorator {
  return (target, propertyKey) => {
    for (const decorator of decorators) decorator(target, propertyKey)
  }
}

/**
 * Texte non vide, sans espaces superflus.
 *
 * @param maxLength - Longueur maximale autorisée.
 */
export const TextRule = (maxLength: number): PropertyDecorator =>
  compose(
    Transform(trimString),
    IsString({ message: 'doit être du texte' }),
    IsNotEmpty({ message: 'ne peut pas être vide' }),
    MaxLength(maxLength, { message: `ne peut pas dépasser ${maxLength} caractères` }),
  )

/** Type guard : `true` pour un objet « simple » (ni `null`, ni tableau). */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Aplatit les erreurs de class-validator (imbriquées) en un dictionnaire
 * `chemin -> message`, par exemple `ingredients[0].name -> "ne peut pas être vide"`.
 * Même forme que `ApiError.fields`.
 *
 * @param violations - Erreurs renvoyées par `validate()`.
 * @param parentPath - Chemin du parent, pour les erreurs imbriquées.
 * @returns Un message par champ en erreur.
 * @remarks Si une valeur n'est pas une liste (`isArray` en échec), ses éléments ne sont pas examinés.
 */
function flattenViolations(
  violations: ValidationError[],
  parentPath = '',
): Record<string, string> {
  const errors: Record<string, string> = {}

  for (const violation of violations) {
    const path = !parentPath
      ? violation.property
      : /^\d+$/.test(violation.property)
        ? `${parentPath}[${violation.property}]`
        : `${parentPath}.${violation.property}`

    const message = Object.values(violation.constraints ?? {})[0]
    if (message !== undefined) errors[path] = message

    const isNotAList = violation.constraints?.isArray !== undefined
    if (violation.children?.length && !isNotAList) {
      Object.assign(errors, flattenViolations(violation.children, path))
    }
  }

  return errors
}

/**
 * Transforme des données brutes en instance de la classe Input, puis la valide.
 * `plainToInstance` crée l'instance (conversions, nettoyage) sans la valider :
 * c'est `validate()` qui contrôle les règles.
 *
 * @typeParam T - Classe Input visée.
 * @param inputClass - Classe portant les décorateurs de validation.
 * @param raw - Données reçues, de type inconnu (corps JSON ou query string).
 * @returns Les données typées en cas de succès, sinon les erreurs par champ.
 * @remarks Les propriétés non déclarées dans la classe sont supprimées (`whitelist`).
 */
export async function validateInput<T extends object>(
  inputClass: ClassConstructor<T>,
  raw: unknown,
): Promise<ValidationResult<T>> {
  if (!isRecord(raw)) {
    return { success: false, errors: { body: 'doit être un objet JSON' } }
  }

  const instance = plainToInstance(inputClass, raw)
  const violations = await validate(instance, { whitelist: true })

  if (violations.length > 0) {
    return { success: false, errors: flattenViolations(violations) }
  }
  return { success: true, data: instance }
}

/**
 * Transforme les erreurs de validation en corps de réponse d'API.
 *
 * @param errors - Dictionnaire `chemin -> message`.
 * @returns Une `ApiError` de code `VALIDATION_ERROR`.
 */
export function toValidationApiError(errors: Record<string, string>): ApiError {
  return { code: 'VALIDATION_ERROR', message: 'Données invalides', fields: errors }
}
