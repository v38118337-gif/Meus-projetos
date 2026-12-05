import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { DIAS_SEMANA, type Configuracoes, type HorarioFuncionamento } from '../../lib/types'

interface Props {
  config: Configuracoes
  horarios: HorarioFuncionamento[]
  onRecarregar: () => Promise<void>
}

export default function AbaConteudo({ config, horarios, onRecarregar }: Props) {
  const [erro, setErro] = useState<string | null>(null)
  const [salvo, setSalvo] = useState(false)
  const [whats, setWhats] = useState(config.whatsapp?.numero ?? '')
  const [instagram, setInstagram] = useState(config.instagram ?? '')
  const [endereco, setEndereco] = useState(
    config.endereco
      ? `${config.endereco.rua}|${config.endereco.bairro}|${config.endereco.cidade}|${config.endereco.cep}`
      : '|||'
  )
  const [regrasTexto, setRegrasTexto] = useState(
    (config.regras_atendimento ?? []).join('\n')
  )
  const [novoDepoimento, setNovoDepoimento] = useState({ autor: '', texto: '', nota: 5 })
  const [novaFotoUrl, setNovaFotoUrl] = useState('')

  async function salvarConfig(chave: string, valor: unknown) {
    const { error } = await supabase
      .from('configuracoes')
      .upsert({ chave, valor })
    if (error) {
      setErro('Erro ao salvar: ' + error.message)
      return false
    }
    setSalvo(true)
    setErro(null)
    return true
  }

  async function salvarTudo() {
    setSalvo(false)
    const [rua, bairro, cidade, cep] = endereco.split('|')
    const okWhats = await salvarConfig('whatsapp', {
      numero: whats.replace(/\D/g, ''),
      pendente_confirmacao: true,
    })
    if (!okWhats) return
    await salvarConfig('instagram', instagram)
    await salvarConfig('endereco', { rua, bairro, cidade, cep })
    await salvarConfig(
      'regras_atendimento',
      regrasTexto.split('\n').map((r) => r.trim()).filter(Boolean)
    )
    await onRecarregar()
  }

  async function salvarHorario(dia: number, campo: 'aberto' | 'hora_inicio' | 'hora_fim', valor: string | boolean) {
    const atual = horarios.find((h) => h.dia_semana === dia)
    if (!atual) return
    const { error } = await supabase
      .from('horarios_funcionamento')
      .update({ [campo]: valor })
      .eq('dia_semana', dia)
    if (error) setErro('Erro ao salvar horário: ' + error.message)
    else await onRecarregar()
  }

  async function adicionarDepoimento(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('depoimentos').insert({
      autor: novoDepoimento.autor.trim(),
      texto: novoDepoimento.texto.trim(),
      nota: novoDepoimento.nota,
      aprovado: true,
      ordem: Date.now(),
    })
    if (error) {
      setErro('Erro ao adicionar depoimento: ' + error.message)
      return
    }
    setNovoDepoimento({ autor: '', texto: '', nota: 5 })
    setSalvo(true)
    await onRecarregar()
  }

  async function adicionarFoto(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('galeria').insert({
      url: novaFotoUrl.trim(),
      ordem: Date.now(),
      ativo: true,
    })
    if (error) {
      setErro('Erro ao adicionar foto: ' + error.message)
      return
    }
    setNovaFotoUrl('')
    setSalvo(true)
    await onRecarregar()
  }

  return (
    <section>
      <h2 className="painel-titulo">Conteúdo e regras</h2>
      {erro && <p className="alerta alerta-erro">{erro}</p>}
      {salvo && <p className="alerta alerta-sucesso">Alterações salvas com sucesso.</p>}

      <div className="conteudo-grid">
        <div className="conteudo-bloco">
          <h3>Contato e endereço</h3>
          <div className="form-field">
            <label>WhatsApp (somente números, com DDD)</label>
            <input
              value={whats}
              onChange={(e) => setWhats(e.target.value)}
              inputMode="tel"
            />
          </div>
          <div className="form-field">
            <label>Instagram</label>
            <input value={instagram} onChange={(e) => setInstagram(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Endereço (rua | bairro | cidade | CEP)</label>
            <input value={endereco} onChange={(e) => setEndereco(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Regras de atendimento (uma por linha)</label>
            <textarea
              value={regrasTexto}
              onChange={(e) => setRegrasTexto(e.target.value)}
              rows={8}
            />
          </div>
          <button className="btn btn-primary" onClick={salvarTudo}>
            Salvar conteúdo
          </button>
        </div>

        <div className="conteudo-bloco">
          <h3>Horários de funcionamento</h3>
          {horarios.map((h) => (
            <div key={h.dia_semana} className="horario-admin-linha">
              <strong>{DIAS_SEMANA[h.dia_semana]}</strong>
              <label>
                <input
                  type="checkbox"
                  checked={h.aberto}
                  onChange={(e) => salvarHorario(h.dia_semana, 'aberto', e.target.checked)}
                />
                Aberto
              </label>
              {h.aberto && (
                <>
                  <input
                    type="time"
                    value={h.hora_inicio}
                    onChange={(e) => salvarHorario(h.dia_semana, 'hora_inicio', e.target.value)}
                  />
                  <input
                    type="time"
                    value={h.hora_fim}
                    onChange={(e) => salvarHorario(h.dia_semana, 'hora_fim', e.target.value)}
                  />
                </>
              )}
            </div>
          ))}

          <h3 className="conteudo-secao">Novo depoimento</h3>
          <form onSubmit={adicionarDepoimento} className="form-inline">
            <input
              placeholder="Nome da cliente"
              value={novoDepoimento.autor}
              onChange={(e) => setNovoDepoimento({ ...novoDepoimento, autor: e.target.value })}
              required
            />
            <textarea
              placeholder="Texto do depoimento"
              value={novoDepoimento.texto}
              onChange={(e) => setNovoDepoimento({ ...novoDepoimento, texto: e.target.value })}
              required
            />
            <select
              value={novoDepoimento.nota}
              onChange={(e) =>
                setNovoDepoimento({ ...novoDepoimento, nota: Number(e.target.value) })
              }
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} estrelas
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary btn-pequeno">
              Adicionar
            </button>
          </form>

          <h3 className="conteudo-secao">Nova foto da galeria (URL)</h3>
          <form onSubmit={adicionarFoto} className="form-inline">
            <input
              placeholder="https://…"
              value={novaFotoUrl}
              onChange={(e) => setNovaFotoUrl(e.target.value)}
              type="url"
              required
            />
            <button type="submit" className="btn btn-primary btn-pequeno">
              Adicionar
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
