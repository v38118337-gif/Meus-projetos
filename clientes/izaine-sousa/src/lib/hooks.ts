import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { erroAmigavel } from './seguranca'
import type { Configuracoes, HorarioFuncionamento, Servico } from './types'

export function useServicos() {
  const [servicos, setServicos] = useState<Servico[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    try {
      void Promise.resolve(
        supabase
          .from('servicos')
          .select('*')
          .eq('ativo', true)
          .order('ordem')
      ).then(({ data, error }) => {
          if (error) setErro('Não foi possível carregar os serviços.')
          else setServicos((data ?? []) as Servico[])
          setCarregando(false)
        })
        .catch((e) => {
          setErro(erroAmigavel(e))
          setCarregando(false)
        })
    } catch (e) {
      setErro(erroAmigavel(e))
      setCarregando(false)
    }
  }, [])

  return { servicos, carregando, erro }
}

export function useConfiguracoes() {
  const [config, setConfig] = useState<Configuracoes>({})
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    try {
      void Promise.resolve(
        supabase
          .from('configuracoes')
          .select('chave, valor')
      ).then(({ data, error }) => {
          if (!error && data) {
            const obj: Configuracoes = {}
            for (const linha of data) obj[linha.chave] = linha.valor
            setConfig(obj)
          }
          setCarregando(false)
        })
        .catch(() => setCarregando(false))
    } catch {
      setCarregando(false)
    }
  }, [])

  return { config, carregando }
}

export function useHorarios() {
  const [horarios, setHorarios] = useState<HorarioFuncionamento[]>([])

  useEffect(() => {
    try {
      void Promise.resolve(
        supabase
          .from('horarios_funcionamento')
          .select('*')
          .order('dia_semana')
      ).then(({ data }) => {
          if (data) setHorarios(data as HorarioFuncionamento[])
        })
        .catch(() => {})
    } catch {
      // sem conexão: fica com lista vazia
    }
  }, [])

  return { horarios }
}
