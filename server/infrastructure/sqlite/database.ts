import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/**
 * Schéma de la base. `IF NOT EXISTS` permet de le rejouer à chaque démarrage.
 * Les tables enfants disparaissent avec leur recette (`ON DELETE CASCADE`).
 * Les dates sont stockées en texte ISO 8601 (SQLite n'a pas de type date).
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS recipes (
    id            TEXT PRIMARY KEY,
    user_id       TEXT REFERENCES users(id) ON DELETE CASCADE,
    title         TEXT NOT NULL,
    category      TEXT NOT NULL,
    servings      INTEGER,
    prep_time_min INTEGER,
    cook_time_min INTEGER,
    source        TEXT,
    notes         TEXT,
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ingredients (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    position  INTEGER NOT NULL,
    name      TEXT NOT NULL,
    quantity  REAL,
    unit      TEXT,
    note      TEXT
  );

  CREATE TABLE IF NOT EXISTS steps (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id   TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    position    INTEGER NOT NULL,
    description TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS recipe_tags (
    recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    tag       TEXT NOT NULL,
    PRIMARY KEY (recipe_id, tag)
  );

  CREATE INDEX IF NOT EXISTS idx_ingredients_recipe ON ingredients(recipe_id);
  CREATE INDEX IF NOT EXISTS idx_steps_recipe ON steps(recipe_id);
  CREATE INDEX IF NOT EXISTS idx_recipes_created ON recipes(created_at);
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`

/** Index sur le propriétaire des recettes. Créé après la migration : la colonne doit exister. */
const OWNER_INDEX = 'CREATE INDEX IF NOT EXISTS idx_recipes_user ON recipes(user_id)'

/**
 * Migration : une base créée avant les comptes n'a pas de colonne `user_id` dans `recipes`.
 * On l'ajoute (vide) : ces recettes seront attribuées au premier compte créé.
 *
 * @param database - Connexion ouverte.
 */
function addOwnerColumnIfMissing(database: DatabaseSync): void {
  const columns = database.prepare('PRAGMA table_info(recipes)').all() as unknown as { name: string }[]
  if (!columns.some((column) => column.name === 'user_id')) {
    database.exec('ALTER TABLE recipes ADD COLUMN user_id TEXT REFERENCES users(id) ON DELETE CASCADE')
  }
}

/**
 * Ouvre (et crée si besoin) la base SQLite, puis applique le schéma.
 *
 * @param path - Chemin du fichier de base, ou `':memory:'` pour une base temporaire (tests).
 * @returns La connexion, prête à l'emploi.
 * @remarks Utilise le module `node:sqlite` intégré à Node.js (aucune dépendance native).
 * Les clés étrangères sont activées pour chaque connexion : SQLite les ignore sinon.
 */
export function openDatabase(path: string): DatabaseSync {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })

  const database = new DatabaseSync(path)
  database.exec('PRAGMA foreign_keys = ON')
  database.exec(SCHEMA)
  addOwnerColumnIfMissing(database)
  database.exec(OWNER_INDEX)
  return database
}
