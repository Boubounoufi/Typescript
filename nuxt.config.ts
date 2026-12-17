/**
 * Configuration de Nuxt.
 *
 * @see https://nuxt.com/docs/api/configuration/nuxt-config
 */
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  /** Styles globaux : polices (installées en local), puis feuille de style du carnet. */
  css: ['~/assets/css/fonts.css', '~/assets/css/main.css'],

  /**
   * Réglages de TypeScript pour l'éditeur et la vérification de types.
   * `experimentalDecorators` est exigé par class-validator et class-transformer.
   * `tsConfig` couvre le front et le back, `sharedTsConfig` le dossier `shared`.
   */
  typescript: {
    tsConfig: {
      compilerOptions: { experimentalDecorators: true },
    },
    sharedTsConfig: {
      compilerOptions: { experimentalDecorators: true },
    },
  },

  nitro: {
    /**
     * Sans ce réglage, `import 'reflect-metadata'` est supprimé du build (il n'a pas d'effet visible)
     * et class-transformer plante avec « Reflect.getMetadata is not a function ».
     */
    moduleSideEffects: ['reflect-metadata'],

    /**
     * Compilation du back : sans `experimentalDecorators`, les décorateurs sont compilés
     * avec la syntaxe standard, incompatible avec class-validator.
     */
    esbuild: {
      options: {
        tsconfigRaw: {
          compilerOptions: { experimentalDecorators: true },
        },
      },
    },
  },
})
