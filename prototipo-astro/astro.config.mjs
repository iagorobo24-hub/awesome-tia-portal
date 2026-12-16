import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { BASE_PATH, SITE_URL } from './src/lib/paths.js';
import baseUrlIntegration from './src/lib/base-url-integration.js';
import { NAV_GROUPS } from './src/lib/routes.ts';

export default defineConfig({
  // Ruta base para GitHub Pages bajo /awesome-tia-portal/
  site: SITE_URL,
  base: BASE_PATH,
  // Vite records license text for dependencies actually bundled by the client build.
  vite: { build: { license: { fileName: 'THIRD-PARTY-BUNDLED.txt' } } },
  integrations: [
    starlight({
      title: 'Awesome TIA Portal',
      description: 'Biblioteca curada de piezas reutilizables para Siemens TIA Portal V20',
      logo: {
        src: './src/assets/logo.svg',
        alt: 'Awesome TIA Portal',
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/iagorobo24-hub/awesome-tia-portal' }],
      customCss: ['./src/css/custom.css'],
      // La página 404 propia (src/pages/404.astro) sustituye a la de Starlight
      // para evitar la colisión de rutas "/404" reportada por el router.
      disable404Route: true,
      // El postbuild indexa HTML en orden estable mediante la API fijada de Pagefind.
      pagefind: false,
      // Configuración de Starlight para multilingüe (español por defecto)
      defaultLocale: 'es',
      locales: {
        es: {
          label: 'Español',
          lang: 'es',
        },
        en: {
          label: 'English',
          lang: 'en',
        },
      },
      // Misma jerarquía que la cabecera y el menú móvil; sin rutas provisionales.
      sidebar: NAV_GROUPS.map(g => g.children.length
        ? {label:g.label,items:[{label:'Ver '+g.label,link:g.path},...g.children.map(c=>({label:c.label,link:c.path}))]}
        : {label:g.label,link:g.path}),
    }),
    baseUrlIntegration,
  ],
});
