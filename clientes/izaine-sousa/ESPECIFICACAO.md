# Izaine Sousa — briefing funcional e técnico

> Documento de preparação para reconstrução do site. O protótipo original deve ser preservado e consultado; este briefing separa fatos confirmados, dados antigos e pendências. Não publicar informações marcadas como pendentes sem validação da cliente.

## 1. Objetivo

Reconstruir o protótipo como site profissional, responsivo, acessível, rápido e administrável, com agendamento real e painel protegido. O resultado deve reduzir manutenção manual e permitir evolução. Este projeto pertence a um repositório que conterá vários clientes: manter tudo isolado em `clientes/izaine-sousa/`.

## 2. Referências que devem ser fornecidas à IA

- HTML original: `/index.html` na raiz do repositório, cerca de 3,5 MB. Preservar como referência/arquivo histórico; não editar nem apagar até validar a migração.
- Pacote de referência enviado pelo cliente: `site.zip` (18 imagens JPEG e um áudio OGG). Ele está na Biblioteca do ChatGPT, mas ainda não está no GitHub. O usuário deve anexá-lo à ferramenta de desenvolvimento ou disponibilizar os arquivos extraídos em `clientes/izaine-sousa/referencias/`.
- Conversa exportada: `Izaine Iris.zip` contém exportação de conversa; áudio e mídia podem não estar disponíveis como texto. Não inventar conteúdo omitido.
- O conjunto de imagens contém artes de identidade/tabela de preços/regras, fotos de procedimentos e fotos reais do novo espaço. Usar fotos reais do espaço e dos resultados; não usar as artes inteiras como se fossem fotografias de portfólio. Extrair/cortar com cuidado apenas se a imagem resultante mantiver qualidade e contexto. Não gerar imagens falsas de resultados, clientes, profissional ou espaço.

## 3. Marca e direção visual

- Nome: Izaine Sousa.
- Atuação: Lash Designer e Designer de Sobrancelhas.
- Frase do protótipo: “Realce a sua Beleza Natural”.
- A cliente pediu identidade azul-escuro/azul-marinho, com aparência elegante e profissional. As artes de referência usam azul-marinho profundo, branco/azul-claro e detalhes delicados. Desenvolver um sistema visual refinado, sem reproduzir literalmente os layouts antigos.
- O ambiente real fotografado tem parede azul intensa, maca preta, piso claro, espelho iluminado, cadeiras azuis e bancada organizada. Valorizar as fotos autênticas.
- Evitar excesso de animações, gradientes chamativos, efeitos pesados e aparência de template genérico. Priorizar legibilidade, contraste, hierarquia, espaços e mobile-first.

## 4. Dados comerciais encontrados

### Serviços e preços atuais conforme as artes recebidas em 05/12/2026

| Serviço | Aplicação | Manutenção | Regra/prazo informado |
|---|---:|---:|---|
| Vol Brasileiro (fio Y) | R$ 130,00 | R$ 90,00 | Manutenção até 20 dias |
| Mega Brasileiro (capping) | R$ 170,00 | Não oferece | Duração informada: 25–30 dias |
| Vol Egípcio (fio 5D) | R$ 150,00 | R$ 100,00 | Manutenção até 20 dias |
| Fox Eyes | R$ 160,00 | R$ 100,00 | Manutenção até 20 dias |
| Mega Egípcio | R$ 185,00 | Não oferece | Duração informada: 25–30 dias |
| Vol Brown | R$ 150,00 | R$ 100,00 | Manutenção até 20 dias |
| Design Personalizado | R$ 35,00 | — | — |
| Design Personalizado + Henna | R$ 45,00 | — | — |
| Limpeza de Micropigmentação | R$ 25,00 | — | — |
| Brow Lamination | R$ 100,00 | — | Duração informada: 4–8 semanas |
| SPA Labial | R$ 25,00 | — | Esfoliação e hidratação |
| Epilação do buço | R$ 15,00 | — | Cera fria em tiras |

Os preços devem ser armazenados no banco como valores numéricos em centavos (BRL), nunca espalhados em componentes. O painel deve permitir atualização sem deploy. Manutenção deve ser um tipo/preço separado, não inferido a partir de um texto livre.

### Regras de atendimento vistas na arte

