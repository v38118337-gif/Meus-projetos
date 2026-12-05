import { useState } from 'react'
import { supabase } from './supabase'
import { erroAmigavel } from './seguranca'

// O acesso ao painel é validado no banco: as políticas RLS das tabelas de
// gestão só permitem operações para quem está cadastrado em admin_users.
export async function signIn(email: string, senha: string): Promise<string | null> {
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    })
    if (error) return 'E-mail ou senha incorretos.'

    // Confirma que a conta tem papel de admin (checagem real vem do banco).
    const { data, error: erroAdmin } = await supabase
      .from('admin_users')
      .select('user_id')
      .maybeSingle()
    if (erroAdmin || !data) {
      await supabase.auth.signOut()
      return 'Esta conta não tem acesso de administração.'
    }
    return null
  } catch (e) {
    return erroAmigavel(e)
  }
}

export async function signOut() {
  try {
    await supabase.auth.signOut()
  } catch {
    // sessão já encerrada
  }
}
