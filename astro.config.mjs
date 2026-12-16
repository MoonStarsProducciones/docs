// @ts-check
import react from '@astrojs/react'
import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'

import { defineConfig, fontProviders } from 'astro/config'
import starlightThemeTerminal from 'starlight-theme-terminal'

// https://astro.build/config
export default defineConfig({
  site: 'https://docs.moonlight-station.com.br',

  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      fallbacks: ['-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Roboto Mono',
      cssVariable: '--font-mono',
      fallbacks: [
        'SFMono-Regular',
        'Menlo',
        'Monaco',
        'Consolas',
        'Liberation Mono',
        'Courier New',
        'monospace',
      ],
    },
  ],

  integrations: [
    react(),
    starlight({
      plugins: [starlightThemeTerminal()],
      title: 'Moonlight Station',
      description:
        'Documentação do Moonlight Station, um fork de Space Station 14: convenções de código, diretrizes de pull request e organização da base de código.',
      customCss: ['./src/styles/globals.css'],
      locales: {
        root: { label: 'Português (Brasil)', lang: 'pt-BR' },
      },
      editLink: {
        baseUrl: 'https://github.com/MoonStarsProducciones/docs/edit/main/',
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/MoonStarsProducciones/docs',
        },
      ],
      sidebar: [
        {
          label: 'Desenvolvimento Geral',
          items: [
            {
              label: 'Informações da Base de Código',
              items: [
                {
                  label: 'Convenções',
                  slug: 'general-development/codebase-info/conventions',
                },
                {
                  label: 'Diretrizes de Pull Request',
                  slug: 'general-development/codebase-info/pull-request-guidelines',
                },
                {
                  label: 'Organização da Base de Código',
                  slug: 'general-development/codebase-info/codebase-organization',
                },
              ],
            },
          ],
        },
      ],
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
})
