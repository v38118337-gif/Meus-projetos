import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const entrypoint = readFileSync(
  new URL('../src/main.tsx', import.meta.url),
  'utf8',
)

test('carrega os estilos globais, públicos e administrativos no ponto de entrada', () => {
  for (const stylesheet of ['global.css', 'site.css', 'admin.css']) {
    assert.match(
      entrypoint,
      new RegExp(String.raw`import\\s+['"]\\./styles/${stylesheet}['"]`),
      `O ponto de entrada deve importar ${stylesheet}`,
    )
  }
})
