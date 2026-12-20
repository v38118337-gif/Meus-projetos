import { obterTexto, type ConteudoSite } from '../lib/siteContent'

interface Props { regras?: string[]; conteudo?: ConteudoSite }

const REGRAS_PADRAO = [
  'O atendimento dura aproximadamente 3 horas, dependendo da técnica e da quantidade de fios.',
  'Venha confortável e sem compromissos próximos ao horário.',
  'Para manter o ambiente calmo, evite vir com acompanhantes.',
  'Tolerância de atraso: 10 minutos.',
  'A manutenção só pode ser feita até duas vezes; depois, é necessária nova aplicação.',
  'Se menos de 50% dos fios estiverem aptos para manutenção, será cobrada nova aplicação mesmo dentro do prazo.',
]
const PAGAMENTOS_PADRAO = ['PIX', 'Cartão de crédito (há taxa da maquininha)', 'Cartão de débito (há taxa da maquininha)']

export default function Regras({ regras, conteudo }: Props) {
  const lista = regras && regras.length > 0 ? regras : REGRAS_PADRAO
  return (
    <section className="section" id="regras">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">{obterTexto(conteudo, 'regras', 'etiqueta', 'Para uma boa experiência')}</span>
          <h2 className="section-title">{obterTexto(conteudo, 'regras', 'titulo', 'Regras de atendimento')}</h2>
          <p className="section-desc">{obterTexto(conteudo, 'regras', 'descricao', 'Combinados simples que garantem um momento tranquilo para você e para as demais clientes.')}</p>
        </div>
        <div className="regras-grid">
          <ul className="regras-lista">
            {lista.map((r, i) => <li key={i}><span className="regra-numero">{String(i + 1).padStart(2, '0')}</span><p>{r}</p></li>)}
          </ul>
          <aside className="regras-pagamentos">
            <h3>{obterTexto(conteudo, 'regras', 'pagamentosTitulo', 'Formas de pagamento')}</h3>
            <ul>{PAGAMENTOS_PADRAO.map((p, i) => <li key={i}>{p}</li>)}</ul>
            <p className="regras-pagamentos-nota">{obterTexto(conteudo, 'regras', 'pagamentosNota', 'A taxa da maquininha no crédito e no débito é informada no local, antes do pagamento.')}</p>
          </aside>
        </div>
      </div>
    </section>
  )
}
