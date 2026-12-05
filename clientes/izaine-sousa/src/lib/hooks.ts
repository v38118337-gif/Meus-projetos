import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Configuracoes, HorarioFuncionamento, Servico } from './types'

export function useServicos() {
  const [servicos, setServicos] = useState<Servico[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('servicos')
      .select('*')
      .eq('ativo', true)
      .order('ordem')
      .then(({ data, error }) => {
        if (error) setErro('Não foi possível carregar os serviços.')
        else setServicos((data ?? []) as Servico[])
        setCarregando(false)
      })
  }, [])

  return { servicos, carregando, erro }
}

export function useConfiguracoes() {
  const [config, setConfig] = useState<Configuracoes>({})
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    supabase
      .from('configuracoes')
      .select('chave, valor')
      .then(({ data, error }) => {
        if (!error && data) {
          const obj: Configuracoes = {}
          for (const linha of data) obj[linha.chave] = linha.valor
          setConfig(obj)
        }
        setCarregando(false)
      })
  }, [])

  return { config, carregando }
}

export function useHorarios() {
  const [horarios, setHorarios] = useState<HorarioFuncionamento[]>([])

  useEffect(() => {
    supabase
      .from('horarios_funcionamento')
      .select('*')
      .order('dia_semana')
      .then(({ data }) => {
        if (data) setHorarios(data as HorarioFuncionamento[])
      })
  }, [])

  return { horarios }
}
