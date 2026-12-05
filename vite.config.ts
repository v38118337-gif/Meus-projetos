import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A aplicação vive em clientes/izaine-sousa/ para manter o isolamento
// multi-clientes do monorepo; o index.html da raiz (protótipo histórico)
// permanece intacto e não faz parte do build.
export default defineConfig({
  root: 'clientes/izaine-sousa',
  plugins: [react()],
})
