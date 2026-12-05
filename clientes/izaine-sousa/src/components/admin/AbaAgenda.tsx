import { useState } from 'react'
import { formatarPreco, type AgendamentoAdmin } from '../../lib/types'
import type { StatusAgendamento } from '../../lib/types'

interface Props {
  agendamentos: AgendamentoAdmin[]
  onStatus: (id: string, status: StatusAgendamento) => void
}

const ROTULO_STATUS: Record<StatusAgendamento, string> = {
  pendente: 'Pendente',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
  concluido: 'Concluído',
  nao_compareceu: 'Não compareceu',
}

const CORES_STATUS: Record<StatusAgendamento, string> = {
  pendente: 'st-pendente',
  confirmado: 'st-confirmado',
  cancelado: 'st-cancelado',
  concluido: 'st-concluido',
  nao_compareceu: 'st-falta',
}

function dataHora(iso: string) {
  const d = new Date(iso)
  return {
    dia: d.toLocaleDateString('pt-BR'),
    hora: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  }
}

export default function AbaAgenda({ agendamentos, onStatus }: Props) {
  const [filtro, setFiltro] = useState<StatusAgendamento | 'todos'>('todos')

  const lista =
    filtro === 'todos'
      ? agendamentos
      : agendamentos.filter((a) => a.status === filtro)

  return (
    <section>
      <h2 className="painel-titulo">Agenda</h2>

      <div className="filtros">
        {(['todos', 'pendente', 'confirmado', 'concluido', 'cancelado', 'nao_compareceu'] as const).map(
          (f) => (
            <button
              key={f}
              className={`filtro ${filtro === f ? 'filtro-ativo' : ''}`}
              onClick={() => setFiltro(f)}
            >
              {f === 'todos' ? 'Todos' : ROTULO_STATUS[f]}
            </button>
          )
        )}
      </div>

      {lista.length === 0 && (
        <p className="carregando">Nenhum agendamento neste filtro.</p>
      )}

      <div className="agenda-admin-lista">
        {lista.map((a) => {
          const { dia, hora } = dataHora(a.inicia_em)
          const fim = dataHora(a.termina_em)
          return (
            <article key={a.id} className="agenda-admin-item">
              <div className="agenda-admin-info">
                <span className={`status ${CORES_STATUS[a.status as StatusAgendamento]}`}>
                  {ROTULO_STATUS[a.status as StatusAgendamento]}
                </span>
                <h3>
                  {a.cliente_nome}{' '}
                  <span className="agenda-admin-servico">
                    · {a.servicos?.nome ?? 'Serviço'} (
                    {a.tipo === 'manutencao' ? 'manutenção' : 'aplicação'})
                  </span>
                </h3>
                <p>
                  {dia}, {hora} – {fim.hora} · {formatarPreco(a.preco_centavos)} ·
                  WhatsApp: {a.cliente_whatsapp}
                </p>
                {a.observacoes && <p className="agenda-obs">{a.observacoes}</p>}
              </div>
              <div className="agenda-admin-acoes">
                {a.status === 'pendente' && (
                  <button
                    className="btn btn-primary btn-pequeno"
                    onClick={() => onStatus(a.id, 'confirmado')}
                  >
                    Confirmar
                  </button>
                )}
                {(a.status === 'pendente' || a.status === 'confirmado') && (
                  <>
                    <button
                      className="btn btn-outline-dark btn-pequeno"
                      onClick={() => onStatus(a.id, 'concluido')}
                    >
                      Concluir
                    </button>
                    <button
                      className="btn btn-outline-dark btn-pequeno"
                      onClick={() => onStatus(a.id, 'cancelado')}
                    >
                      Cancelar
                    </button>
                    <button
                      className="btn btn-outline-dark btn-pequeno"
                      onClick={() => onStatus(a.id, 'nao_compareceu')}
                    >
                      Não compareceu
                    </button>
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
