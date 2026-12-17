/**
 * Ajoute quelques recettes d'exemple via l'API de Carnetis, dans un compte de démonstration.
 *
 * Usage : lancer `npm run dev` dans un terminal, puis `npm run seed` dans un autre.
 * Option : `npm run seed -- http://localhost:3001` si le serveur n'est pas sur le port 3000.
 *
 * Le compte de démonstration est créé s'il n'existe pas (sinon on s'y connecte). Par défaut :
 * `demo@carnetis.fr` / `carnetis-demo`. Pour un autre compte : variables `SEED_EMAIL`,
 * `SEED_PASSWORD` et `SEED_NAME`.
 *
 * Le script peut être relancé sans risque : une recette dont le titre existe déjà est ignorée.
 */

/** Adresse du serveur : premier argument de la commande, sinon `http://localhost:3000`. */
const baseUrl = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')

/** @type {Array<Record<string, unknown>>} */
const recipes = [
  {
    title: 'Velouté de potiron aux châtaignes',
    category: 'entree',
    servings: 4,
    prepTimeMin: 20,
    cookTimeMin: 30,
    ingredients: [
      { name: 'potiron', quantity: 800, unit: 'g' },
      { name: 'oignon', quantity: 1, unit: 'pièce' },
      { name: 'châtaignes cuites', quantity: 150, unit: 'g' },
      { name: 'bouillon de légumes', quantity: 75, unit: 'cl' },
      { name: 'crème fraîche', quantity: 3, unit: 'c. à soupe' },
      { name: 'sel et poivre' },
    ],
    steps: [
      { position: 1, description: 'Épluchez le potiron et coupez-le en cubes. Émincez l’oignon.' },
      { position: 2, description: 'Faites suer l’oignon 5 minutes dans une casserole avec un filet d’huile.' },
      { position: 3, description: 'Ajoutez le potiron et le bouillon. Laissez cuire 25 minutes à feu doux.' },
      { position: 4, description: 'Ajoutez les châtaignes, mixez, puis incorporez la crème. Salez et poivrez.' },
    ],
    tags: ['automne', 'soupe'],
  },
  {
    title: 'Salade de chèvre chaud',
    category: 'entree',
    servings: 2,
    prepTimeMin: 10,
    cookTimeMin: 8,
    ingredients: [
      { name: 'salade verte', quantity: 1, unit: 'pièce' },
      { name: 'fromage de chèvre en bûche', quantity: 1, unit: 'pièce' },
      { name: 'tranches de pain de campagne', quantity: 4, unit: 'pièce' },
      { name: 'miel', quantity: 2, unit: 'c. à soupe' },
      { name: 'noix', quantity: 30, unit: 'g' },
    ],
    steps: [
      { position: 1, description: 'Coupez la bûche en quatre rondelles et posez chacune sur une tranche de pain.' },
      { position: 2, description: 'Arrosez de miel et enfournez 8 minutes à 200 °C.' },
      { position: 3, description: 'Dressez la salade, ajoutez les noix et les tartines chaudes.' },
    ],
    tags: ['rapide'],
  },
  {
    title: 'Poule au pot du dimanche',
    category: 'plat',
    servings: 6,
    prepTimeMin: 30,
    cookTimeMin: 150,
    ingredients: [
      { name: 'poule', quantity: 1, unit: 'pièce', note: 'environ 2 kg' },
      { name: 'carottes', quantity: 6, unit: 'pièce' },
      { name: 'navets', quantity: 4, unit: 'pièce' },
      { name: 'poireaux', quantity: 3, unit: 'pièce' },
      { name: 'oignon piqué de clous de girofle', quantity: 1, unit: 'pièce' },
      { name: 'gros sel', quantity: 1, unit: 'c. à soupe' },
    ],
    steps: [
      { position: 1, description: 'Mettez la poule dans une grande marmite d’eau froide, avec le gros sel et l’oignon.' },
      { position: 2, description: 'Portez à ébullition, écumez, puis laissez frémir 1 h 30.' },
      { position: 3, description: 'Ajoutez les légumes épluchés et poursuivez 1 heure.' },
      { position: 4, description: 'Servez la poule découpée avec les légumes et un peu de bouillon.' },
    ],
    tags: ['dimanche', 'famille', 'mijoté'],
    notes: 'Le bouillon est encore meilleur le lendemain, avec des vermicelles.',
  },
  {
    title: 'Gratin dauphinois',
    category: 'plat',
    servings: 6,
    prepTimeMin: 25,
    cookTimeMin: 75,
    ingredients: [
      { name: 'pommes de terre', quantity: 1.2, unit: 'kg' },
      { name: 'crème liquide', quantity: 50, unit: 'cl' },
      { name: 'lait', quantity: 25, unit: 'cl' },
      { name: 'ail', quantity: 2, unit: 'pièce', note: 'gousses' },
      { name: 'beurre', quantity: 20, unit: 'g' },
      { name: 'noix de muscade', quantity: 1, unit: 'pincée' },
    ],
    steps: [
      { position: 1, description: 'Frottez un plat avec l’ail, puis beurrez-le.' },
      { position: 2, description: 'Épluchez les pommes de terre et coupez-les en fines rondelles, sans les rincer.' },
      { position: 3, description: 'Disposez-les dans le plat, versez le mélange de lait, crème, sel, poivre et muscade.' },
      { position: 4, description: 'Enfournez 1 h 15 à 160 °C, jusqu’à ce que le dessus soit doré.' },
    ],
    tags: ['famille', 'four'],
  },
  {
    title: 'Pâtes au citron et au parmesan',
    category: 'plat',
    servings: 2,
    prepTimeMin: 5,
    cookTimeMin: 12,
    ingredients: [
      { name: 'spaghetti', quantity: 200, unit: 'g' },
      { name: 'citron', quantity: 1, unit: 'pièce' },
      { name: 'parmesan râpé', quantity: 50, unit: 'g' },
      { name: 'beurre', quantity: 30, unit: 'g' },
      { name: 'poivre noir' },
    ],
    steps: [
      { position: 1, description: 'Faites cuire les spaghetti dans l’eau salée. Gardez un verre d’eau de cuisson.' },
      { position: 2, description: 'Faites fondre le beurre avec le zeste et le jus du citron.' },
      { position: 3, description: 'Mélangez les pâtes égouttées, le parmesan et un peu d’eau de cuisson jusqu’à obtenir une sauce onctueuse.' },
    ],
    tags: ['rapide', 'végétarien'],
  },
  {
    title: 'Tarte Tatin',
    category: 'dessert',
    servings: 8,
    prepTimeMin: 30,
    cookTimeMin: 45,
    ingredients: [
      { name: 'pommes', quantity: 8, unit: 'pièce' },
      { name: 'sucre', quantity: 150, unit: 'g' },
      { name: 'beurre', quantity: 80, unit: 'g' },
      { name: 'pâte brisée', quantity: 1, unit: 'pièce' },
    ],
    steps: [
      { position: 1, description: 'Faites un caramel à sec avec le sucre dans un moule à manqué, puis ajoutez le beurre.' },
      { position: 2, description: 'Épluchez les pommes, coupez-les en quartiers et serrez-les dans le moule.' },
      { position: 3, description: 'Recouvrez de pâte en rentrant les bords, puis enfournez 45 minutes à 180 °C.' },
      { position: 4, description: 'Laissez tiédir 10 minutes, puis retournez sur un plat.' },
    ],
    tags: ['automne', 'pommes', 'famille'],
    source: 'Recette de famille',
  },
  {
    title: 'Mousse au chocolat',
    category: 'dessert',
    servings: 6,
    prepTimeMin: 20,
    ingredients: [
      { name: 'chocolat noir', quantity: 200, unit: 'g' },
      { name: 'œufs', quantity: 6, unit: 'pièce' },
      { name: 'sucre', quantity: 30, unit: 'g' },
      { name: 'beurre', quantity: 30, unit: 'g' },
    ],
    steps: [
      { position: 1, description: 'Faites fondre le chocolat avec le beurre au bain-marie.' },
      { position: 2, description: 'Séparez les blancs des jaunes. Incorporez les jaunes au chocolat tiède.' },
      { position: 3, description: 'Montez les blancs en neige avec le sucre, puis mélangez-les délicatement au chocolat.' },
      { position: 4, description: 'Répartissez dans des verrines et laissez prendre 4 heures au frais.' },
    ],
    tags: ['chocolat', 'fête'],
    notes: 'À préparer la veille.',
  },
  {
    title: 'Gâteau au yaourt',
    category: 'gouter',
    servings: 8,
    prepTimeMin: 10,
    cookTimeMin: 35,
    ingredients: [
      { name: 'yaourt nature', quantity: 1, unit: 'pièce', note: 'le pot sert de mesure' },
      { name: 'pots de sucre', quantity: 2, unit: 'pièce' },
      { name: 'pots de farine', quantity: 3, unit: 'pièce' },
      { name: 'œufs', quantity: 3, unit: 'pièce' },
      { name: 'huile', quantity: 0.5, unit: 'pièce', note: 'pot' },
      { name: 'levure chimique', quantity: 1, unit: 'pièce', note: 'sachet' },
    ],
    steps: [
      { position: 1, description: 'Mélangez le yaourt, le sucre et les œufs.' },
      { position: 2, description: 'Ajoutez la farine, la levure, puis l’huile.' },
      { position: 3, description: 'Versez dans un moule beurré et enfournez 35 minutes à 180 °C.' },
    ],
    tags: ['enfants', 'rapide'],
  },
  {
    title: 'Chocolat chaud à l’ancienne',
    category: 'boisson',
    servings: 2,
    prepTimeMin: 5,
    cookTimeMin: 8,
    ingredients: [
      { name: 'lait entier', quantity: 50, unit: 'cl' },
      { name: 'chocolat noir', quantity: 80, unit: 'g' },
      { name: 'sucre', quantity: 1, unit: 'c. à soupe' },
    ],
    steps: [
      { position: 1, description: 'Chauffez le lait sans le faire bouillir.' },
      { position: 2, description: 'Ajoutez le chocolat en morceaux et le sucre, puis fouettez jusqu’à ce que tout soit fondu.' },
    ],
    tags: ['hiver', 'chocolat'],
  },
  {
    title: 'Confiture de fraises',
    category: 'autre',
    servings: 6,
    prepTimeMin: 30,
    cookTimeMin: 25,
    ingredients: [
      { name: 'fraises', quantity: 1, unit: 'kg' },
      { name: 'sucre à confiture', quantity: 800, unit: 'g' },
      { name: 'citron', quantity: 1, unit: 'pièce' },
    ],
    steps: [
      { position: 1, description: 'Lavez et équeutez les fraises. Coupez les plus grosses en deux.' },
      { position: 2, description: 'Mélangez avec le sucre et le jus de citron, puis laissez macérer 2 heures.' },
      { position: 3, description: 'Portez à ébullition et laissez cuire 25 minutes en écumant.' },
      { position: 4, description: 'Versez dans des pots ébouillantés et retournez-les jusqu’au refroidissement.' },
    ],
    tags: ['été', 'conserves'],
  },
]