- Atendimento dura aproximadamente 3 horas, dependendo da técnica e da quantidade de fios.
- Cliente deve vir confortável e sem compromisso próximo ao horário.
- Evitar acompanhantes para manter ambiente calmo.
- Tolerância de atraso: 10 minutos.
- Manutenção só é feita até duas vezes; depois, nova aplicação.
- Se menos de 50% dos fios da extensão estiverem aptos para manutenção, será cobrada nova aplicação mesmo dentro do prazo.

Exibir as regras com linguagem acolhedora e clara antes de concluir o agendamento. A profissional deve poder editar as regras no painel. Não transformar a tolerância em cancelamento automático sem decisão explícita da profissional.

### Pagamentos

- PIX.
- Cartão de crédito.
- Cartão de débito.
- A arte informa que há taxa da maquininha no crédito e no débito. Exibir essa informação de forma transparente, sem inventar percentuais.

### Localização e redes

- Endereço novo informado nas artes: Rua Lorena, 38, Jardim Oratório, Mauá - SP.
- CEP 09381-440 foi informado na conversa.
- Instagram exibido na arte: @izainesousa_lash.
- O protótipo antigo ainda contém endereço anterior (Rua Ilhéus, 86) e Instagram antigo (@izainesousa); não reutilizar os dados antigos.
- Telefone/WhatsApp no protótipo: (11) 98768-9560. **Pendente confirmar se continua válido** antes de publicar links ou receber reservas.
- Horários antigos no protótipo: segunda a sexta 9h–19h; sábado 9h–17h. **Pendente confirmar** antes de ativar disponibilidade.
- Criar link de mapa/rotas com endereço confirmado; não manter mapa de placeholder.

## 5. Conteúdo e dados que precisam de validação

- Nome público exato/assinatura profissional e biografia final.
- WhatsApp ativo e link oficial.
- Horários por dia, intervalos, feriados, férias e bloqueios.
- Duração real por serviço (3h é orientação geral para atendimento, mas confirmar duração por serviço para cálculo de agenda).
- Se haverá sinal/depósito para reservar, política de cancelamento, remarcação e no-show.
- Se os preços são definitivos e se todos os serviços estão ativos.
- Fotos escolhidas para cada serviço, galeria e imagem da profissional; confirmar autorização de uso de fotos de clientes.
- Depoimentos: o protótipo contém nomes e textos de exemplo (p.ex. Mariana Silva, Juliana Costa). Tratar como conteúdo fictício/de demonstração até a cliente fornecer depoimentos reais e autorizar publicação. Não publicar nomes, avaliações ou estrelas como se fossem reais.
- E-mail comercial, domínio e metadados de compartilhamento.
- Áudio OGG do pacote: ouvir/transcrever e extrair requisitos se a ferramenta de desenvolvimento suportar áudio; se não, pedir ao usuário a transcrição. Não assumir que o áudio foi incorporado ao briefing.

## 6. Estado do protótipo e problemas técnicos

- É uma página HTML monolítica com CSS/JS inline e imagens base64 embutidas (~3,5 MB).
- Admin atual é apenas simulação client-side, com senha/código no JavaScript e uso de localStorage. Não é autenticação segura, não sincroniza entre dispositivos e não deve ser reaproveitado como controle de acesso.
- Uploads de fotos ficam em localStorage; isso não é armazenamento compartilhado e pode causar limite/perda de dados.
- Formulário atual abre WhatsApp; não grava reserva, não verifica conflito de horários e não confirma disponibilidade.
- Depoimentos estão hardcoded.
- Mapa é placeholder.
- O HTML usa uma referência/base URL CloudFront do ambiente de prototipagem; remover dependência do workspace de origem.
- Revisar todos os scripts inline, links vazios, navegação, acessibilidade, SEO, desempenho e responsividade.

## 7. Arquitetura desejada

Adotar arquitetura moderna e sustentável compatível com Netlify + Supabase. A IA deve primeiro auditar o repositório e o estado do deploy; justificar a stack final com documentação atual. Preferência: TypeScript, componentes modulares, validação de dados, testes automatizados e Supabase (Postgres, Auth e Storage). Framework sugerido: Next.js App Router se a integração Netlify atual estiver compatível; não forçar migração se houver razão técnica melhor.

