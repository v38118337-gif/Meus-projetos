import { useRef, useState, type ChangeEvent } from 'react'
import { supabase } from '../../lib/supabase'
import {
  BUCKET_IMAGENS_SERVICOS,
  carregarArquivoImagem,
  criarCaminhoImagemServico,
  extrairCaminhoStorage,
  validarArquivoImagem,
} from '../../lib/imagens'
import { formatarPreco, type Servico } from '../../lib/types'
import EditorImagem from './EditorImagem'

interface Props {
  servicos: Servico[]
  onRecarregar: () => Promise<void>
}

export default function AbaServicos({ servicos, onRecarregar }: Props) {
  const [editando, setEditando] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [servicoFotoAlvo, setServicoFotoAlvo] = useState<Servico | null>(null)
  const [arquivoFoto, setArquivoFoto] = useState<File | null>(null)
  const [preservarOriginal, setPreservarOriginal] = useState(false)
  const [salvandoFoto, setSalvandoFoto] = useState(false)
  const [erroFoto, setErroFoto] = useState<string | null>(null)
  const [avisoFoto, setAvisoFoto] = useState<string | null>(null)
  const inputFotoRef = useRef<HTMLInputElement>(null)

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

  function iniciarNovaFoto(s: Servico) {
    setServicoFotoAlvo(s)
    setArquivoFoto(null)
    setPreservarOriginal(false)
    setErroFoto(null)
    setAvisoFoto(null)
    inputFotoRef.current?.click()
  }

  function selecionarArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo || !servicoFotoAlvo) return
    const mensagem = validarArquivoImagem(arquivo)
    if (mensagem) {
      setErroFoto(mensagem)
      return
    }
    setArquivoFoto(arquivo)
    setPreservarOriginal(false)
  }

  async function editarFotoAtual(s: Servico) {
    const urlOriginal = s.imagem_original_url || s.imagem_url
    if (!urlOriginal) return
    setErroFoto(null)
    setAvisoFoto(null)
    try {
      const arquivo = await carregarArquivoImagem(urlOriginal, `${s.id}-original.jpg`)
      const mensagem = validarArquivoImagem(arquivo)
      if (mensagem) throw new Error(mensagem)
      setServicoFotoAlvo(s)
      setArquivoFoto(arquivo)
      setPreservarOriginal(true)
    } catch (e) {
      setErroFoto(e instanceof Error ? e.message : 'Não foi possível abrir a foto para edição.')
    }
  }

  async function aplicarFotoEditada(imagemEditada: Blob) {
    const servico = servicoFotoAlvo
    const original = arquivoFoto
    if (!servico || !original) return

    const tipo = imagemEditada.type || original.type || 'image/jpeg'
    const extensao = tipo === 'image/png' ? 'png' : tipo === 'image/webp' ? 'webp' : 'jpg'
    const arquivoFinal = new File([imagemEditada], `${servico.id}-editada.${extensao}`, { type: tipo })
    const mensagem = validarArquivoImagem(arquivoFinal)
    if (mensagem) {
      setErroFoto(mensagem)
      return
    }

    setSalvandoFoto(true)
    setErroFoto(null)
    const novosCaminhos: string[] = []
    let bancoAtualizado = false

    try {
      let urlOriginal = preservarOriginal ? servico.imagem_original_url : null

      if (!urlOriginal) {
        const caminhoOriginal = criarCaminhoImagemServico(servico.id, original.type, true)
        const { error: erroOriginal } = await supabase.storage
          .from(BUCKET_IMAGENS_SERVICOS)
          .upload(caminhoOriginal, original, {
            contentType: original.type,
            cacheControl: '3600',
            upsert: false,
          })
        if (erroOriginal) throw erroOriginal
        novosCaminhos.push(caminhoOriginal)
        urlOriginal = supabase.storage.from(BUCKET_IMAGENS_SERVICOS).getPublicUrl(caminhoOriginal).data.publicUrl
      }

      const caminhoEditado = criarCaminhoImagemServico(servico.id, tipo)
      const { error: erroEditado } = await supabase.storage
        .from(BUCKET_IMAGENS_SERVICOS)
        .upload(caminhoEditado, arquivoFinal, {
          contentType: tipo,
          cacheControl: '3600',
          upsert: false,
        })
      if (erroEditado) throw erroEditado
      novosCaminhos.push(caminhoEditado)
      const urlEditada = supabase.storage.from(BUCKET_IMAGENS_SERVICOS).getPublicUrl(caminhoEditado).data.publicUrl

      const { error: erroBanco } = await supabase
        .from('servicos')
        .update({ imagem_url: urlEditada, imagem_original_url: urlOriginal })
        .eq('id', servico.id)
      if (erroBanco) throw erroBanco
      bancoAtualizado = true

      const caminhosAntigos = [
        extrairCaminhoStorage(servico.imagem_url),
        extrairCaminhoStorage(servico.imagem_original_url),
      ].filter((caminho): caminho is string => Boolean(caminho) && !novosCaminhos.includes(caminho!))
      const unicosAntigos = [...new Set(caminhosAntigos)]
      if (unicosAntigos.length) {
        const { error: erroLimpeza } = await supabase.storage
          .from(BUCKET_IMAGENS_SERVICOS)
          .remove(unicosAntigos)
        if (erroLimpeza) setAvisoFoto('A foto foi atualizada, mas um arquivo antigo não pôde ser removido do armazenamento.')
      }

      setArquivoFoto(null)
      setServicoFotoAlvo(null)
      setPreservarOriginal(false)
      await onRecarregar()
    } catch (e) {
      if (!bancoAtualizado && novosCaminhos.length) {
        await supabase.storage.from(BUCKET_IMAGENS_SERVICOS).remove(novosCaminhos)
      }
      setErroFoto(e instanceof Error ? e.message : 'Não foi possível salvar a foto.')
    } finally {
      setSalvandoFoto(false)
    }
  }

  async function removerFoto(s: Servico) {
    if (!window.confirm(`Remover a foto de “${s.nome}” do site?`)) return
    setErroFoto(null)
    setAvisoFoto(null)
    const { error } = await supabase
      .from('servicos')
      .update({ imagem_url: null, imagem_original_url: null })
      .eq('id', s.id)
    if (error) {
      setErroFoto('Não foi possível remover a foto: ' + error.message)
      return
    }

    const caminhos = [
      extrairCaminhoStorage(s.imagem_url),
      extrairCaminhoStorage(s.imagem_original_url),
    ].filter((caminho): caminho is string => Boolean(caminho))
    const unicos = [...new Set(caminhos)]
    if (unicos.length) {
      const { error: erroStorage } = await supabase.storage.from(BUCKET_IMAGENS_SERVICOS).remove(unicos)
      if (erroStorage) setAvisoFoto('A foto saiu do site, mas um arquivo antigo permaneceu no armazenamento.')
    }
    await onRecarregar()
  }

  function cancelarEditor() {
    if (salvandoFoto) return
    setArquivoFoto(null)
    setServicoFotoAlvo(null)
    setPreservarOriginal(false)
  }

  return (
    <section>
      <h2 className="painel-titulo">Serviços e preços</h2>
      {erro && <p className="alerta alerta-erro">{erro}</p>}
      {erroFoto && <p className="alerta alerta-erro">{erroFoto}</p>}
      {avisoFoto && <p className="alerta alerta-aviso">{avisoFoto}</p>}

      <input
        ref={inputFotoRef}
        className="servico-admin-input-foto"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={selecionarArquivo}
      />

      <div className="servicos-admin-lista">
        {servicos.map((s) => (
          <article key={s.id} className="servico-admin-item">
            <div className="servico-admin-fotos">
              {s.imagem_url ? (
                <img className="servico-admin-foto-preview" src={s.imagem_url} alt={`Foto atual de ${s.nome}`} loading="lazy" />
              ) : (
                <div className="servico-admin-foto-vazia">Sem foto cadastrada</div>
              )}
              <div className="servico-admin-foto-acoes">
                <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => iniciarNovaFoto(s)} disabled={salvandoFoto}>
                  {s.imagem_url ? 'Trocar foto' : 'Adicionar foto'}
                </button>
                {s.imagem_url && (
                  <>
                    <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => editarFotoAtual(s)} disabled={salvandoFoto}>Editar imagem</button>
                    <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => removerFoto(s)} disabled={salvandoFoto}>Remover foto</button>
                  </>
                )}
              </div>
            </div>

            {editando === s.id ? (
              <div className="servico-admin-editar">
                <h3>{s.nome}</h3>
                <div className="editar-linha">
                  <label>
                    Preço aplicação (R$)
                    <input
                      value={form.preco_aplicacao}
                      onChange={(e) => setForm({ ...form, preco_aplicacao: e.target.value })}
                      inputMode="decimal"
                    />
                  </label>
                  <label>
                    Preço manutenção (R$)
                    <input
                      value={form.preco_manutencao}
                      onChange={(e) => setForm({ ...form, preco_manutencao: e.target.value })}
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
                      onChange={(e) => setForm({ ...form, duracao_aplicacao_min: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    Duração manutenção (min)
                    <input
                      type="number"
                      min={5}
                      value={form.duracao_manutencao_min}
                      onChange={(e) => setForm({ ...form, duracao_manutencao_min: Number(e.target.value) })}
                      disabled={!form.permite_manutencao}
                    />
                  </label>
                </div>
                <div className="editar-linha editar-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={form.permite_manutencao}
                      onChange={(e) => setForm({ ...form, permite_manutencao: e.target.checked })}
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
                  <button className="btn btn-primary btn-pequeno" disabled={salvando} onClick={() => salvar(s)}>
                    {salvando ? 'Salvando…' : 'Salvar'}
                  </button>
                  <button className="btn btn-outline-dark btn-pequeno" onClick={() => setEditando(null)}>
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
                <button className="btn btn-outline-dark btn-pequeno" onClick={() => iniciarEdicao(s)}>
                  Editar
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {arquivoFoto && servicoFotoAlvo && (
        <EditorImagem
          arquivo={arquivoFoto}
          salvando={salvandoFoto}
          onCancelar={cancelarEditor}
          onConfirmar={aplicarFotoEditada}
          erroExterno={erroFoto}
        />
      )}
    </section>
  )
}
