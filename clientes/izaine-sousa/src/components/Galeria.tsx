import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface Foto {
  id: string
  url: string
  legenda: string | null
}

export default function Galeria() {
  const [fotos, setFotos] = useState<Foto[]>([])
  const [carregando, setCarregando] = useState(true)
  const [ampliada, setAmpliada] = useState<Foto | null>(null)

  useEffect(() => {
    supabase
      .from('galeria')
      .select('id, url, legenda')
      .eq('ativo', true)
      .order('ordem')
      .then(({ data }) => {
        if (data) setFotos(data as Foto[])
        setCarregando(false)
      })
  }, [])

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
          <span className="section-eyebrow">Galeria</span>
          <h2 className="section-title">Trabalhos e espaço</h2>
          <p className="section-desc">
            Um pouco do nosso estúdio e dos resultados do nosso trabalho.
          </p>
        </div>

        {carregando && <p className="carregando">Carregando galeria…</p>}

        {!carregando && fotos.length === 0 && (
          <p className="galeria-vazia">
            As fotos estarão disponíveis em breve.
          </p>
        )}

        <div className="galeria-grid">
          {fotos.map((f) => (
            <button
              key={f.id}
              className="galeria-item"
              onClick={() => setAmpliada(f)}
              aria-label={f.legenda ?? 'Ampliar foto'}
            >
              <img src={f.url} alt={f.legenda ?? 'Foto do estúdio'} loading="lazy" />
            </button>
          ))}
        </div>
      </div>

      {ampliada && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setAmpliada(null)}
        >
          <img src={ampliada.url} alt={ampliada.legenda ?? 'Foto ampliada'} />
          {ampliada.legenda && <p>{ampliada.legenda}</p>}
        </div>
      )}
    </section>
  )
}