### Site público
- Home/hero, sobre, serviços, galeria, regras, depoimentos reais aprovados, localização/contato, CTA de agendamento.
- SEO local e metadados, sitemap/robots, dados estruturados LocalBusiness/BeautySalon se adequados.
- WhatsApp como canal de contato secundário, não como substituto do sistema de agendamento.
- Galeria otimizada, lazy loading, alt text e consentimento/autorização para fotos.

### Painel administrativo
- Login Supabase Auth, sem senha hardcoded, sem proteção apenas no frontend.
- Perfil e permissões do profissional/admin controladas por metadados confiáveis no servidor/banco (não usar user_metadata editável pelo usuário para autorização).
- CRUD de serviços, categorias, preços de aplicação/manutenção, duração, ativo/inativo, regras, horários, bloqueios, galeria, depoimentos, contatos e configurações.
- Agenda com visualização por dia/semana, criação manual, confirmação, cancelamento e remarcação.
- Clientes e histórico mínimo necessário, com privacidade e retenção apropriadas.
- Upload de imagens ao Supabase Storage com validação de MIME/tamanho, nomes seguros e políticas de acesso.
- Auditoria básica de alterações importantes e estados de reserva.

### Agendamento real
- Fluxo mobile simples: escolher serviço/tipo (aplicação ou manutenção quando permitido), ver preço e duração, escolher data/horário realmente disponível, preencher nome e WhatsApp, aceitar regras e enviar.
- Estados: pendente, confirmado, cancelado, concluído e não compareceu; definir quais são necessários.
- Persistir no Postgres; bloquear conflitos e dupla reserva no banco, com transação/constraint ou RPC apropriada, não apenas validação de interface.
- Timezone explícito `America/Sao_Paulo`; armazenar timestamps de forma consistente e exibir horário local.
- Disponibilidade baseada em horário de funcionamento, duração do serviço, intervalos, bloqueios, feriados, antecedência mínima e janela máxima configuráveis.
- Evitar exposição pública de dados pessoais e da agenda completa. Endpoints públicos devem retornar apenas horários livres e aceitar criação via função/API com validação, rate limit e proteção contra spam.
- Não prometer reserva confirmada até a gravação bem-sucedida; comunicar status real.
- Notificações: deixar integração preparada; WhatsApp/SMS/e-mail só com provedor, credenciais e consentimento definidos. Não simular envio.

### Modelo multi-cliente futuro
- Este repositório terá vários sites de clientes. Manter código e configuração do projeto Izaine isolados em `clientes/izaine-sousa/`.
- Não criar um SaaS multi-tenant por padrão só porque o GitHub é multi-clientes. Para a Izaine, um projeto Supabase próprio é a opção preferencial se existir/provisionar projeto; se no futuro houver plataforma compartilhada, exigir `tenant_id` em todas as tabelas relevantes, RLS por tenant, testes de isolamento e revisão de segurança.
- Não compartilhar fotos, clientes, usuários, reservas ou credenciais entre projetos de clientes.
- Não incluir segredos, tokens, service-role key ou dados pessoais reais em Git.

## 8. Banco, segurança e operações

- Criar migrations SQL versionadas no repositório; não aplicar em produção até identificar o projeto Supabase correto e obter autorização para qualquer alteração.
- RLS ativada em todas as tabelas expostas; políticas específicas por operação e papel. Testar acesso anônimo, usuário autenticado sem papel admin e admin.
- Nunca colocar service_role/secret key no navegador ou em variáveis públicas. Usar apenas publishable key no cliente; ações privilegiadas no servidor/Edge Function.
- Usar constraints, índices, foreign keys, transações e validação server-side. Evitar funções SECURITY DEFINER sem justificativa e revisão.
- Storage privado/público por finalidade, com políticas e limites; não permitir upload irrestrito.
- Segredos só em Netlify Environment Variables/Supabase secrets; criar `.env.example` sem valores reais.
- Backups, exportação/restauração, monitoramento de erros, logs sem dados sensíveis e documentação de manutenção.
- Dependências fixadas e lockfile commitado; verificar vulnerabilidades e atualizações.
- Não inventar credenciais, IDs, URL de projeto, domínio, telefone ou integrações.

## 9. Netlify e publicação

