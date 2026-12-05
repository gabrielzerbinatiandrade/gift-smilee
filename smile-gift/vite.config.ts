import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** A imagem de compartilhamento exige endereço absoluto: só entra se VITE_SITE_URL existir. */
const compartilhamento = (site?: string): Plugin => ({
  name: 'compartilhamento',
  transformIndexHtml: () => {
    if (!site) return []
    const base = site.replace(/\/$/, '')
    return [
      { tag: 'meta', attrs: { property: 'og:url', content: base + '/' }, injectTo: 'head' },
      { tag: 'meta', attrs: { property: 'og:image', content: base + '/marca/compartilhar.jpg' }, injectTo: 'head' },
      { tag: 'link', attrs: { rel: 'canonical', href: base + '/' }, injectTo: 'head' },
    ]
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), compartilhamento(loadEnv(mode, process.cwd()).VITE_SITE_URL)],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          if (id.includes('@supabase')) return 'supabase'
          if (id.includes('framer-motion') || id.includes('motion-')) return 'movimento'
          if (/node_modules\/(react|react-dom|react-router|scheduler)/.test(id)) return 'react'
        },
      },
    },
  },
}))
