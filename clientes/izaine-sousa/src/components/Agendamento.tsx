import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useServicos } from '../lib/hooks'
import {
  formatarPreco,
  type AgendamentoResultado,
  type Servico,
  type SlotInfo,
  type TipoAgendamento,
} from '../lib/types'

function datasProximas(): Date[] {
  const hoje = new Date()
  const lista: Date[] = []
  for (let i = 1; lista.length < 14 && i <= 30; i++) {
    const d = new Date(hoje)
    d.setDate(hoje.getDate() + i)
    lista.push(d)
  }
  return lista
}

function dataLocal(d: Date): string {
  const ano = d.getFullYear()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function toLocalISO(d: Date, hora: string): string {
  const [h, m] = hora.split(':')
  const dt = new Date(d)
  dt.setHours(Number(h), Number(m), 0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}:00`
}

type Etapa = 'servico' | 'horario' | 'dados' | 'confirmado'

export default function Agendamento() {
  const { servicos, carregando, erro } = useServicos()
  const [etapa, setEtapa] = useState<Etapa>('servico')
  const [servico, setServico] = useState<Servico | null>(null)
  const [tipo, setTipo] = useState<TipoAgendamento>('aplicacao')
  const [dia, setDia] = useState<Date | null>(null)
  const [slots, setSlots] = useState<SlotInfo | null>(null)
  const [slotCarregando, setSlotCarregando] = useState(false)
  const [hora, setHora] = useState<string | null>(null)
  const [nome, setNome] = useState('')
  const [whats, setWhats] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [aceitouRegras, setAceitouRegras] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState<string | null>(null)
  const [resultado, setResultado] = useState<AgendamentoResultado | null>(null)

  const datas = useMemo(datasProximas, [])

  const preco = servico
    ? tipo === 'manutencao'
      ? servico.preco_manutencao
      : servico.preco_aplicacao
    : null

  async function escolherServico(s: Servico, t: TipoAgendamento) {
    setServico(s)
    setTipo(t)
    setEtapa('horario')
  }

  async function escolherDia(d: Date) {
    if (!servico) return
    setDia(d)
    setHora(null)
    setSlotCarregando(true)
    const { data, error } = await supabase.rpc('horarios_livres', {
      p_servico_id: servico.id,
      p_tipo: tipo,
      p_data: dataLocal(d),
    })
    if (error) setSlots({ livres: [], aberto: false })
    else setSlots(data as SlotInfo)
    setSlotCarregando(false)
  }

  async function enviar() {
    if (!servico || !dia || !hora) return
    setEnviando(true)
    setErroEnvio(null)
    const { data, error } = await supabase.rpc('criar_agendamento', {
      p_servico_id: servico.id,
      p_tipo: tipo,
      p_cliente_nome: nome.trim(),
      p_cliente_whatsapp: whats.replace(/\D/g, ''),
      p_inicia_em: toLocalISO(dia, hora),
      p_observacoes: observacoes.trim() || null,
    })
    setEnviando(false)
    if (error) {
      setErroEnvio(error.message)
      return
    }
    setResultado(data as AgendamentoResultado)
    setEtapa('confirmado')
  }

  function reiniciar() {
    setEtapa('servico')
    setServico(null)
    setDia(null)
    setHora(null)
    setSlots(null)
    setNome('')
    setWhats('')
    setObservacoes('')
    setAceitouRegras(false)
    setResultado(null)
    setErroEnvio(null)
  }

  return (
    <section className="section section-agendamento" id="agendar">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Agendamento online</span>
          <h2 className="section-title">Reserve o seu horário</h2>
          <p className="section-desc">
            Escolha o serviço, o dia e o horário. A reserva fica pendente até a
            confirmação da profissional.
          </p>
        </div>

        <div className="agendamento-card">
          {etapa === 'servico' && (
            <>
              {carregando && <p className="carregando">Carregando…</p>}
              {erro && <p className="alerta alerta-erro">{erro}</p>}
              <ol className="agenda-passos">
                {servicos.map((s) => (
                  <li key={s.id} className="agenda-servico">
                    <div>
                      <h3>{s.nome}</h3>
                      <div className="agenda-opcoes">
                        <button
                          className="opcao"
                          onClick={() => escolherServico(s, 'aplicacao')}
                        >
                          Aplicação · {formatarPreco(s.preco_aplicacao)}
                          <span>{s.duracao_aplicacao_min} min</span>
                        </button>
                        {s.permite_manutencao && s.preco_manutencao != null && (
                          <button
                            className="opcao opcao-secundaria"
                            onClick={() => escolherServico(s, 'manutencao')}
                          >
                            Manutenção · {formatarPreco(s.preco_manutencao)}
                            <span>{s.duracao_manutencao_min} min</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}

          {etapa === 'horario' && servico && (
            <>
              <button className="voltar" onClick={() => setEtapa('servico')}>
                ← Trocar serviço
              </button>
              <h3 className="agenda-titulo">{servico.nome}</h3>
              <p className="agenda-subtitulo">
                {tipo === 'aplicacao' ? 'Aplicação' : 'Manutenção'} ·{' '}
                {formatarPreco(preco ?? 0)}
              </p>

              <div className="agenda-dias">
                {datas.map((d) => (
                  <button
                    key={dataLocal(d)}
                    className={`dia ${dia && dataLocal(dia) === dataLocal(d) ? 'dia-ativo' : ''}`}
                    onClick={() => escolherDia(d)}
                  >
                    <span>
                      {d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}
                    </span>
                    <strong>{d.getDate()}</strong>
                  </button>
                ))}
              </div>

              {slotCarregando && <p className="carregando">Buscando horários…</p>}

              {slots && !slotCarregando && (
                <>
                  {slots.livres.length === 0 ? (
                    <p className="carregando">
                      {slots.bloqueado
                        ? 'Este dia está fechado para agendamentos.'
                        : 'Não há horários livres neste dia. Escolha outra data.'}
                    </p>
                  ) : (
                    <div className="agenda-horarios">
                      {slots.livres.map((h) => (
                        <button
                          key={h}
                          className={`horario ${hora === h ? 'horario-ativo' : ''}`}
                          onClick={() => setHora(h)}
                        >
                          {h.slice(0, 5)}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    className="btn btn-primary agenda-continuar"
                    disabled={!hora}
                    onClick={() => hora && setEtapa('dados')}
                  >
                    Continuar
                  </button>
                </>
              )}
            </>
          )}

          {etapa === 'dados' && servico && dia && hora && (
            <form
              className="agenda-form"
              onSubmit={(e) => {
                e.preventDefault()
                enviar()
              }}
            >
              <button
                type="button"
                className="voltar"
                onClick={() => setEtapa('horario')}
              >
                ← Trocar horário
              </button>
              <h3 className="agenda-titulo">Seus dados</h3>
              <p className="agenda-subtitulo">
                {servico.nome} ({tipo === 'aplicacao' ? 'aplicação' : 'manutenção'}) ·{' '}
                {dia.toLocaleDateString('pt-BR')} às {hora.slice(0, 5)} ·{' '}
                {formatarPreco(preco ?? 0)}
              </p>

              <div className="form-field">
                <label htmlFor="ag-nome">Nome completo</label>
                <input
                  id="ag-nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  minLength={2}
                  autoComplete="name"
                />
              </div>
              <div className="form-field">
                <label htmlFor="ag-whats">WhatsApp (com DDD)</label>
                <input
                  id="ag-whats"
                  value={whats}
                  onChange={(e) => setWhats(e.target.value)}
                  required
                  inputMode="tel"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="form-field">
                <label htmlFor="ag-obs">Observações (opcional)</label>
                <textarea
                  id="ag-obs"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={3}
                />
              </div>

              <label className="agenda-regras-check">
                <input
                  type="checkbox"
                  checked={aceitouRegras}
                  onChange={(e) => setAceitouRegras(e.target.checked)}
                  required
                />
                <span>
                  Li e aceito as{' '}
                  <a href="#regras" target="_blank" rel="noopener noreferrer">
                    regras de atendimento
                  </a>
                  , incluindo a tolerância de atraso de 10 minutos e as
                  condições de manutenção.
                </span>
              </label>

              {erroEnvio && <p className="alerta alerta-erro">{erroEnvio}</p>}

              <button
                type="submit"
                className="btn btn-primary btn-bloco"
                disabled={enviando || !aceitouRegras}
              >
                {enviando ? 'Enviando…' : 'Confirmar reserva'}
              </button>
              <p className="agenda-nota">
                Sua reserva ficará <strong>pendente</strong> até a confirmação da
                profissional pelo WhatsApp.
              </p>
            </form>
          )}

          {etapa === 'confirmado' && resultado && (
            <div className="agenda-sucesso">
              <span className="sucesso-icone" aria-hidden>
                ✓
              </span>
              <h3>Solicitação enviada!</h3>
              <p>
                Sua reserva está <strong>pendente de confirmação</strong>. Você
                receberá a confirmação pelo WhatsApp.
              </p>
              <p className="sucesso-detalhe">
                Data: {new Date(resultado.inicia_em).toLocaleDateString('pt-BR')}{' '}
                às{' '}
                {new Date(resultado.inicia_em).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                · Duração: {resultado.duracao_min} min ·{' '}
                {formatarPreco(resultado.preco_centavos)}
              </p>
              <button className="btn btn-outline-dark" onClick={reiniciar}>
                Fazer novo agendamento
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
