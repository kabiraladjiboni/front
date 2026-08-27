import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],

  // En dev, on fait transiter les appels API par le serveur Vite (même origine
  // que le front) pour éviter tout blocage CORS du navigateur vers le backend
  // déployé. Le front appelle "/api/v1/..." (voir BASE dans src/app/api.ts),
  // Vite relaie côté serveur vers le vrai backend — pas de CORS possible ici
  // puisque ce n'est pas une requête cross-origin depuis le navigateur.
  server: {
    proxy: {
      '/api': {
        target: 'https://benin-artisan.monkoin.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
