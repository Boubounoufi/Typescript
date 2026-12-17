/**
 * Tout objet identifiable par un `id`.
 *
 * @typeParam TId - Type de l'identifiant (`string` par défaut).
 */
export interface Identifiable<TId = string> {
  id: TId
}

/**
 * Contrat générique d'accès aux données : un même jeu d'opérations pour n'importe
 * quelle entité (recette, utilisateur, ticket…), sans perdre le typage.
 *
 * Ce contrat vit dans les couches internes : le reste de l'application dépend de
 * cette interface, jamais d'une base de données précise. L'implémentation
 * (SQLite, mémoire…) est fournie par la couche infrastructure.
 *
 * @typeParam TEntity - Entité gérée ; elle doit avoir un `id`.
 * @typeParam TCreate - Données nécessaires pour créer une entité (sans `id`, sans dates).
 * @typeParam TUpdate - Modifications possibles ; partielles par défaut.
 * @typeParam TId - Type de l'identifiant (`string` par défaut).
 * @example
 * ```ts
 * declare const recipes: Repository<RecipeEntity, CreateRecipeInput>
 * const recipe = await recipes.findById('abc') // RecipeEntity | null
 * ```
 */
export interface Repository<
  TEntity extends Identifiable<TId>,
  TCreate,
  TUpdate = Partial<TCreate>,
  TId = string,
> {
  /**
   * Liste toutes les entités.
   *
   * @returns Toutes les entités, ou un tableau vide.
   */
  findAll(): Promise<TEntity[]>

  /**
   * Cherche une entité par son identifiant.
   *
   * @param id - Identifiant de l'entité.
   * @returns L'entité, ou `null` si elle n'existe pas.
   */
  findById(id: TId): Promise<TEntity | null>

  /**
   * Crée une entité.
   *
   * @param data - Données de la nouvelle entité.
   * @returns L'entité créée, avec son `id` et ses dates générés.
   */
  create(data: TCreate): Promise<TEntity>

  /**
   * Modifie une entité existante.
   *
   * @param id - Identifiant de l'entité à modifier.
   * @param changes - Champs à modifier ; les autres restent inchangés.
   * @returns L'entité à jour, ou `null` si elle n'existe pas.
   */
  update(id: TId, changes: TUpdate): Promise<TEntity | null>

  /**
   * Supprime une entité.
   *
   * @param id - Identifiant de l'entité à supprimer.
   * @returns `true` si l'entité existait et a été supprimée, sinon `false`.
   */
  delete(id: TId): Promise<boolean>
}
