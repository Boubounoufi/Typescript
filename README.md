# Carnetis

Carnetis est un carnet de recettes : une application **back + front avec une API**, écrite entièrement en **TypeScript** avec **Nuxt 4**. Projet du cours TypeScript (Sup de Vinci Bordeaux).

On peut y enregistrer ses recettes (ingrédients, étapes, mots-clés), les chercher par nom, par ingrédient, par catégorie ou par mot-clé, puis les modifier ou les supprimer.

> Hors périmètre : la photo d'une recette et les fonctions d'IA ne sont pas développées.

## Prérequis

- **Node.js 22.13 ou plus** (vérifier avec `node -v`). La base SQLite utilise le module `node:sqlite`, intégré à Node : aucune base à installer. Node affiche un avertissement « experimental » au démarrage, c'est normal.
- npm.

## Installation et lancement

```bash
npm install
npm run dev
```

L'application est disponible sur <http://localhost:3000>. La base de données est créée au premier appel, dans `data/carnetis.db`.

Pour remplir le carnet avec des recettes d'exemple, lancer dans un second terminal (le serveur doit tourner) :

```bash
npm run seed
```

Le script crée (ou réutilise) un compte de démonstration, `demo@carnetis.fr` / `carnetis-demo` (modifiable avec `SEED_EMAIL`, `SEED_PASSWORD`, `SEED_NAME`), puis y ajoute les recettes. Il peut être relancé sans risque : une recette dont le titre existe déjà est ignorée. Si le serveur n'est pas sur le port 3000 : `npm run seed -- http://localhost:3001`.

### Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement (front et API). |
| `npm run seed` | Ajoute des recettes d'exemple via l'API. |
| `npm run build` | Construit l'application pour la production. |
| `npm run preview` | Lance la version construite. |

### Configuration

| Variable d'environnement | Rôle | Valeur par défaut |
| --- | --- | --- |
| `CARNETIS_DB_PATH` | Chemin du fichier SQLite. | `data/carnetis.db` |

Pour repartir de zéro, supprimer le dossier `data/`.

## Utiliser l'application

