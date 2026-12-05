# Project memory

## Product intent & audience

- Monorepo multi-clientes: cada cliente isolado em `clientes/<slug>/`; projeto atual é da cliente **Izaine Sousa** (estúdio de serviços de beleza — 12 serviços, divisão aplicação/manutenção).
- Escopo: site público (home, sobre, serviços/preços, galeria, regras, depoimentos, localização/mapa, SEO local) + agendamento online mobile + painel administrativo.
- Público final: clientes do estúdio, majoritariamente mobile; admin: a própria Izaine.
- Especificação completa em `clientes/izaine-sousa/ESPECIFICACAO.md`; READMEs de `clientes/` e raiz definem convenções do monorepo.

## Brand personality & voice

- Identidade: elegante, refinada; cor primária azul-marinho.
- PT-BR em todo o produto e comunicação.

## Visual design & UX direction

- Fluxo de agendamento mobile-first (serviço → aplicação/manutenção → horário livre → dados + aceite de regras).
- Galeria usa fotos reais (18 imagens + 1 áudio OGG no `site.zip`, ainda não anexado à conversa).
- Protótipo `index.html` na raiz (~3,5 MB monolítico com auth fake) é só referência histórica; não replicar seu padrão de auth insegura nem CSS/JS inline.

## Decisions, constraints & rationale

- Nenhuma alteração de arquivo sem autorização explícita; não tocar em `main`, nem em outros clientes, nem publicar, nem criar recursos no Supabase.
- Repositório alvo correto: **`v38118337-gif/Meus-projetos`**; desenvolvimento deve ocorrer exclusivamente na branch **`organizacao/multi-clientes`**.
- Workspace Bolt atual **não é repo Git e não tem remoto** — não há como verificar conexão/branch aqui. Caminho indicado ao usuário: importar o repositório GitHub como novo projeto Bolt (sync automático). Usuário ainda não executou a importação.
- Limitação comunicada: Bolt sincroniza na branch padrão (`main`); trabalhar direto em `organizacao/multi-clientes` não é suportado dentro do Bolt — merge/branch management teria de ser feito fora. Alternativas propostas: commits movidos manualmente no GitHub ou cópia manual de arquivos.
- Stack planejada: React + TypeScript + Vite; Supabase (Postgres + Auth + Storage) com RLS, preços em centavos, função server-side para agendamento sem conflito, timezone America/Sao_Paulo, auditoria. Supabase conectado (`.env` ok) mas vazio.
- Deploy: Netlify, config pendente (`netlify.toml`); precisará de base/publish/build para subpasta.
- Workspace Bolt suporta melhor projeto npm na raiz; localização (subpasta vs raiz temporária) ainda pendente.
- Status atual: **aguardando usuário** — importar repo no Bolt, decidir fluxo de branch, anexar `site.zip`. Nenhum arquivo criado; preparação de código só após confirmação da conexão/branch.

## Open questions & assumptions

- Localização do projeto npm da Izaine no workspace (subpasta com limitações vs raiz temporária + mover depois, conflitando com isolamento).
- Fluxo de branch diante da limitação do Bolt (sync na `main`); alternativa preferida do usuário ainda não definida.
- Pendências de conteúdo: WhatsApp válido, horários de atendimento, duração por serviço, depoimentos reais, sinal/depósito para reserva.
- `package-lock.json` órfão na raiz (sem `package.json`) causa erro "Could not read package.json" — remoção depende de autorização.
- Próximo passo: após confirmação da conexão GitHub + branch, iniciar Etapa 1 (fundação do frontend em `clientes/izaine-sousa/`).