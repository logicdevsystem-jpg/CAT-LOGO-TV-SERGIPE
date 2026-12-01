// ============================================================
// vite.config.ts — Configuração do servidor de desenvolvimento
// ============================================================

// BLOCO 1: Importações
// O plugin do React faz o Vite entender o código React (.tsx).
// O defineConfig ajuda o editor a avisar se algo estiver errado.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// BLOCO 2: Configuração
// https://vite.dev/config/
export default defineConfig({
  // Ativa o suporte ao React
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },

  // BLOCO 3: Servidor de desenvolvimento (só vale no seu computador)
  server: {
    // Encaminha os pedidos que começam com "/api" para o backend
    // que já está publicado na Vercel. Assim, no seu computador,
    // os cartões conseguem ler as pastas do Google Drive.
    // Isso NÃO afeta o site publicado, que já tem o próprio /api.
    proxy: {
      '/api': {
        target: 'https://catalogo-grupo-sergipe.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },

  preview: {
    proxy: {
      '/api': {
        target: 'https://catalogo-grupo-sergipe.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})