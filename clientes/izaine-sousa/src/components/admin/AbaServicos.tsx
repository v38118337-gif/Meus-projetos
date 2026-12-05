import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { formatarPreco, type Servico } from '../../lib/types'

interface Props {
  servicos: Servico[]
  onRecarregar: () => Promise<void>
}

export default function AbaServicos({ servicos, onRecarregar }: Props) {
  const [editando, setEditando] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  const [form, setForm] = useState({
    preco_aplicacao: '',
    preco_manutencao: '',
    duracao_aplicacao_min: 180,
    duracao_manutencao_min: 120,
    permite_manutencao: true,
    ativo: true,
  })

  function iniciarEdicao(s: Servico) {
    setEditando(s.id)
    setForm({
      preco_aplicacao: (s.preco_aplicacao / 100).toFixed(2),
      preco_manutencao:
        s.preco_manutencao != null ? (s.preco_manutencao / 100).toFixed(2) : '',
      duracao_aplicacao_min: s.duracao_aplicacao_min,
      duracao_manutencao_min: s.duracao_manutencao_min ?? 120,
      permite_manutencao: s.permite_manutencao,
      ativo: s.ativo,
    })
  }

  async function salvar(s: Servico) {
    const aplicar = Math.round(parseFloat(form.preco_aplicacao.replace(',', '.')) * 100)
    const manter = form.permite_manutencao
      ? Math.round(parseFloat((form.preco_manutencao || '0').replace(',', '.')) * 100)
      : null
    if (Number.isNaN(aplicar) || aplicar < 0) {
      setErro('Preço de aplicação inválido.')
      return
    }
    setSalvando(true)
    const { error } = await supabase
      .from('servicos')
      .update({
        preco_aplicacao: aplicar,
        preco_manutencao: manter,
        duracao_aplicacao_min: form.duracao_aplicacao_min,
        duracao_manutencao_min: form.permite_manutencao ? form.duracao_manutencao_min : null,
        permite_manutencao: form.permite_manutencao,
        ativo: form.ativo,
      })
      .eq('id', s.id)
    setSalvando(false)
    if (error) {
      setErro('Erro ao salvar: ' + error.message)
      return
    }
    setEditando(null)
    setErro(null)
    await onRecarregar()
  }

  return (
    <section>
      <h2 className="painel-titulo">Serviços e preços</h2>
      {erro && <p className="alerta alerta-erro">{erro}</p>}

      <div className="servicos-admin-lista">
        {servicos.map((s) => (
          <article key={s.id} className="servico-admin-item">
            {editando === s.id ? (
              <div className="servico-admin-editar">
                <h3>{s.nome}</h3>
                <div className="editar-linha">
                  <label>
                    Preço aplicação (R$)
                    <input
                      value={form.preco_aplicacao}
                      onChange={(e) =>
                        setForm({ ...form, preco_aplicacao: e.target.value })
                      }
                      inputMode="decimal"
                    />
                  </label>
                  <label>
                    Preço manutenção (R$)
                    <input
                      value={form.preco_manutencao}
                      onChange={(e) =>
                        setForm({ ...form, preco_manutencao: e.target.value })
                      }
                      inputMode="decimal"
                      disabled={!form.permite_manutencao}
                    />
                  </label>
                  <label>
                    Duração aplicação (min)
                    <input
                      type="number"
                      min={5}
                      value={form.duracao_aplicacao_min}
                      onChange={(e) =>
                        setForm({ ...form, duracao_aplicacao_min: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Duração manutenção (min)
                    <input
                      type="number"
                      min={5}
                      value={form.duracao_manutencao_min}
                      onChange={(e) =>
                        setForm({ ...form, duracao_manutencao_min: Number(e.target.value) })
                      }
                      disabled={!form.permite_manutencao}
                    />
                  </label>
                </div>
                <div className="editar-linha editar-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={form.permite_manutencao}
                      onChange={(e) =>
                        setForm({ ...form, permite_manutencao: e.target.checked })
                      }
                    />
                    Oferece manutenção
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={form.ativo}
                      onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                    />
                    Serviço ativo
                  </label>
                </div>
                <div className="editar-acoes">
                  <button
                    className="btn btn-primary btn-pequeno"
                    disabled={salvando}
                    onClick={() => salvar(s)}
                  >
                    {salvando ? 'Salvando…' : 'Salvar'}
                  </button>
                  <button
                    className="btn btn-outline-dark btn-pequeno"
                    onClick={() => setEditando(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="servico-admin-linha">
                <div>
                  <h3>
                    {s.nome} {!s.ativo && <span className="tag-inativo">inativo</span>}
                  </h3>
                  <p>
                    Aplicação: {formatarPreco(s.preco_aplicacao)} ·{' '}
                    {s.permite_manutencao && s.preco_manutencao != null
                      ? `Manutenção: ${formatarPreco(s.preco_manutencao)}`
                      : 'Sem manutenção'}{' '}
                    · {s.duracao_aplicacao_min} min
                  </p>
                </div>
                <button
                  className="btn btn-outline-dark btn-pequeno"
                  onClick={() => iniciarEdicao(s)}
                >
                  Editar
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