/** Compte utilisé pour les recettes d'exemple. */
const account = {
  email: process.env.SEED_EMAIL ?? 'demo@carnetis.fr',
  password: process.env.SEED_PASSWORD ?? 'carnetis-demo',
  name: process.env.SEED_NAME ?? 'Démo',
}

/**
 * Envoie une requête JSON à l'API.
 *
 * @param {string} path - Chemin de la route (`/api/recipes`).
 * @param {string} cookie - Cookie de session, ou chaîne vide.
 * @param {RequestInit} [init] - Options de `fetch`.
 * @returns {Promise<Response>} La réponse.
 */
function call(path, cookie, init = {}) {
  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
  })
}

/**
 * Se connecte au compte de démonstration, en le créant si besoin.
 *
 * @returns {Promise<string>} Le cookie de session à joindre aux requêtes suivantes.
 */
async function signIn() {
  const body = JSON.stringify(account)
  let response = await call('/api/auth/register', '', { method: 'POST', body })
  if (response.status === 409) {
    response = await call('/api/auth/login', '', { method: 'POST', body })
  }
  if (!response.ok) throw new Error(`Connexion impossible (${response.status}) : ${await response.text()}`)

  const cookie = response.headers.getSetCookie().map((line) => line.split(';')[0]).join('; ')
  if (!cookie) throw new Error('Le serveur n\'a pas renvoyé de cookie de session.')
  return cookie
}

