import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { CAMPOS_TEXTO, CONTEUDO_PADRAO, SECOES_TEXTO, type ConteudoSite } from '../../lib/siteContent'

interface Props {
  conteudoAtual: unknown
  onRecarregar: () => Promise<void>
}

function normalizar(valor: unknown): ConteudoSite {
  const salvo = valor && typeof valor === 'object' ? valor as ConteudoSite : {}
  const resultado: ConteudoSite = {}
  for (const secao of SECOES_TEXTO) {
    resultado[secao.id] = { ...CONTEUDO_PADRAO[secao.id], ...(salvo[secao.id] ?? {}) }
  }
  return resultado
}

export default function AbaTextosSite({ conteudoAtual, onRecarregar }: Props) {
  const inicial = useMemo(() => normalizar(conteudoAtual), [conteudoAtual])
  const [rascunho, setRascunho] = useState<ConteudoSite>(inicial)
  const [secaoAtiva, setSecaoAtiva] = useState<string>('sobre')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState(false)
  const [camposAlterados, setCamposAlterados] = useState<Record<string, Record<string, string | string[]>>>({})

  // O painel carrega as configurações de forma assíncrona. Sincroniza o
  // rascunho quando os dados reais chegam, sem apagar edições em andamento.
  useEffect(() => {
    // Atualiza os dados recebidos do painel, mas mantém no formulário
    // qualquer campo que ainda tenha alterações não salvas.
    setRascunho(() => {
      const atualizado = normalizar(conteudoAtual)
      for (const [secao, campos] of Object.entries(camposAlterados)) {
        atualizado[secao] = { ...atualizado[secao], ...campos }
      }
      return atualizado
    })
  }, [conteudoAtual, camposAlterados])

  function alterar(campo: string, valor: string | string[]) {
    setRascunho((atual) => ({
      ...atual,
      [secaoAtiva]: { ...atual[secaoAtiva], [campo]: valor },
    }))
    setCamposAlterados((atual) => ({ ...atual, [secaoAtiva]: { ...atual[secaoAtiva], [campo]: valor } }))
    setSucesso(false)
  }

  async function salvar() {
    const alterados = camposAlterados[secaoAtiva] ?? {}
    if (Object.keys(alterados).length === 0) {
      setSucesso(true)
      return
    }
    setSalvando(true)
    setErro(null)
    setSucesso(false)
    try {
      // Lê o JSON atual para preservar textos de outras seções e campos
      // que não foram tocados nesta edição.
      const { data: existente, error: erroLeitura } = await supabase
        .from('configuracoes')
        .select('valor')
        .eq('chave', 'conteudo_site')
        .maybeSingle()
      if (erroLeitura) throw erroLeitura
      const conteudoSalvo = existente?.valor && typeof existente.valor === 'object'
        ? existente.valor as ConteudoSite
        : {}
      const atualizado: ConteudoSite = {
        ...conteudoSalvo,
        [secaoAtiva]: {
          ...(conteudoSalvo[secaoAtiva] ?? {}),
          ...alterados,
        },
      }
      const { error } = await supabase.from('configuracoes').upsert({
        chave: 'conteudo_site',
        valor: atualizado,
      })
      if (error) throw error
      await onRecarregar()
      setCamposAlterados((atual) => {
        const copia = { ...atual }
        delete copia[secaoAtiva]
        return copia
      })
      setSucesso(true)
    } catch {
      setErro('Não foi possível salvar os textos. Verifique a conexão e as permissões do painel.')
    } finally {
      setSalvando(false)
    }
  }

  const campos = CAMPOS_TEXTO[secaoAtiva] ?? []
  const secao = SECOES_TEXTO.find((item) => item.id === secaoAtiva)

  return (
    <section className="editor-textos-site">
      <h2 className="painel-titulo">Editar textos do site</h2>
      <p className="editor-textos-ajuda">Escolha uma seção pelo nome que aparece no site. Os campos mostram exatamente qual texto será alterado.</p>
      <div className="editor-textos-layout">
        <nav className="editor-textos-secoes" aria-label="Seções do site">
          {SECOES_TEXTO.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={salvando}
              className={secaoAtiva === item.id ? 'editor-secao-ativa' : ''}
              onClick={() => { setSecaoAtiva(item.id); setErro(null); setSucesso(false) }}
            >
              <span>{item.nome}</span>
              <small>{item.identificacao}</small>
            </button>
          ))}
        </nav>
        <div className="editor-textos-campos">
          <h3>{secao?.nome}</h3>
          <p className="editor-textos-ajuda">Edite somente os campos desta parte do site. A estrutura e o estilo visual permanecem os mesmos.</p>
          {campos.map((campo) => {
            const valor = rascunho[secaoAtiva]?.[campo.chave]
            return (
              <div className="form-field editor-texto-campo" key={campo.chave}>
                <label>{campo.nome}</label>
                {campo.tipo === 'paragrafos' ? (
                  <div className="editor-paragrafos">
                    {(Array.isArray(valor) ? valor : []).map((paragrafo, indice) => (
                      <div className="editor-paragrafo" key={indice}>
                        <label htmlFor={`paragrafo-${secaoAtiva}-${indice}`}>Parágrafo {indice + 1}</label>
                        <textarea
                          id={`paragrafo-${secaoAtiva}-${indice}`}
                          rows={4}
                          disabled={salvando}
                          value={paragrafo}
                          onChange={(e) => {
                            const lista = Array.isArray(valor) ? [...valor] : []
                            lista[indice] = e.target.value
                            alterar(campo.chave, lista)
                          }}
                        />
                        <button
                          type="button"
                          disabled={salvando}
                          className="btn btn-outline-dark btn-pequeno"
                          onClick={() => alterar(campo.chave, (Array.isArray(valor) ? valor : []).filter((_, i) => i !== indice))}
                        >
                          Remover parágrafo
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      disabled={salvando}
                      className="btn btn-outline-dark btn-pequeno"
                      onClick={() => alterar(campo.chave, [...(Array.isArray(valor) ? valor : []), ''])}
                    >
                      + Adicionar parágrafo
                    </button>
                  </div>
                ) : (
                  <textarea
                    rows={campo.chave.toLowerCase().includes('descricao') || campo.chave.toLowerCase().includes('nota') ? 3 : 2}
                    disabled={salvando}
                    value={typeof valor === 'string' ? valor : ''}
                    onChange={(e) => alterar(campo.chave, e.target.value)}
                  />
                )}
              </div>
            )
          })}
          {erro && <p className="alerta alerta-erro">{erro}</p>}
          {sucesso && <p className="alerta alerta-sucesso">Textos salvos com sucesso.</p>}
          <button type="button" className="btn btn-primary" onClick={salvar} disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar textos desta seção'}
          </button>
        </div>
      </div>
    </section>
  )
}
