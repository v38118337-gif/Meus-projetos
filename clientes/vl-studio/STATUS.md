# Estado atual — VL Studio

## Contexto confirmado
- Projeto independente em `clientes/vl-studio/`.
- README descreve site institucional, painel Supabase, gestão de serviços/profissionais/horários/galeria e solicitações de agendamento.
- Há ficha operacional em `FICHA-DO-SITE.md` e instruções de primeiro admin em `ADMIN-SETUP.md`.
- Existe workflow `.github/workflows/vl-studio-build.yml`, acionado por push na branch `organizacao/multi-clientes` quando arquivos do VL Studio ou o próprio workflow mudam.
- O README registra Netlify como planejado; confirmar configuração real antes de assumir deploy ativo.

## Verificação desta rodada
- README e ficha operacional lidos.
- Build/testes: não executados.
- Workflow: apenas inspecionado; nenhuma execução iniciada.
- Supabase e deploy: não alterados.

## Próximas tarefas
1. Ler configuração, scripts, componentes, Edge Function e migrations.
2. Revisar autenticação, RLS e Storage sem expor secrets.
3. Executar build em ambiente gratuito e disponível.
4. Confirmar estado real do Netlify e validar preview.
5. Atualizar ficha e status com evidências.