/** Lit les titres déjà présents dans le compte (la liste est paginée). */
async function existingTitles(cookie) {
  const titles = new Set()
  for (let page = 1; ; page++) {
    const response = await call(`/api/recipes?page=${page}&pageSize=100`, cookie)
    if (!response.ok) throw new Error(`Lecture impossible (${response.status})`)
    const { items, total } = await response.json()
    for (const item of items) titles.add(item.title)
    if (page * 100 >= total) return titles
  }
}

/** Ajoute chaque recette d'exemple qui n'existe pas encore, puis affiche le bilan. */
async function main() {
  const cookie = await signIn()
  const known = await existingTitles(cookie)
  let added = 0

  for (const recipe of recipes) {
    if (known.has(recipe.title)) {
      console.log(`déjà présente : ${recipe.title}`)
      continue
    }
    const response = await call('/api/recipes', cookie, { method: 'POST', body: JSON.stringify(recipe) })
    if (!response.ok) {
      throw new Error(`Refus pour « ${recipe.title} » (${response.status}) : ${await response.text()}`)
    }
    added++
    console.log(`ajoutée : ${recipe.title}`)
  }

  console.log(`\n${added} recette(s) ajoutée(s), ${recipes.length - added} déjà présente(s).`)
  console.log(`Compte : ${account.email} / ${account.password}`)
}

main().catch((error) => {
  const unreachable = error instanceof TypeError
  console.error(
    unreachable
      ? `Le serveur ne répond pas sur ${baseUrl}. Lancez d’abord « npm run dev ».`
      : error.message,
  )
  process.exit(1)
})
