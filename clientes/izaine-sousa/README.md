# Projeto Izaine Sousa

Site profissional de Lash Designer e Designer de Sobrancelhas, desenvolvido em React, TypeScript e Vite, com dados e autenticação integrados ao Supabase.

## Estrutura

- `src/`: aplicação pública, painel administrativo, componentes, estilos e integrações.
- `src/styles/global.css`: tokens visuais, tipografia e estilos compartilhados.
- `src/styles/site.css`: layout e componentes do site público.
- `src/styles/admin.css`: layout e componentes do painel administrativo.
- `supabase/`: configuração e recursos relacionados ao Supabase.
- `tests/`: testes automatizados.
- `ESPECIFICACAO.md`: requisitos, arquitetura, segurança e decisões do projeto.

Os três arquivos CSS são carregados pelo ponto de entrada `src/main.tsx`. Não remover esses imports: sem `site.css` e `admin.css`, as telas ficam sem seus estilos específicos.

## Desenvolvimento local

Na raiz do repositório:

```bash
npm ci
npm test
npm run build
npm run dev -- --host 0.0.0.0
```

O Vite usa `clientes/izaine-sousa` como diretório raiz da aplicação. No mesmo dispositivo, abra `http://localhost:5173/`.

## Configuração

Crie `clientes/izaine-sousa/.env` a partir de `.env.example` e preencha as variáveis do Supabase no ambiente local. Nunca versione o arquivo `.env`, tokens ou chaves privadas.

## Funcionalidades de imagens

O painel de serviços possui fluxo de adicionar, substituir, editar e remover fotos usando o bucket `izaine-galeria` do Supabase Storage. O editor inclui enquadramento/reposicionamento, zoom, rotação, inclinação, brilho, contraste, desfazer/refazer e restauração. A imagem original é preservada para permitir futuras edições.

## Branch e publicação

O trabalho de desenvolvimento ocorre em `organizacao/multi-clientes`. A branch `main` e o deploy de produção não devem ser alterados como parte dos testes locais. Validar a aplicação antes de qualquer publicação.

## Verificação visual

Após iniciar o servidor, conferir o site público e o painel administrativo em viewport móvel e desktop. A aprovação do build não substitui o teste real de login, leitura/gravação no Supabase e upload de imagens.
