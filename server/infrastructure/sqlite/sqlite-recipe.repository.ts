import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import type { Paginated } from '#shared/types/api'
import type { UserId } from '#shared/types/auth'
import type {
  Ingredient,
  IngredientUnit,
  RecipeCategory,
  RecipeId,
  Step,
  UpdateRecipeInput,
} from '#shared/types/recipe'
import type {
  IngredientEntity,
  RecipeEntity,
  StepEntity,
} from '../../entities/recipe.entity'
import type {
  NewRecipe,
  RecipeCriteria,
  RecipeRepository,
} from '../../repositories/recipe.repository'

/** Ligne de la table `recipes` (colonnes en snake_case). Interne à l'infrastructure. */
interface RecipeRow {
  id: RecipeId
  user_id: UserId | null
  title: string
  category: RecipeCategory
  servings: number | null
  prep_time_min: number | null
  cook_time_min: number | null
  source: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

/** Ligne de la table `ingredients`. */
interface IngredientRow {
  id: number
  recipe_id: RecipeId
  position: number
  name: string
  quantity: number | null
  unit: IngredientUnit | null
  note: string | null
}

/** Ligne de la table `steps`. */
interface StepRow {
  id: number
  recipe_id: RecipeId
  position: number
  description: string
}

/** Ligne de la table `recipe_tags`. */
interface TagRow {
  recipe_id: RecipeId
  tag: string
}

/** Valeurs acceptées comme paramètres d'une requête SQL. */
type SqlParam = string | number | null

/** Page utilisée si la validation n'a pas rempli la requête. */
const FALLBACK_PAGE = 1

/** Taille de page utilisée si la validation n'a pas rempli la requête. */
const FALLBACK_PAGE_SIZE = 20

/** Champs simples d'une recette (hors listes) et leur colonne SQL. */
const SCALAR_COLUMNS = [
  ['title', 'title'],
  ['category', 'category'],
  ['servings', 'servings'],
  ['prepTimeMin', 'prep_time_min'],
  ['cookTimeMin', 'cook_time_min'],
  ['source', 'source'],
  ['notes', 'notes'],
] as const satisfies ReadonlyArray<readonly [keyof UpdateRecipeInput, string]>

/** Regroupe des éléments par clé. */
function groupBy<T, K>(items: T[], getKey: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>()
  for (const item of items) {
    const key = getKey(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

/** Neutralise `%`, `_` et `\` pour qu'un texte saisi soit cherché tel quel dans un LIKE. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&')
}

/** Convertit une ligne SQL en entité (snake_case vers camelCase). */
function toIngredientEntity(row: IngredientRow): IngredientEntity {
  return {
    id: row.id,
    recipeId: row.recipe_id,
    position: row.position,
    name: row.name,
    quantity: row.quantity,
    unit: row.unit,
    note: row.note,
  }
}

/** Convertit une ligne SQL en entité (snake_case vers camelCase). */
function toStepEntity(row: StepRow): StepEntity {
  return {
    id: row.id,
    recipeId: row.recipe_id,
    position: row.position,
    description: row.description,
  }
}

/**
 * Implémentation SQLite de `RecipeRepository`.
 *
 * @remarks La connexion est injectée par le constructeur : en test, on peut lui
 * passer une base `':memory:'`. Les ingrédients et les étapes sont toujours
 * renvoyés triés par `position`.
 * @example
 * ```ts
 * const repository = new SqliteRecipeRepository(openDatabase('data/carnetis.db'))
 * const recipe = await repository.findById('...')
 * ```
 */
export class SqliteRecipeRepository implements RecipeRepository {
  constructor(private readonly database: DatabaseSync) {}

  async findAll(): Promise<RecipeEntity[]> {
    const rows = this.all<RecipeRow>('SELECT * FROM recipes ORDER BY created_at DESC, id')
    return this.hydrate(rows)
  }

  async findById(id: RecipeId): Promise<RecipeEntity | null> {
    const row = this.get<RecipeRow>('SELECT * FROM recipes WHERE id = ?', id)
    if (row === undefined) return null
    return this.hydrate([row])[0] ?? null
  }

  /**
   * @remarks Tout est écrit dans une transaction : si une insertion échoue,
   * rien n'est enregistré.
   */
  async create(data: NewRecipe): Promise<RecipeEntity> {
    const id = randomUUID()
    const now = new Date().toISOString()

    this.inTransaction(() => {
      this.run(
        `INSERT INTO recipes
           (id, user_id, title, category, servings, prep_time_min, cook_time_min, source, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        data.ownerId,
        data.title,
        data.category,
        data.servings ?? null,
        data.prepTimeMin ?? null,
        data.cookTimeMin ?? null,
        data.source ?? null,
        data.notes ?? null,
        now,
        now,
      )
      this.insertIngredients(id, data.ingredients)
      this.insertSteps(id, data.steps)
      this.insertTags(id, data.tags)
    })

    const created = await this.findById(id)
    if (created === null) throw new Error(`Recette ${id} introuvable après sa création`)
    return created
  }

  /**
   * @remarks Seuls les champs fournis (≠ `undefined`) sont modifiés. Fournir
   * `ingredients`, `steps` ou `tags` remplace toute la liste. Un champ simple
   * ne peut pas être remis à vide (`null`) par cette méthode.
   */
  async update(id: RecipeId, changes: UpdateRecipeInput): Promise<RecipeEntity | null> {
    const exists = this.get<{ id: RecipeId }>('SELECT id FROM recipes WHERE id = ?', id)
    if (exists === undefined) return null

    this.inTransaction(() => {
      const assignments: string[] = []
      const params: SqlParam[] = []

      for (const [field, column] of SCALAR_COLUMNS) {
        const value = changes[field]
        if (value !== undefined) {
          assignments.push(`${column} = ?`)
          params.push(value)
        }
      }
      assignments.push('updated_at = ?')
      params.push(new Date().toISOString())

      this.run(`UPDATE recipes SET ${assignments.join(', ')} WHERE id = ?`, ...params, id)

      if (changes.ingredients !== undefined) {
        this.run('DELETE FROM ingredients WHERE recipe_id = ?', id)
        this.insertIngredients(id, changes.ingredients)
      }
      if (changes.steps !== undefined) {
        this.run('DELETE FROM steps WHERE recipe_id = ?', id)
        this.insertSteps(id, changes.steps)
      }
      if (changes.tags !== undefined) {
        this.run('DELETE FROM recipe_tags WHERE recipe_id = ?', id)
        this.insertTags(id, changes.tags)
      }
    })

    return this.findById(id)
  }

  async delete(id: RecipeId): Promise<boolean> {
    const result = this.run('DELETE FROM recipes WHERE id = ?', id)
    return Number(result.changes) > 0
  }

  /**
   * @remarks Ne renvoie que les recettes du compte `ownerId`. Les autres critères se combinent (ET). Le texte (`q`, `ingredient`) est
   * cherché n'importe où dans le champ, sans tenir compte des majuscules pour les
   * lettres non accentuées (limite de SQLite).
   */
  async search(query: RecipeCriteria): Promise<Paginated<RecipeEntity>> {
    const page = query.page ?? FALLBACK_PAGE
    const pageSize = query.pageSize ?? FALLBACK_PAGE_SIZE

    const conditions: string[] = ['recipes.user_id = ?']
    const params: SqlParam[] = [query.ownerId]

    if (query.q !== undefined) {
      conditions.push(`recipes.title LIKE ? ESCAPE '\\'`)
      params.push(`%${escapeLike(query.q)}%`)
    }
    if (query.ingredient !== undefined) {
      conditions.push(
        `EXISTS (SELECT 1 FROM ingredients i
                 WHERE i.recipe_id = recipes.id AND i.name LIKE ? ESCAPE '\\')`,
      )
      params.push(`%${escapeLike(query.ingredient)}%`)
    }
    if (query.category !== undefined) {
      conditions.push('recipes.category = ?')
      params.push(query.category)
    }
    if (query.tag !== undefined) {
      conditions.push(
        `EXISTS (SELECT 1 FROM recipe_tags t
                 WHERE t.recipe_id = recipes.id AND t.tag = ? COLLATE NOCASE)`,
      )
      params.push(query.tag)
    }

    const where = `WHERE ${conditions.join(' AND ')}`

    const counted = this.get<{ total: number }>(
      `SELECT COUNT(*) AS total FROM recipes ${where}`,
      ...params,
    )
    const rows = this.all<RecipeRow>(
      `SELECT * FROM recipes ${where} ORDER BY created_at DESC, id LIMIT ? OFFSET ?`,
      ...params,
      pageSize,
      (page - 1) * pageSize,
    )

    return {
      items: this.hydrate(rows),
      total: counted?.total ?? 0,
      page,
      pageSize,
    }
  }

  async adoptOrphans(ownerId: UserId): Promise<number> {
    const result = this.run('UPDATE recipes SET user_id = ? WHERE user_id IS NULL', ownerId)
    return Number(result.changes)
  }

  private insertIngredients(recipeId: RecipeId, ingredients: Ingredient[]): void {
    ingredients.forEach((ingredient, index) => {
      this.run(
        `INSERT INTO ingredients (recipe_id, position, name, quantity, unit, note)
         VALUES (?, ?, ?, ?, ?, ?)`,
        recipeId,
        index + 1,
        ingredient.name,
        ingredient.quantity ?? null,
        ingredient.unit ?? null,
        ingredient.note ?? null,
      )
    })
  }

  private insertSteps(recipeId: RecipeId, steps: Step[]): void {
    for (const step of steps) {
      this.run(
        'INSERT INTO steps (recipe_id, position, description) VALUES (?, ?, ?)',
        recipeId,
        step.position,
        step.description,
      )
    }
  }

  private insertTags(recipeId: RecipeId, tags: string[]): void {
    for (const tag of tags) {
      this.run('INSERT OR IGNORE INTO recipe_tags (recipe_id, tag) VALUES (?, ?)', recipeId, tag)
    }
  }

  /**
   * Charge les ingrédients, étapes et tags de plusieurs recettes en 3 requêtes
   * (et non 3 par recette), puis assemble les entités.
   */
  private hydrate(rows: RecipeRow[]): RecipeEntity[] {
    if (rows.length === 0) return []

    const ids = rows.map((row) => row.id)
    const placeholders = ids.map(() => '?').join(', ')

    const ingredients = groupBy(
      this.all<IngredientRow>(
        `SELECT * FROM ingredients WHERE recipe_id IN (${placeholders}) ORDER BY position, id`,
        ...ids,
      ),
      (row) => row.recipe_id,
    )
    const steps = groupBy(
      this.all<StepRow>(
        `SELECT * FROM steps WHERE recipe_id IN (${placeholders}) ORDER BY position, id`,
        ...ids,
      ),
      (row) => row.recipe_id,
    )
    const tags = groupBy(
      this.all<TagRow>(
        `SELECT * FROM recipe_tags WHERE recipe_id IN (${placeholders}) ORDER BY rowid`,
        ...ids,
      ),
      (row) => row.recipe_id,
    )

    return rows.map((row) => ({
      id: row.id,
      ownerId: row.user_id,
      title: row.title,
      category: row.category,
      servings: row.servings,
      prepTimeMin: row.prep_time_min,
      cookTimeMin: row.cook_time_min,
      source: row.source,
      notes: row.notes,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      ingredients: (ingredients.get(row.id) ?? []).map(toIngredientEntity),
      steps: (steps.get(row.id) ?? []).map(toStepEntity),
      tags: (tags.get(row.id) ?? []).map((tagRow) => tagRow.tag),
    }))
  }

  /** Lit plusieurs lignes. Le type des lignes est affirmé, pas vérifié : il suit le schéma. */
  private all<T>(sql: string, ...params: SqlParam[]): T[] {
    return this.database.prepare(sql).all(...params) as unknown as T[]
  }

  /** Lit au plus une ligne. */
  private get<T>(sql: string, ...params: SqlParam[]): T | undefined {
    return this.database.prepare(sql).get(...params) as unknown as T | undefined
  }

  /** Exécute une écriture. */
  private run(sql: string, ...params: SqlParam[]) {
    return this.database.prepare(sql).run(...params)
  }

  /**
   * Exécute `work` dans une transaction : tout est validé, ou tout est annulé.
   * Les transactions imbriquées ne sont pas gérées.
   */
  private inTransaction<T>(work: () => T): T {
    this.database.exec('BEGIN')
    try {
      const result = work()
      this.database.exec('COMMIT')
      return result
    } catch (error) {
      this.database.exec('ROLLBACK')
      throw error
    }
  }
}
