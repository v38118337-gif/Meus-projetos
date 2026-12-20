import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { obterTexto, type ConteudoSite } from '../lib/siteContent'

interface Depoimento { id: string; autor: string; texto: string; nota: number | null }
interface Props { conteudo?: ConteudoSite }

export default function Depoimentos({ conteudo }: Props) {
  const [depoimentos, setDepoimentos] = useState<Depoimento[]>([])
  const [carregando, setCarregando] = useState(true)
  useEffect(() => {
    supabase.from('depoimentos').select('id, autor, texto, nota').eq('aprovado', true).order('ordem')
      .then(({ data }) => { if (data) setDepoimentos(data as Depoimento[]); setCarregando(false) })
  }, [])
  return (
    <section className="section section-alt" id="depoimentos">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">{obterTexto(conteudo, 'depoimentos', 'etiqueta', 'Depoimentos')}</span>
          <h2 className="section-title">{obterTexto(conteudo, 'depoimentos', 'titulo', 'O que dizem as clientes')}</h2>
        </div>
        {carregando && <p className="carregando">Carregando depoimentos…</p>}
        {!carregando && depoimentos.length === 0 && <p className="carregando">{obterTexto(conteudo, 'depoimentos', 'vazio', 'Depoimentos serão publicados aqui após autorização das clientes.')}</p>}
        <div className="depoimentos-grid">
          {depoimentos.map((d) => <figure key={d.id} className="depoimento-card">
            {d.nota != null && <span className="depoimento-nota" aria-label={`${d.nota} de 5`}>{'★'.repeat(d.nota)}{'☆'.repeat(5 - d.nota)}</span>}
            <blockquote>{d.texto}</blockquote><figcaption>{d.autor}</figcaption>
          </figure>)}
        </div>
      </div>
    </section>
  )
}
