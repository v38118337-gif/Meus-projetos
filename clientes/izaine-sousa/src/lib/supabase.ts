import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Inicialização tolerante: sem as credenciais, a aplicação renderiza com os
// dados em modo indisponível em vez de quebrar por inteiro. As credenciais
// são injetadas pelo Bolt quando o banco está conectado ao projeto.
let cliente: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (cliente) return cliente
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!url || !chave) {
    throw new Error('supabase-indisponivel')
  }
  cliente = createClient(url, chave)
  return cliente
}

// Alias para manter a leitura simples nos componentes.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_alvo, prop, receptor) {
    const c = getSupabase()
    const valor = Reflect.get(c as unknown as object, prop, receptor)
    return typeof valor === 'function' ? valor.bind(c) : valor
  },
})
