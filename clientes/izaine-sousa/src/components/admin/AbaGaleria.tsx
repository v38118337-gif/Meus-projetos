import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { supabase } from '../../lib/supabase'
import {
  BUCKET_IMAGENS_SERVICOS,
  criarCaminhoImagemGaleria,
  extrairCaminhoStorage,
  validarArquivoImagem,
} from '../../lib/imagens'

interface FotoGaleria {
  id: string
  url: string
  legenda: string | null
  ordem: number
  ativo: boolean
}

export default function AbaGaleria() {
  const [fotos, setFotos] = useState<FotoGaleria[]>([])
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [legenda, setLegenda] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  async function carregarFotos() {
    setCarregando(true)
    const { data, error } = await supabase
      .from('galeria')
      .select('id, url, legenda, ordem, ativo')
      .order('ordem')
    if (error) {
      setErro('Não foi possível carregar as fotos do espaço.')
    } else {
      setFotos((data ?? []) as FotoGaleria[])
      setErro(null)
    }
    setCarregando(false)
  }

  useEffect(() => {
    void carregarFotos()
  }, [])

  async function enviarFotos(evento: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(evento.target.files ?? [])
    evento.target.value = ''
    if (!arquivos.length) return

    for (const arquivo of arquivos) {
      const mensagem = validarArquivoImagem(arquivo)
      if (mensagem) {
        setErro(`${arquivo.name}: ${mensagem}`)
        return
      }
    }

    setEnviando(true)
    setErro(null)
    setAviso(null)
    const enviados: { caminho: string; url: string; legenda: string }[] = []

    try {
      for (const [indice, arquivo] of arquivos.entries()) {
        const caminho = criarCaminhoImagemGaleria(arquivo.type)
        const { error: erroUpload } = await supabase.storage
          .from(BUCKET_IMAGENS_SERVICOS)
          .upload(caminho, arquivo, {
            contentType: arquivo.type,
            cacheControl: '3600',
            upsert: false,
          })
        if (erroUpload) throw erroUpload

        const url = supabase.storage.from(BUCKET_IMAGENS_SERVICOS).getPublicUrl(caminho).data.publicUrl
        enviados.push({
          caminho,
          url,
          legenda: arquivos.length === 1 ? legenda.trim() : arquivo.name.replace(/\.[^.]+$/, ''),
        })
      }

      const proximaOrdem = fotos.reduce((maior, foto) => Math.max(maior, foto.ordem), -1) + 1
      const { error: erroBanco } = await supabase.from('galeria').insert(
        enviados.map((foto, indice) => ({
          url: foto.url,
          legenda: foto.legenda || null,
          ordem: proximaOrdem + indice,
          ativo: true,
          original_url: foto.url,
        })),
      )
      if (erroBanco) throw erroBanco

      setLegenda('')
      await carregarFotos()
    } catch (e) {
      if (enviados.length) {
        await supabase.storage.from(BUCKET_IMAGENS_SERVICOS).remove(enviados.map((foto) => foto.caminho))
      }
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar as fotos.')
    } finally {
      setEnviando(false)
    }
  }

  async function alterarAtivo(foto: FotoGaleria) {
    const { error } = await supabase
      .from('galeria')
      .update({ ativo: !foto.ativo })
      .eq('id', foto.id)
    if (error) {
      setErro('Não foi possível atualizar a visibilidade da foto.')
      return
    }
    setFotos((lista) => lista.map((item) => item.id === foto.id ? { ...item, ativo: !foto.ativo } : item))
  }

  async function remover(foto: FotoGaleria) {
    if (!window.confirm(`Remover a foto “${foto.legenda || 'sem legenda'}” da galeria?`)) return
    setErro(null)
    setAviso(null)
    const { error } = await supabase.from('galeria').delete().eq('id', foto.id)
    if (error) {
      setErro('Não foi possível remover a foto da galeria.')
      return
    }

    const caminho = extrairCaminhoStorage(foto.url)
    if (caminho) {
      const { error: erroStorage } = await supabase.storage.from(BUCKET_IMAGENS_SERVICOS).remove([caminho])
      if (erroStorage) setAviso('A foto saiu da galeria, mas o arquivo permaneceu no armazenamento.')
    }
    setFotos((lista) => lista.filter((item) => item.id !== foto.id))
  }

  return (
    <section>
      <h2 className="painel-titulo">Fotos do espaço</h2>
      <p className="galeria-admin-descricao">Adicione fotos reais do estúdio. Elas aparecem na aba “Espaço” da galeria pública.</p>
      {erro && <p className="alerta alerta-erro">{erro}</p>}
      {aviso && <p className="alerta alerta-aviso">{aviso}</p>}

      <div className="galeria-admin-upload">
        <label>
          Legenda da próxima foto
          <input value={legenda} onChange={(e) => setLegenda(e.target.value)} maxLength={100} placeholder="Ex.: Área de atendimento" />
        </label>
        <button type="button" className="btn btn-primary" onClick={() => inputRef.current?.click()} disabled={enviando}>
          {enviando ? 'Enviando fotos…' : 'Adicionar fotos'}
        </button>
        <input ref={inputRef} className="servico-admin-input-foto" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={enviarFotos} />
        <small>JPG, PNG ou WebP · até 5 MB por foto. Ao selecionar várias fotos, o nome dos arquivos será usado como legenda.</small>
      </div>

      {carregando ? <p className="carregando">Carregando fotos…</p> : fotos.length === 0 ? (
        <p className="galeria-vazia">Nenhuma foto do espaço cadastrada ainda.</p>
      ) : (
        <div className="galeria-admin-lista">
          {fotos.map((foto) => (
            <article key={foto.id} className="galeria-admin-item">
              <img src={foto.url} alt={foto.legenda || 'Foto do espaço'} loading="lazy" />
              <div className="galeria-admin-info">
                <strong>{foto.legenda || 'Sem legenda'}</strong>
                <span>{foto.ativo ? 'Visível no site' : 'Oculta no site'}</span>
                <div className="galeria-admin-acoes">
                  <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => alterarAtivo(foto)}>{foto.ativo ? 'Ocultar' : 'Exibir'}</button>
                  <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => remover(foto)}>Remover</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
