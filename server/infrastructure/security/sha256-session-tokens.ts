import { createHash, randomBytes } from 'node:crypto'
import type { SessionToken, SessionTokens } from '../../application/auth/ports'

/**
 * Jetons de session : 32 octets aléatoires (non devinables), envoyés au navigateur.
 * La base ne garde que leur empreinte SHA-256 : une fuite de la base ne donne pas
 * de jeton utilisable.
 */
export class Sha256SessionTokens implements SessionTokens {
  generate(): SessionToken {
    const token = randomBytes(32).toString('base64url')
    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex')
  }
}
