import type { Paginated } from '#shared/types/api'
import type { UserId } from '#shared/types/auth'
import type {
  CreateRecipeInput,
  RecipeId,
  UpdateRecipeInput,
} from '#shared/types/recipe'
import type { RecipeEntity } from '../entities/recipe.entity'
import type { RecipeCriteria, RecipeRepository } from '../repositories/recipe.repository'
import { RecipeNotFoundError } from './errors'
import type { Owned, UseCase } from './use-case'

/** Données nécessaires pour modifier une recette. */
export interface UpdateRecipeCommand {
  id: RecipeId
  changes: UpdateRecipeInput
}

/** Désigne une recette précise. */
export interface RecipeReference {
  id: RecipeId
}

/**
 * Lit une recette en vérifiant qu'elle appartient au compte.
 *
 * @param recipes - Dépôt de recettes.
 * @param id - Identifiant de la recette.
 * @param ownerId - Compte qui la demande.
 * @returns La recette.
 * @throws {RecipeNotFoundError} Si elle n'existe pas, ou appartient à un autre compte.
 * @remarks Dans les deux cas l'erreur est la même : on ne révèle pas l'existence
 * des recettes des autres.
 */
async function findOwned(
  recipes: RecipeRepository,
  id: RecipeId,
  ownerId: UserId,
): Promise<RecipeEntity> {
  const recipe = await recipes.findById(id)
  if (recipe === null || recipe.ownerId !== ownerId) throw new RecipeNotFoundError(id)
  return recipe
}

/**
 * Créer une recette.
 *
 * @remarks Les use cases dépendent de l'interface `RecipeRepository`, jamais de SQLite.
 */
export class CreateRecipeUseCase implements UseCase<Owned<CreateRecipeInput>, RecipeEntity> {
  constructor(private readonly recipes: RecipeRepository) {}

  /**
   * @param input - Données déjà validées de la nouvelle recette, et son propriétaire.
   * @returns La recette créée.
   */
  execute(input: Owned<CreateRecipeInput>): Promise<RecipeEntity> {
    return this.recipes.create(input)
  }
}

/** Consulter une recette. */
export class GetRecipeUseCase implements UseCase<Owned<RecipeReference>, RecipeEntity> {
  constructor(private readonly recipes: RecipeRepository) {}

  /**
   * @param input - Identifiant de la recette et compte demandeur.
   * @returns La recette.
   * @throws {RecipeNotFoundError} Si elle n'existe pas ou n'est pas au demandeur.
   */
  execute({ id, ownerId }: Owned<RecipeReference>): Promise<RecipeEntity> {
    return findOwned(this.recipes, id, ownerId)
  }
}

/** Chercher des recettes parmi celles du compte. */
export class SearchRecipesUseCase
  implements UseCase<RecipeCriteria, Paginated<RecipeEntity>>
{
  constructor(private readonly recipes: RecipeRepository) {}

  /**
   * @param criteria - Critères déjà validés, et compte propriétaire.
   * @returns Une page de recettes.
   */
  execute(criteria: RecipeCriteria): Promise<Paginated<RecipeEntity>> {
    return this.recipes.search(criteria)
  }
}

/** Modifier une recette. */
export class UpdateRecipeUseCase
  implements UseCase<Owned<UpdateRecipeCommand>, RecipeEntity>
{
  constructor(private readonly recipes: RecipeRepository) {}

  /**
   * @param command - Identifiant, modifications validées, et compte demandeur.
   * @returns La recette modifiée.
   * @throws {RecipeNotFoundError} Si elle n'existe pas ou n'est pas au demandeur.
   */
  async execute({ id, changes, ownerId }: Owned<UpdateRecipeCommand>): Promise<RecipeEntity> {
    await findOwned(this.recipes, id, ownerId)
    const recipe = await this.recipes.update(id, changes)
    if (recipe === null) throw new RecipeNotFoundError(id)
    return recipe
  }
}

/** Supprimer une recette. */
export class DeleteRecipeUseCase implements UseCase<Owned<RecipeReference>, void> {
  constructor(private readonly recipes: RecipeRepository) {}

  /**
   * @param input - Identifiant de la recette et compte demandeur.
   * @throws {RecipeNotFoundError} Si elle n'existe pas ou n'est pas au demandeur.
   */
  async execute({ id, ownerId }: Owned<RecipeReference>): Promise<void> {
    await findOwned(this.recipes, id, ownerId)
    const deleted = await this.recipes.delete(id)
    if (!deleted) throw new RecipeNotFoundError(id)
  }
}

/** Les cas d'usage des recettes, tels que les routes les utilisent. */
export interface RecipeUseCases {
  create: UseCase<Owned<CreateRecipeInput>, RecipeEntity>
  get: UseCase<Owned<RecipeReference>, RecipeEntity>
  search: UseCase<RecipeCriteria, Paginated<RecipeEntity>>
  update: UseCase<Owned<UpdateRecipeCommand>, RecipeEntity>
  remove: UseCase<Owned<RecipeReference>, void>
}

/**
 * Assemble les cas d'usage autour d'un dépôt de recettes.
 *
 * @param recipes - Dépôt utilisé par tous les cas d'usage.
 * @returns Les cinq cas d'usage.
 */
export function createRecipeUseCases(recipes: RecipeRepository): RecipeUseCases {
  return {
    create: new CreateRecipeUseCase(recipes),
    get: new GetRecipeUseCase(recipes),
    search: new SearchRecipesUseCase(recipes),
    update: new UpdateRecipeUseCase(recipes),
    remove: new DeleteRecipeUseCase(recipes),
  }
}
