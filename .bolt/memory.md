# Project memory

## Product intent & audience

- Monorepo multi-clientes: cada cliente isolado em `clientes/<slug>/`; projeto atual é da cliente **Izaine Sousa** (estúdio de serviços de beleza — 12 serviços, divisão aplicação/manutenção).
- Escopo do projeto Izaine: site público (home, sobre, serviços/preços, galeria, regras, depoimentos, localização/mapa, SEO local) + agendamento online mobile + painel administrativo.
- Público final: clientes da estúdio, majoritariamente mobile; admin: a própria Izaine.
- Especificação completa em `clientes/izaine-sousa/ESPECIFICACAO.md` (breve: marca azul-marinho elegante, tabela de serviços/preços confirmada, regras de atendimento, requisitos de segurança, regras de conduta para IA). READMEs de `clientes/` e raiz definem convenções do monorepo.

## Brand personality & voice

- Identidade: elegante, refinada; cor primária azul-marinho.
- PT-BR em todo o produto e comunicação.

## Visual design & UX direction

- Fluxo de agendamento pensado mobile-first (escolha serviço → aplicação/manutenção → horário livre → dados + aceite de regras).
- Galeria usa fotos reais do espaço (18 imagens + 1 áudio OGG no `site.zip`, ainda não anexado ao repositório — está na Biblioteca do ChatGPT segundo o briefing).
- Protótipo antigo `index.html` na raiz (~3,5 MB monolítico com admin fake: senha em JS + localStorage) serve só de referência histórica; **não replicar** seu padrão de auth insegura nem CSS/JS inline.

## Decisions, constraints & rationale

- Nenhuma alteração de arquivo permitida antes de autorização explícita do usuário; não tocar em `main`, nem na pasta de outros clientes, nem publicar, nem criar recursos no Supabase.
- Ambiente Bolt: **não é repo Git com remoto** — branch/versionamento GitHub acontece fora do Bolt (limitação comunicada ao usuário); versionar em `organizacao/multi-clientes` é exigência da spec que dependerá do repo externo.
- Stack planejada: React + TypeScript + Vite; Supabase (Postgres + Auth + Storage) com RLS em todas as tabelas, preços em centavos, função no servidor para agendamento sem conflito, timezone America/Sao_Paulo; auditoria de ações.
- Deploy: Netlify, config pendente (sem `netlify.toml`); precisará de base/publish/build directory para subpasta; deploy antigo do protótipo via CloudFront/Netlify não auditável daqui.
- Supabase já conectado e provisionado (`.env` ok), mas vazio — nenhuma tabela criada.
- Workspace Bolt suporta melhor um projeto npm na raiz; desenvolvimento dentro de `clientes/izaine-sousa/` é parcialmente compatível (decisão de localização do projeto pendente de autorização).

## Open questions & assumptions

- Onde viverá o projeto npm da Izaine neste workspace: subpasta (com limitações Bolt) vs. raiz durante dev + mover depois (conflita com isolamento pedido).
- Pendências de conteúdo a confirmar com a cliente: WhatsApp válido, horários de atendimento, duração por serviço, depoimentos reais, se haverá sinal/depósito para reservar.
- Assets do `site.zip` precisam ser anexados à conversa.
- Repositório: `package-lock.json` órfão na raiz (sem `package.json`) causa erro "Could not read package.json" no terminal — remoção/correção depende de autorização.
- Próximo passo acordado: aguardar autorização para iniciar Etapa 1 (fundação do frontend).