import { useEffect, useRef, useState, type PointerEvent } from 'react'

interface AjustesImagem {
  zoom: number
  rotacao: number
  brilho: number
  contraste: number
  x: number
  y: number
}

interface Props {
  arquivo: File
  salvando?: boolean
  onCancelar: () => void
  onConfirmar: (imagem: Blob) => Promise<void>
  erroExterno?: string | null
}

const AJUSTES_INICIAIS: AjustesImagem = {
  zoom: 1,
  rotacao: 0,
  brilho: 100,
  contraste: 100,
  x: 0,
  y: 0,
}

export default function EditorImagem({ arquivo, salvando = false, onCancelar, onConfirmar, erroExterno }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagemRef = useRef<HTMLImageElement | null>(null)
  const arrastoRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null)
  const ajustesRef = useRef(AJUSTES_INICIAIS)
  const [dimensoes, setDimensoes] = useState({ largura: 0, altura: 0 })
  const [ajustes, setAjustes] = useState<AjustesImagem>(AJUSTES_INICIAIS)
  const [historico, setHistorico] = useState<AjustesImagem[]>([AJUSTES_INICIAIS])
  const [indiceHistorico, setIndiceHistorico] = useState(0)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    const url = URL.createObjectURL(arquivo)
    const imagem = new Image()
    imagem.onload = () => {
      imagemRef.current = imagem
      setDimensoes({ largura: imagem.naturalWidth, altura: imagem.naturalHeight })
      setErro(null)
    }
    imagem.onerror = () => setErro('Não foi possível abrir esta imagem.')
    imagem.src = url
    return () => {
      URL.revokeObjectURL(url)
      imagemRef.current = null
    }
  }, [arquivo])

  useEffect(() => {
    ajustesRef.current = ajustes
    const canvas = canvasRef.current
    const imagem = imagemRef.current
    if (!canvas || !imagem || !dimensoes.largura || !dimensoes.altura) return

    canvas.width = dimensoes.largura
    canvas.height = dimensoes.altura
    const contexto = canvas.getContext('2d')
    if (!contexto) {
      setErro('Seu navegador não conseguiu preparar o editor de imagens.')
      return
    }

    contexto.clearRect(0, 0, canvas.width, canvas.height)
    contexto.fillStyle = '#ffffff'
    contexto.fillRect(0, 0, canvas.width, canvas.height)
    contexto.save()
    contexto.filter = `brightness(${ajustes.brilho}%) contrast(${ajustes.contraste}%)`
    contexto.translate(canvas.width / 2 + ajustes.x, canvas.height / 2 + ajustes.y)
    contexto.rotate((ajustes.rotacao * Math.PI) / 180)
    contexto.scale(ajustes.zoom, ajustes.zoom)
    contexto.drawImage(imagem, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height)
    contexto.restore()
  }, [ajustes, dimensoes])

  function registrarAjuste(proximo: AjustesImagem) {
    ajustesRef.current = proximo
    setAjustes(proximo)
    setHistorico((lista) => [...lista.slice(0, indiceHistorico + 1), proximo])
    setIndiceHistorico((indice) => indice + 1)
  }

  function alterar<K extends keyof AjustesImagem>(campo: K, valor: AjustesImagem[K]) {
    registrarAjuste({ ...ajustesRef.current, [campo]: valor })
  }

  function desfazer() {
    if (indiceHistorico === 0) return
    const proximoIndice = indiceHistorico - 1
    setIndiceHistorico(proximoIndice)
    setAjustes(historico[proximoIndice])
    ajustesRef.current = historico[proximoIndice]
  }

  function refazer() {
    if (indiceHistorico >= historico.length - 1) return
    const proximoIndice = indiceHistorico + 1
    setIndiceHistorico(proximoIndice)
    setAjustes(historico[proximoIndice])
    ajustesRef.current = historico[proximoIndice]
  }

  function restaurar() {
    registrarAjuste(AJUSTES_INICIAIS)
  }

  function iniciarArrasto(evento: PointerEvent<HTMLCanvasElement>) {
    if (salvando) return
    evento.currentTarget.setPointerCapture(evento.pointerId)
    arrastoRef.current = {
      x: evento.clientX,
      y: evento.clientY,
      offsetX: ajustesRef.current.x,
      offsetY: ajustesRef.current.y,
    }
  }

  function moverImagem(evento: PointerEvent<HTMLCanvasElement>) {
    const inicio = arrastoRef.current
    const canvas = canvasRef.current
    if (!inicio || !canvas) return
    const escala = dimensoes.largura / Math.max(canvas.getBoundingClientRect().width, 1)
    const proximo = {
      ...ajustesRef.current,
      x: inicio.offsetX + (evento.clientX - inicio.x) * escala,
      y: inicio.offsetY + (evento.clientY - inicio.y) * escala,
    }
    ajustesRef.current = proximo
    setAjustes(proximo)
  }

  function finalizarArrasto() {
    if (!arrastoRef.current) return
    arrastoRef.current = null
    const atual = ajustesRef.current
    setHistorico((lista) => [...lista.slice(0, indiceHistorico + 1), atual])
    setIndiceHistorico((indice) => indice + 1)
  }

  async function confirmar() {
    const canvas = canvasRef.current
    if (!canvas) return
    const formato = arquivo.type === 'image/png' || arquivo.type === 'image/webp'
      ? arquivo.type
      : 'image/jpeg'
    const imagem = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, formato, 0.94)
    })
    if (!imagem) {
      setErro('Não foi possível gerar a imagem editada. Tente novamente.')
      return
    }
    await onConfirmar(imagem)
  }

  return (
    <div className="editor-imagem-fundo" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && !salvando && onCancelar()}>
      <section className="editor-imagem-modal" role="dialog" aria-modal="true" aria-labelledby="editor-imagem-titulo">
        <header className="editor-imagem-topo">
          <div>
            <h2 id="editor-imagem-titulo">Editar foto do serviço</h2>
            <p>Arraste a imagem para reposicionar. Os ajustes aparecem na prévia.</p>
          </div>
          <button type="button" className="editor-imagem-fechar" onClick={onCancelar} disabled={salvando} aria-label="Fechar editor">×</button>
        </header>

        <div className="editor-imagem-previa">
          {(erroExterno || erro) && <p className="alerta alerta-erro">{erroExterno || erro}</p>}
          <canvas
            ref={canvasRef}
            className="editor-imagem-canvas"
            onPointerDown={iniciarArrasto}
            onPointerMove={moverImagem}
            onPointerUp={finalizarArrasto}
            onPointerCancel={finalizarArrasto}
            style={{ cursor: salvando ? 'wait' : 'grab' }}
          />
        </div>

        <div className="editor-imagem-historico">
          <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={desfazer} disabled={indiceHistorico === 0 || salvando}>Desfazer</button>
          <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={refazer} disabled={indiceHistorico >= historico.length - 1 || salvando}>Refazer</button>
          <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={restaurar} disabled={salvando}>Restaurar original</button>
        </div>

        <div className="editor-imagem-controles">
          <label>
            Zoom <strong>{ajustes.zoom.toFixed(2)}×</strong>
            <input type="range" min="1" max="3" step="0.05" value={ajustes.zoom} onChange={(e) => alterar('zoom', Number(e.target.value))} disabled={salvando} />
          </label>
          <label>
            Inclinação / rotação <strong>{ajustes.rotacao}°</strong>
            <input type="range" min="-180" max="180" step="1" value={ajustes.rotacao} onChange={(e) => alterar('rotacao', Number(e.target.value))} disabled={salvando} />
          </label>
          <div className="editor-imagem-rotacoes">
            <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => alterar('rotacao', ((ajustes.rotacao - 90 + 180 + 360) % 360) - 180)} disabled={salvando}>↶ 90°</button>
            <button type="button" className="btn btn-outline-dark btn-pequeno" onClick={() => alterar('rotacao', ((ajustes.rotacao + 90 + 180 + 360) % 360) - 180)} disabled={salvando}>↷ 90°</button>
          </div>
          <label>
            Brilho <strong>{ajustes.brilho}%</strong>
            <input type="range" min="50" max="150" step="1" value={ajustes.brilho} onChange={(e) => alterar('brilho', Number(e.target.value))} disabled={salvando} />
          </label>
          <label>
            Contraste <strong>{ajustes.contraste}%</strong>
            <input type="range" min="50" max="150" step="1" value={ajustes.contraste} onChange={(e) => alterar('contraste', Number(e.target.value))} disabled={salvando} />
          </label>
        </div>

        <footer className="editor-imagem-acoes">
          <button type="button" className="btn btn-outline-dark" onClick={onCancelar} disabled={salvando}>Cancelar</button>
          <button type="button" className="btn btn-primary" onClick={confirmar} disabled={salvando || !dimensoes.largura}>
            {salvando ? 'Salvando foto…' : 'Aplicar e salvar foto'}
          </button>
        </footer>
      </section>
    </div>
  )
}
