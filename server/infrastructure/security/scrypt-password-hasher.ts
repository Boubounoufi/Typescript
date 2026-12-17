import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { PasswordHasher } from '../../application/auth/ports'

/** Longueur de l'empreinte, en octets. */
const KEY_LENGTH = 64

/** Longueur du sel aléatoire, en octets. */
const SALT_LENGTH = 16

/**
 * Calcule `scrypt(password, salt)`.
 *
 * @param password - Mot de passe en clair.
 * @param salt - Sel.
 * @returns L'empreinte.
 */
function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)))
  })
}

/**
 * Hachage de mots de passe avec scrypt (module `node:crypto`, aucune dépendance).
 * L'empreinte stockée a la forme `sel:empreinte`, en hexadécimal. Chaque mot de passe
 * a son propre sel : deux comptes au même mot de passe n'ont pas la même empreinte.
 */
export class ScryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_LENGTH)
    const key = await derive(password, salt)
    return `${salt.toString('hex')}:${key.toString('hex')}`
  }

  /**
   * @remarks La comparaison se fait en temps constant (`timingSafeEqual`).
   * Une empreinte mal formée donne `false`.
   */
  async verify(password: string, hash: string): Promise<boolean> {
    const [saltHex, keyHex] = hash.split(':')
    if (!saltHex || !keyHex) return false

    const expected = Buffer.from(keyHex, 'hex')
    if (expected.length !== KEY_LENGTH) return false

    const actual = await derive(password, Buffer.from(saltHex, 'hex'))
    return timingSafeEqual(actual, expected)
  }
}
