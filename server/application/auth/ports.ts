/** Service de hachage des mots de passe. Défini ici, implémenté dans l'infrastructure. */
export interface PasswordHasher {
  /**
   * Calcule l'empreinte d'un mot de passe.
   *
   * @param password - Mot de passe en clair.
   * @returns L'empreinte à stocker (le mot de passe n'est jamais stocké).
   */
  hash(password: string): Promise<string>

  /**
   * Vérifie un mot de passe.
   *
   * @param password - Mot de passe en clair.
   * @param hash - Empreinte stockée.
   * @returns `true` si le mot de passe correspond.
   */
  verify(password: string, hash: string): Promise<boolean>
}

/** Jeton de session : la valeur envoyée au navigateur, et son empreinte stockée en base. */
export interface SessionToken {
  token: string
  tokenHash: string
}

/** Service de création et d'empreinte des jetons de session. */
export interface SessionTokens {
  /** Crée un jeton aléatoire non devinable. */
  generate(): SessionToken
  /** Calcule l'empreinte d'un jeton reçu dans un cookie. */
  hash(token: string): string
}
