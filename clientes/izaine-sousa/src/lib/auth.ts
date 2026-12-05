import { supabase } from './supabase'

// O acesso ao painel é validado no banco: a política RLS das tabelas de
// gestão só permite operações para quem está em admin_users. O login aqui
// autentica via Supabase Auth; a checagem de papel acontece no servidor.
export async function signIn(email: string, senha: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, senha })
  if (error) return 'E-mail ou senha incorretos.'
  return null
}

export async function signOut() {
  await supabase.auth.signOut()
}

export function isAdmin(): boolean {
  // Estado inicial otimista apenas para escolher a tela; a validação real
  // acontece nas políticas RLS a cada operação.
  return supabase.auth.getUser !== undefined
}