- **Compte** (`/register`, `/login`) : toutes les pages demandent d'être connecté, sinon on est renvoyé vers la connexion, puis ramené sur la page voulue. Chaque compte ne voit et ne modifie que ses propres recettes. Le bouton « Se déconnecter » est dans l'en-tête.
- **Liste** (`/`) : rechercher par nom ou par ingrédient (les résultats s'affichent pendant la frappe, sans bouton), filtrer par catégorie avec les onglets, cliquer sur un mot-clé pour filtrer dessus.
- **Fiche** (`/recipes/<id>`) : lire la recette, la modifier ou la supprimer.
- **Nouvelle recette** (`/recipes/new`) : remplir le formulaire. Les lignes d'ingrédients ou d'étapes laissées vides sont ignorées. Si le serveur refuse une donnée, le message s'affiche sous le champ concerné.

## Architecture

Le projet suit la **Clean Architecture** vue en cours : les dépendances vont toujours vers l'intérieur (la présentation connaît les cas d'usage, qui connaissent le domaine ; le domaine ne connaît rien d'autre).

```
shared/                     Code partagé par le front et le back
  types/                    Contrats : DTO, inputs, erreurs d'API, résultat de validation
  presenters/               Classes de présentation (décorateurs class-transformer)
  utils/                    Fonctions pures : affichage des durées, des ingrédients, type guard
server/                     Back (Nitro)
  entities/                 Domaine : les recettes telles qu'elles sont stockées
  repositories/             Domaine : interfaces des dépôts (Repository<…>, RecipeRepository)
  application/              Cas d'usage (recettes, comptes), ports (hachage, jetons) et erreurs métier
  validation/               Validation des données entrantes (class-validator)
  presenters/               Entité -> DTO avec plainToInstance (class-transformer)
  presentation/             Gestion des erreurs HTTP des routes, cookie de session
  infrastructure/           SQLite (dépôts, schéma), hachage scrypt, jetons de session, fournisseurs
  api/auth/                 Routes HTTP : inscription, connexion, déconnexion, session
  api/recipes/              Routes HTTP des recettes
app/                        Front (Vue + Nuxt)
  pages/                    Liste, fiche, création, modification, connexion, inscription
  middleware/               Garde de routes : redirige vers /login si non connecté
  components/               RecipeCard, RecipeForm, FormField, AuthForm
  composables/              Appels à l'API, session (useAuth), erreurs de formulaire
  utils/                    Conversion formulaire <-> données d'API
scripts/seed.mjs            Recettes d'exemple
```

### Parcours d'une requête

```
POST /api/recipes
  -> route (server/api)                       reçoit la requête
  -> validateCreateRecipe (validation)        plainToInstance + class-validator
  -> CreateRecipeUseCase (application)        logique de l'application
  -> RecipeRepository (interface) / SqliteRecipeRepository (infrastructure)
  -> presentRecipe (presenters)               plainToInstance : entité -> RecipeDto
  <- réponse JSON : 201 + RecipeDto
```

## API

Toutes les routes répondent en JSON. Les routes `/api/recipes` exigent une session (cookie `carnetis_session`) et ne concernent que les recettes du compte connecté.

### Compte

| Méthode | Route | Rôle | Succès |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Créer un compte (`email`, `password` de 8 caractères minimum, `name`) et ouvrir une session | `201` `UserDto` |
| `POST` | `/api/auth/login` | Ouvrir une session (`email`, `password`) | `200` `UserDto` |
| `POST` | `/api/auth/logout` | Fermer la session | `204` |
| `GET` | `/api/auth/me` | Compte connecté, ou `null` (ne répond jamais `401`) | `200` `{ user }` |

### Recettes

| Méthode | Route | Rôle | Succès |
| --- | --- | --- | --- |
| `GET` | `/api/recipes` | Recherche paginée | `200` `Paginated<RecipeSummaryDto>` |
| `POST` | `/api/recipes` | Créer une recette | `201` `RecipeDto` |
| `GET` | `/api/recipes/:id` | Lire une recette | `200` `RecipeDto` |
| `PUT` | `/api/recipes/:id` | Modifier une recette (champs facultatifs, au moins un) | `200` `RecipeDto` |
| `DELETE` | `/api/recipes/:id` | Supprimer une recette | `204` |

Paramètres de `GET /api/recipes` (tous facultatifs) : `q` (titre), `ingredient`, `category` (`entree`, `plat`, `dessert`, `gouter`, `boisson`, `autre`), `tag`, `page` (défaut 1), `pageSize` (défaut 20, maximum 1000).

### Exemples

```bash
# Se connecter (le cookie de session est gardé dans le fichier cookies.txt)
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "email": "demo@carnetis.fr", "password": "carnetis-demo" }'

# Créer
curl -b cookies.txt -X POST http://localhost:3000/api/recipes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Crêpes",
    "category": "gouter",
    "servings": 4,
    "ingredients": [
      { "name": "farine", "quantity": 250, "unit": "g" },
      { "name": "œufs", "quantity": 3, "unit": "pièce" }
    ],
    "steps": [
      { "position": 1, "description": "Mélangez la farine et les œufs." },
      { "position": 2, "description": "Faites cuire dans une poêle chaude." }
    ],
    "tags": ["rapide"]
  }'

# Chercher les desserts contenant des pommes
curl -b cookies.txt "http://localhost:3000/api/recipes?category=dessert&ingredient=pommes"
```

### Erreurs

Toute erreur a la même forme (`ApiError`, définie dans `shared/types/api.ts`) :

| Statut | `code` | Cas |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Données invalides. `fields` donne un message par champ. |
| `401` | `UNAUTHORIZED` | Pas de session, session expirée ou identifiants incorrects. |
| `404` | `NOT_FOUND` | Recette inconnue, ou appartenant à un autre compte. |
| `409` | `CONFLICT` | Adresse e-mail déjà utilisée. |
| `500` | `INTERNAL_ERROR` | Erreur inattendue du serveur. |

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Données invalides",
  "fields": { "title": "ne peut pas être vide", "ingredients[0].name": "ne peut pas être vide" }
}
```

## Notions TypeScript illustrées

| Notion | Où la trouver |
| --- | --- |
| Types de données (DTO, entités, inputs) | `shared/types/recipe.ts`, `server/entities/recipe.entity.ts` |
| `type`, `interface`, unions littérales (`as const`) | `RECIPE_CATEGORIES`, `RecipeCategory`, `INGREDIENT_UNITS` |
| Union discriminée | `ValidationResult<T>` dans `shared/types/validation.ts` |
| Intersection de types | `RecipeCardModel` (`app/utils/recipe-card.ts`), `Owned<T>` (`server/application/use-case.ts`), `NewRecipe` |
| `unknown`, narrowing, type guards | `isRecipeCategory`, `isIngredientUnit`, `isApiError` |
| Génériques | `Repository<TEntity, TCreate, TUpdate, TId>`, `UseCase<TInput, TOutput>`, `Paginated<T>`, `validateInput<T>`, `debounce<TArgs>` |
| Utility types | `Omit`, `Partial`, `Pick`, `Record` (`shared/types/recipe.ts`, `shared/types/auth.ts`, `UserRepository`) |
| `implements` et `satisfies` | Classes Input (`server/validation`), dépôt SQLite |
| class-validator | `server/validation/recipe.validation.ts` |
| class-transformer (`plainToInstance`) | `server/presenters/recipe.presenter.ts`, `shared/presenters/recipe.presenter.ts` |

## Décisions techniques

- **Décorateurs « expérimentaux »** : class-validator et class-transformer en ont besoin. Ils sont activés dans `nuxt.config.ts` (`experimentalDecorators`), avec `reflect-metadata` conservé dans le build (`moduleSideEffects`).
- **Dates** : les entités portent des `Date`, les DTO des textes ISO 8601, car un `Date` ne survit pas au JSON. Le presenter fait la conversion.
- **`null` en base, `undefined` dans les DTO** : SQL n'a pas de `undefined` ; le presenter convertit.
- **Sessions** : le cookie contient un jeton aléatoire (httpOnly, `SameSite=Lax`, 7 jours, `Secure` en production) ; seule son empreinte SHA-256 est stockée. Les mots de passe sont hachés avec scrypt (sel aléatoire). Une recette d'un autre compte répond `404`, pas `403`, pour ne pas révéler son existence.
- **Migration** : une base créée avant les comptes est mise à jour au démarrage. Le premier compte créé récupère les recettes existantes.
- **Le front n'importe que des types** (`import type`) : les classes décorées restent côté serveur.

## Limites connues

- La recherche texte ignore la casse seulement pour les lettres sans accent (comportement de `LIKE` dans SQLite).
- Une modification ne peut pas remettre un champ simple à vide (par exemple retirer les « notes ») : la valeur absente signifie « ne pas changer ».
- Comptes : pas de limitation des tentatives de connexion, pas de réinitialisation du mot de passe ni de vérification de l'adresse e-mail.

## Dépannage

- **`npm install` échoue sous Windows (erreur 4551, `rollup.win32-x64-msvc.node`)** : Windows bloque le binaire natif de Rollup. Le `package.json` contient déjà le contournement (`overrides.rollup = npm:@rollup/wasm-node`).
- **`node:sqlite` introuvable** : Node est trop ancien, installer la version 22.13 ou plus.
