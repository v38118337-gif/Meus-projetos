import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BUCKET_IMAGENS_SERVICOS,
  criarCaminhoImagemGaleria,
  extrairCaminhoStorage,
  validarArquivoImagem,
} from '../src/lib/imagens.ts'

test('usa o bucket exclusivo de imagens do site Izaine', () => {
  assert.equal(BUCKET_IMAGENS_SERVICOS, 'izaine-galeria')
})

test('extrai o caminho de um arquivo público do Storage', () => {
  assert.equal(
    extrairCaminhoStorage('https://projeto.supabase.co/storage/v1/object/public/izaine-galeria/servicos/abc/foto.jpg'),
    'servicos/abc/foto.jpg',
  )
})

test('não aceita URLs de outro bucket ou de outro domínio', () => {
  assert.equal(
    extrairCaminhoStorage('https://projeto.supabase.co/storage/v1/object/public/outro-bucket/foto.jpg'),
    null,
  )
  assert.equal(
    extrairCaminhoStorage('https://exemplo.com/foto.jpg'),
    null,
  )
})

test('aceita imagens nos formatos e limite configurados no Storage', () => {
  assert.equal(validarArquivoImagem({ type: 'image/jpeg', size: 1024 }), null)
  assert.equal(validarArquivoImagem({ type: 'image/png', size: 1024 }), null)
  assert.equal(validarArquivoImagem({ type: 'image/webp', size: 1024 }), null)
})

test('recusa formatos não permitidos e arquivos acima de 5 MB', () => {
  assert.match(validarArquivoImagem({ type: 'image/gif', size: 1024 }) ?? '', /JPG, PNG ou WebP/)
  assert.match(validarArquivoImagem({ type: 'image/jpeg', size: 5 * 1024 * 1024 + 1 }) ?? '', /5 MB/)
})

test('gera caminhos únicos e com extensão correta para fotos do espaço', () => {
  assert.match(criarCaminhoImagemGaleria('image/jpeg'), /^espaco\/[0-9a-f-]{36}\.jpg$/)
  assert.match(criarCaminhoImagemGaleria('image/png'), /^espaco\/[0-9a-f-]{36}\.png$/)
  assert.match(criarCaminhoImagemGaleria('image/webp'), /^espaco\/[0-9a-f-]{36}\.webp$/)
})
