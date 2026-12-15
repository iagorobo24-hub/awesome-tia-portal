import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { BASE_PATH } from './src/lib/paths.js';
import baseUrlIntegration from './src/lib/base-url-integration.js';

export default defineConfig({
  // Ruta base para GitHub Pages bajo /awesome-tia-portal/
  site: 'https://iagorobo24-hub.github.io/awesome-tia-portal/',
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
      // Navegación de Starlight
      sidebar: [
        {
          label: 'Inicio',
          link: '/',
        },
        {
          label: 'Biblioteca',
          items: [
            {
              label: 'UDTs',
              link: '/biblioteca/udt/',
            },
            {
              label: 'FB / FC',
              link: '/biblioteca/fb-fc/',
            },
            {
              label: 'OB',
              link: '/biblioteca/ob/',
            },
            {
              label: 'HMI',
              link: '/biblioteca/hmi/',
            },
            {
              label: 'Plantillas de proyecto',
              link: '/biblioteca/plantillas/',
            },
          ],
        },
        {
          label: 'Aprender',
          items: [
            {
              label: 'Ruta principiante',
              link: '/aprender/rutas/principiante/',
            },
            {
              label: 'Ruta intermedio',
              link: '/aprender/rutas/intermedio/',
            },
            {
              label: 'Ruta avanzado',
              link: '/aprender/rutas/avanzado/',
            },
          ],
        },
        {
          label: 'Tutoriales',
          link: '/tutoriales/',
        },
        {
          label: 'Demostraciones',
          link: '/demostraciones/',
        },
        {
          label: 'Herramientas',
          items: [
            {
              label: 'Snippets SCL',
              link: '/herramientas/snippets/',
            },
          ],
        },
        {
          label: 'IA y automatización',
          items: [
            {
              label: 'Guía de conexión V20',
              link: '/ia/conexion-v20/',
            },
            {
              label: 'Tutoriales',
              link: '/ia/tutoriales/',
            },
          ],
        },
        {
          label: 'Validación',
          items: [
            {
              label: 'Matriz de trazabilidad',
              link: '/validacion/matriz/',
            },
            {
              label: 'Evidencias',
              link: '/validacion/evidencias/',
            },
          ],
        },
        {
          label: 'Proyecto',
          items: [
            {
              label: 'Contribuir',
              link: '/proyecto/contribuir/',
            },
            {
              label: 'Guía de estilo',
              link: '/proyecto/estilo/',
            },
            {
              label: 'Historial de cambios',
              link: '/proyecto/changelog/',
            },
            {
              label: 'Seguridad',
              link: '/proyecto/seguridad/',
            },
          ],
        },
      ],
    }),
    baseUrlIntegration,
  ],
});
