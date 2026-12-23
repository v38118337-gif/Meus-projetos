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

    // Identifica a conta autenticada antes de consultar seu cadastro.
    // Proprietários podem visualizar vários administradores pela política RLS;
    // filtrar pelo próprio user_id evita que maybeSingle() encontre várias linhas.
    const { data: usuarioAtual, error: erroUsuario } = await supabase.auth.getUser()
    if (erroUsuario || !usuarioAtual.user) {
      await supabase.auth.signOut()
      return 'Não foi possível validar a sessão. Entre novamente.'
    }

    const { data, error: erroAdmin } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', usuarioAtual.user.id)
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
