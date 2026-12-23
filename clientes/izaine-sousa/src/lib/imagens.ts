export const BUCKET_IMAGENS_SERVICOS = 'izaine-galeria'
export const LIMITE_IMAGEM_BYTES = 5 * 1024 * 1024

const TIPOS_IMAGEM_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp'])

export function validarArquivoImagem(arquivo: { type: string; size: number }): string | null {
  if (!TIPOS_IMAGEM_PERMITIDOS.has(arquivo.type)) {
    return 'Escolha uma imagem JPG, PNG ou WebP.'
  }
  if (arquivo.size <= 0) return 'O arquivo de imagem está vazio.'
  if (arquivo.size > LIMITE_IMAGEM_BYTES) {
    return 'A imagem deve ter no máximo 5 MB.'
  }
  return null
}

export function extrairCaminhoStorage(url: string | null | undefined): string | null {
  if (!url) return null

  try {
    const caminho = new URL(url).pathname
    const prefixo = `/storage/v1/object/public/${BUCKET_IMAGENS_SERVICOS}/`
    const indice = caminho.indexOf(prefixo)
    if (indice < 0) return null

    const relativo = caminho.slice(indice + prefixo.length)
    return relativo ? decodeURIComponent(relativo) : null
  } catch {
    return null
  }
}

function extensaoPorMime(tipo: string): string {
  if (tipo === 'image/png') return 'png'
  if (tipo === 'image/webp') return 'webp'
  return 'jpg'
}

export function criarCaminhoImagemGaleria(tipo: string): string {
  return `espaco/${crypto.randomUUID()}.${extensaoPorMime(tipo)}`
}

export function criarCaminhoImagemServico(
  servicoId: string,
  tipo: string,
  original = false,
): string {
  const pasta = original ? `servicos/${servicoId}/originais` : `servicos/${servicoId}`
  return `${pasta}/${crypto.randomUUID()}.${extensaoPorMime(tipo)}`
}

export async function carregarArquivoImagem(url: string, nome: string): Promise<File> {
  const resposta = await fetch(url, { cache: 'no-store' })
  if (!resposta.ok) throw new Error('Não foi possível carregar a imagem original.')
  const blob = await resposta.blob()
  const tipo = TIPOS_IMAGEM_PERMITIDOS.has(blob.type) ? blob.type : 'image/jpeg'
  return new File([blob], nome, { type: tipo })
}
