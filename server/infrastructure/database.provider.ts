import type { DatabaseSync } from 'node:sqlite'
import { openDatabase } from './sqlite/database'

/** Chemin de la base si la variable d'environnement `CARNETIS_DB_PATH` n'est pas définie. */
const DEFAULT_DATABASE_PATH = 'data/carnetis.db'

let database: DatabaseSync | undefined

/**
 * Fournit la connexion SQLite de l'application (ouverte au premier appel).
 * Tous les dépôts partagent cette connexion.
 *
 * @returns La connexion partagée.
 * @remarks Le chemin de la base se règle avec la variable d'environnement
 * `CARNETIS_DB_PATH` (par défaut : `data/carnetis.db`).
 */
export function getDatabase(): DatabaseSync {
  database ??= openDatabase(process.env.CARNETIS_DB_PATH ?? DEFAULT_DATABASE_PATH)
  return database
}
