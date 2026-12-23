import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  type AgendamentoAdmin,
  type Configuracoes,
  type HorarioFuncionamento,
  type Servico,
  type StatusAgendamento,
} from '../../lib/types'
import AbaAgenda from './AbaAgenda'
import AbaServicos from './AbaServicos'
import AbaConteudo from './AbaConteudo'
import AbaTextosSite from './AbaTextosSite'
import AbaGaleria from './AbaGaleria'

type Aba = 'agenda' | 'servicos' | 'galeria' | 'conteudo' | 'textos'

interface Props {
  onSair: () => void
}

export default function Painel({ onSair }: Props) {
  const [aba, setAba] = useState<Aba>('agenda')
  const [agendamentos, setAgendamentos] = useState<AgendamentoAdmin[]>([])
  const [servicos, setServicos] = useState<Servico[]>([])
  const [config, setConfig] = useState<Configuracoes>({})
  const [horarios, setHorarios] = useState<HorarioFuncionamento[]>([])
  const [erro, setErro] = useState<string | null>(null)

  async function carregarTudo() {
    const [ag, sv, cf, hr] = await Promise.all([
      supabase
        .from('agendamentos')
        .select('*, servicos(nome)')
        .gte('inicia_em', new Date(Date.now() - 30 * 864e5).toISOString())
        .order('inicia_em'),
      supabase.from('servicos').select('*').order('ordem'),
      supabase.from('configuracoes').select('chave, valor'),
      supabase.from('horarios_funcionamento').select('*').order('dia_semana'),
    ])
    if (ag.error || sv.error || cf.error || hr.error) {
      setErro(
        'Não foi possível carregar os dados. Verifique se sua conta tem acesso de administração.'
      )
      return
    }
    setAgendamentos((ag.data ?? []) as unknown as AgendamentoAdmin[])
    setServicos((sv.data ?? []) as Servico[])
    const obj: Configuracoes = {}
    for (const linha of (cf.data ?? []) as { chave: string; valor: unknown }[]) {
      obj[linha.chave] = linha.valor
    }
    setConfig(obj)
    setHorarios((hr.data ?? []) as HorarioFuncionamento[])
    setErro(null)
  }

  useEffect(() => {
    carregarTudo()
  }, [])

  const resumo = useMemo(() => {
    const pendentes = agendamentos.filter((a) => a.status === 'pendente').length
    const proximos = agendamentos.filter(
      (a) =>
        (a.status === 'pendente' || a.status === 'confirmado') &&
        new Date(a.inicia_em) > new Date()
    ).length
    return { pendentes, proximos }
  }, [agendamentos])

  async function alterarStatus(id: string, status: StatusAgendamento) {
    const { error } = await supabase
      .from('agendamentos')
      .update({ status })
      .eq('id', id)
    if (error) {
      setErro('Não foi possível atualizar o agendamento: ' + error.message)
      return
    }
    setAgendamentos((lista) =>
      lista.map((a) => (a.id === id ? { ...a, status } : a))
    )
  }

  return (
    <div className="painel">
      <header className="painel-topo">
        <div>
          <span className="logo logo-footer">Izaine Sousa · Painel</span>
        </div>
        <div className="painel-topo-acoes">
          <button
            className={`aba-botao ${aba === 'agenda' ? 'aba-ativa' : ''}`}
            onClick={() => setAba('agenda')}
          >
            Agenda
          </button>
          <button
            className={`aba-botao ${aba === 'servicos' ? 'aba-ativa' : ''}`}
            onClick={() => setAba('servicos')}
          >
            Serviços e preços
          </button>
          <button
            className={`aba-botao ${aba === 'galeria' ? 'aba-ativa' : ''}`}
            onClick={() => setAba('galeria')}
          >
            Fotos do espaço
          </button>
          <button
            className={`aba-botao ${aba === 'conteudo' ? 'aba-ativa' : ''}`}
            onClick={() => setAba('conteudo')}
          >
            Conteúdo e regras
          </button>
          <button
            className={`aba-botao ${aba === 'textos' ? 'aba-ativa' : ''}`}
            onClick={() => setAba('textos')}
          >
            Editar textos do site
          </button>
          <button className="aba-botao" onClick={onSair}>
            Sair
          </button>
        </div>
      </header>

      <main className="painel-corpo container">
        {erro && <p className="alerta alerta-erro">{erro}</p>}
        <div className="painel-resumo">
          <div className="resumo-item">
            <strong>{resumo.pendentes}</strong>
            <span>agendamentos pendentes</span>
          </div>
          <div className="resumo-item">
            <strong>{resumo.proximos}</strong>
            <span>próximos atendimentos</span>
          </div>
        </div>

        {aba === 'agenda' && (
          <AbaAgenda agendamentos={agendamentos} onStatus={alterarStatus} />
        )}
        {aba === 'servicos' && (
          <AbaServicos servicos={servicos} onRecarregar={carregarTudo} />
        )}
        {aba === 'galeria' && <AbaGaleria />}
        {aba === 'textos' && (
          <AbaTextosSite conteudoAtual={config.conteudo_site} onRecarregar={carregarTudo} />
        )}
        {aba === 'conteudo' && (
          <AbaConteudo
            config={config}
            horarios={horarios}
            onRecarregar={carregarTudo}
          />
        )}
      </main>
    </div>
  )
}
