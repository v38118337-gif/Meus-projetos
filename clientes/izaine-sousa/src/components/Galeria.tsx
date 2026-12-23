import { useEffect, useMemo, useState } from 'react'
import { useServicos } from '../lib/hooks'
import { supabase } from '../lib/supabase'
import { obterTexto, type ConteudoSite } from '../lib/siteContent'

type AbaGaleria = 'espaco' | 'servicos'
interface Foto { id: string; url: string; legenda: string }

interface Props { conteudo?: ConteudoSite }

export default function Galeria({ conteudo }: Props) {
  const { servicos, carregando } = useServicos()
  const [aba, setAba] = useState<AbaGaleria>('espaco')
  const [fotosEspaco, setFotosEspaco] = useState<Foto[]>([])
  const [carregandoEspaco, setCarregandoEspaco] = useState(true)
  const [ampliada, setAmpliada] = useState<Foto | null>(null)

  useEffect(() => {
    let ativo = true
    supabase.from('galeria').select('id, url, legenda').eq('ativo', true).order('ordem')
      .then(({ data }) => {
        if (!ativo) return
        setFotosEspaco((data ?? []).map((foto) => ({
          id: foto.id,
          url: foto.url,
          legenda: foto.legenda || 'Espaço do estúdio',
        })))
        setCarregandoEspaco(false)
      })
      .catch(() => { if (ativo) setCarregandoEspaco(false) })
    return () => { ativo = false }
  }, [])
  const fotosServicos = useMemo(() => {
    const urls = new Set<string>()
    return servicos.reduce<Foto[]>((lista, servico) => {
      const url = servico.imagem_url
      if (url && !urls.has(url)) {
        urls.add(url)
        lista.push({ id: servico.id, url, legenda: servico.nome })
      }
      return lista
    }, [])
  }, [servicos])

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAmpliada(null)
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [])

  return (
    <section className="section section-alt" id="galeria">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">{obterTexto(conteudo, 'galeria', 'etiqueta', 'Galeria')}</span>
          <h2 className="section-title">{obterTexto(conteudo, 'galeria', 'titulo', 'Trabalhos e espaço')}</h2>
          <p className="section-desc">{obterTexto(conteudo, 'galeria', 'descricao', 'Um pouco do nosso estúdio e dos resultados do nosso trabalho.')}</p>
        </div>

        <div className="galeria-abas" role="tablist" aria-label="Categorias da galeria">
          <button type="button" role="tab" aria-selected={aba === 'espaco'} className={aba === 'espaco' ? 'galeria-aba galeria-aba-ativa' : 'galeria-aba'} onClick={() => setAba('espaco')}>Espaço</button>
          <button type="button" role="tab" aria-selected={aba === 'servicos'} className={aba === 'servicos' ? 'galeria-aba galeria-aba-ativa' : 'galeria-aba'} onClick={() => setAba('servicos')}>Serviços</button>
        </div>

        {aba === 'espaco' && (
          <>
            {carregandoEspaco && <p className="carregando">Carregando fotos do espaço…</p>}
            {!carregandoEspaco && fotosEspaco.length === 0 && <p className="galeria-vazia">As fotos do espaço estarão disponíveis em breve.</p>}
            <div className="galeria-grid">
              {fotosEspaco.map((foto) => (
                <button key={foto.id} type="button" className="galeria-item" onClick={() => setAmpliada(foto)} aria-label={'Ampliar foto: ' + foto.legenda}>
                  <img src={foto.url} alt={foto.legenda} loading="lazy" />
                  <span className="galeria-legenda">{foto.legenda}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {aba === 'servicos' && (
          <>
            {carregando && <p className="carregando">Carregando fotos dos serviços…</p>}
            {!carregando && fotosServicos.length === 0 && <p className="galeria-vazia">As fotos dos serviços estarão disponíveis em breve.</p>}
            <div className="galeria-grid">
              {fotosServicos.map((foto) => (
                <button key={foto.id} type="button" className="galeria-item" onClick={() => setAmpliada(foto)} aria-label={`Ampliar foto: ${foto.legenda}`}>
                  <img src={foto.url} alt={foto.legenda} loading="lazy" />
                  <span className="galeria-legenda">{foto.legenda}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      {ampliada && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={ampliada.legenda} onClick={() => setAmpliada(null)}>
          <button type="button" className="lightbox-fechar" aria-label="Fechar imagem" onClick={() => setAmpliada(null)}>×</button>
          <img src={ampliada.url} alt={ampliada.legenda} />
          <p>{ampliada.legenda}</p>
        </div>
      )}
    </section>
  )
}