- O repositório atual é um monorepo público. A branch `organizacao/multi-clientes` existe; a `main` foi mantida intacta até agora.
- O site antigo está na raiz como `index.html`; não alterar o site atualmente publicado sem inspecionar o projeto/configuração Netlify.
- Para novo projeto em subpasta, definir Base directory / package directory / publish directory / build command corretamente. Confirmar como Netlify está configurado antes de mudar.
- Criar deploy preview para branch/PR; não publicar em produção até testes e aprovação.
- Não fazer merge na `main`, trocar domínio ou sobrescrever produção sem autorização explícita.

## 10. Qualidade e entregáveis obrigatórios

1. Auditoria inicial com inventário do protótipo, assets, deploy e ambiente.
2. Plano técnico e decisões arquiteturais documentadas.
3. Aplicação completa em `clientes/izaine-sousa/`, sem afetar outros clientes.
4. Migrations SQL e políticas RLS testáveis.
5. `.env.example`, sem segredos.
6. Painel admin real, agendamento funcional e armazenamento persistente.
7. Testes unitários, integração e E2E dos fluxos críticos, incluindo concorrência de agendamento e RLS.
8. Testes de responsividade, acessibilidade, SEO e performance.
9. Documentação de instalação, variáveis, migrations, criação do primeiro admin, deploy, backup, recuperação e manutenção.
10. Relatório final: o que foi implementado, testes executados e resultados, integrações ainda pendentes, riscos, custos recorrentes conhecidos e instruções de operação.

## 11. Regras para a IA executora

- Trabalhar na branch `organizacao/multi-clientes` ou criar uma branch de feature a partir dela. Nunca começar pela `main`.
- Antes de editar: ler este documento, o HTML original e todo o pacote de referência; inspecionar Git, Netlify e Supabase disponíveis.
- Não assumir que existe projeto Supabase conectado: a consulta feita em 05/12/2026 listou a organização `VTsuper`, mas retornou zero projetos. Solicitar Project Reference/acesso ou instruir como conectar; enquanto isso, gerar migrations e testes locais, sem inventar project ID.
- Não assumir acesso ao Netlify: nenhuma configuração de deploy foi confirmada. Solicitar conexão/identificadores ou documentar os passos necessários.
- Não modificar nem remover o `index.html` original até a nova aplicação estar testada e aprovada.
- Não inventar depoimentos, dados, políticas, telefone, horário, duração de serviços ou taxas.
- Se um dado estiver pendente, centralizar em configuração editável e sinalizar como “a confirmar”; não publicar placeholder enganoso.
- Trabalhar em etapas pequenas, verificar cada etapa com testes e explicar bloqueios reais. Não dizer que algo foi concluído sem executar e verificar.
- Entregar código executável, não apenas mockup, telas estáticas ou pseudocódigo.


---

## 12. Atualização de implementação — dezembro de 2026

### Aplicação e estilos

A aplicação React é inicializada por `src/main.tsx`. Esse ponto de entrada deve importar os três arquivos de estilo, nesta ordem:

1. `src/styles/global.css` — variáveis, estilos básicos e componentes compartilhados.
2. `src/styles/site.css` — apresentação do site público.
3. `src/styles/admin.css` — apresentação do painel administrativo.

A ausência dos imports de `site.css` e `admin.css` faz com que o conteúdo seja renderizado sem os estilos específicos das telas. Existe um teste de regressão em `tests/estilos-entrypoint.test.mjs` para impedir que esses imports sejam removidos acidentalmente.

### Gerenciamento de fotos dos serviços

A implementação do painel de serviços contempla adicionar, substituir, editar e remover imagens usando o bucket `izaine-galeria` do Supabase Storage. O editor oferece zoom, rotação, inclinação, reposicionamento, brilho, contraste, desfazer, refazer, restaurar e pré-visualização. O fluxo preserva a imagem original e atualiza os campos `imagem_url` e `imagem_original_url` do serviço.

A exibição pública das fotos dos serviços está integrada aos cartões da seção Serviços. A galeria pública independente permanece separada desse fluxo.

### Verificação e limitações

Os testes automatizados e o build devem ser executados na raiz do repositório com `npm test` e `npm run build`. A aprovação desses comandos não comprova, por si só, o funcionamento end-to-end do login, upload e edição no navegador. Esses fluxos ainda exigem validação visual e funcional em ambiente local antes de qualquer publicação.

Não executar migrations, alterar dados/políticas do Supabase ou publicar no Netlify sem revisão específica e autorização. A branch de trabalho é `organizacao/multi-clientes`; preservar `main`.
