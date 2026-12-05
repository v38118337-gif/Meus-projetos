import { useEffect, useState } from 'react'

// Envolve chamadas ao banco: se as credenciais não estiverem configuradas,
// devolve erro amigável em vez de quebrar a página.
export function useBancoIndisponivel(erro: unknown): string | null {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    if (erro instanceof Error && erro.message === 'supabase-indisponivel') {
      setMsg(
        'O banco de dados ainda não está conectado a este ambiente. Os dados aparecerão aqui assim que a conexão for ativada.'
      )
    } else {
      setMsg(null)
    }
  }, [erro])
  return msg
}

export function erroAmigavel(e: unknown): string {
  if (e instanceof Error && e.message === 'supabase-indisponivel') {
    return 'Banco de dados não conectado neste ambiente.'
  }
  if (e instanceof Error) return e.message
  return 'Ocorreu um erro inesperado.'
}
