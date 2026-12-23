# Plano geral — projetos de clientes

## Diretrizes
- Branch de trabalho: `organizacao/multi-clientes`; não alterar `main`.
- Custo zero; sem serviços ou créditos pagos.
- Isolamento estrito por cliente.
- Preservar arquivos históricos e deploys existentes.

## Etapas
1. Auditar separadamente cada projeto, dependências, scripts, banco, armazenamento, variáveis (sem ler/expor secrets), hospedagem e testes.
2. Reconciliar documentação histórica com o código e os serviços atuais.
3. Corrigir primeiro falhas de build, autenticação, segurança e perda de dados.
4. Melhorar experiência, responsividade, acessibilidade e desempenho.
5. Testar alterações e validar preview antes de produção.
6. Atualizar ficha do site, plano e status após cada etapa.

## Projetos conhecidos
- Izaine Sousa: aplicação React/TypeScript/Vite com Supabase e editor administrativo de textos presente na branch atual. A auditoria encontrou uma importação `isAdmin` sem export correspondente em `auth.ts`; verificar e corrigir antes de considerar a build válida.
- VL Studio: aplicação separada em `clientes/vl-studio/`, com workflow GitHub Actions de build próprio. Validar workflow e build sem consumir recursos pagos.
- Novos clientes: iniciar com README, ESPECIFICACAO, PLANO e STATUS, além de variáveis de exemplo sem credenciais.

## Critério de conclusão
Registrar arquivos alterados, comandos, resultados de testes, estado de deploy, pendências e próximo passo. Não afirmar que build, publicação ou teste real foi concluído sem evidência.
