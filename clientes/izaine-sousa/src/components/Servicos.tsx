import { useState } from 'react'
import { useServicos } from '../lib/hooks'
import { formatarPreco, type Categoria } from '../lib/types'

const CATEGORIAS: { valor: Categoria | 'todas'; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todos' },
  { valor: 'cilios', rotulo: 'Cílios' },
  { valor: 'sobrancelhas', rotulo: 'Sobrancelhas' },
  { valor: 'outros', rotulo: 'Outros' },
]

export default function Servicos() {
  const { servicos, carregando, erro } = useServicos()
  const [filtro, setFiltro] = useState<Categoria | 'todas'>('todas')

  const visiveis =
    filtro === 'todas' ? servicos : servicos.filter((s) => s.categoria === filtro)

  return (
    <section className="section" id="servicos">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Serviços e valores</span>
          <h2 className="section-title">Escolha o seu tratamento</h2>
          <p className="section-desc">
            Conheça os procedimentos e escolha o que mais combina com você.
          </p>
        </div>

        <div className="filtros" role="tablist">
          {CATEGORIAS.map((c) => (
            <button
              key={c.valor}
              role="tab"
              aria-selected={filtro === c.valor}
              className={`filtro ${filtro === c.valor ? 'filtro-ativo' : ''}`}
              onClick={() => setFiltro(c.valor)}
            >
              {c.rotulo}
            </button>
          ))}
        </div>

        {carregando && <p className="carregando">Carregando serviços…</p>}
        {erro && <p className="alerta alerta-erro">{erro}</p>}

        <div className="servicos-grid">
          {visiveis.map((s) => (
            <article key={s.id} className="servico-card">
              <span className="servico-categoria">
                {CATEGORIAS.find((c) => c.valor === s.categoria)?.rotulo}
              </span>
              <h3>{s.nome}</h3>
              {s.descricao && <p className="servico-desc">{s.descricao}</p>}
              <div className="servico-precos">
                <div className="preco-linha">
                  <span>Aplicação</span>
                  <strong>{formatarPreco(s.preco_aplicacao)}</strong>
                </div>
                {s.permite_manutencao && s.preco_manutencao != null && (
                  <div className="preco-linha preco-secundario">
                    <span>Manutenção</span>
                    <strong>{formatarPreco(s.preco_manutencao)}</strong>
                  </div>
                )}
              </div>
              <a
                href="#agendar"
                className="btn btn-outline-dark servico-agendar"
                aria-label={`Agendar ${s.nome}`}
              >
                Agendar
              </a>
            </article>
          ))}
        </div>

        <p className="servicos-nota">
          A manutenção só é recomendada até 20 dias após a aplicação e pode ser
          feita no máximo duas vezes — depois disso, é necessário novo
          agendamento de aplicação.
        </p>
      </div>
    </section>
  )
}
