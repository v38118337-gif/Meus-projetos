# Plano de execução — VL Studio

## Regras
- Trabalhar somente em `organizacao/multi-clientes` e dentro de `clientes/vl-studio/`.
- Preservar Izaine Sousa e o HTML histórico da raiz.
- Custo zero; não criar recursos pagos.
- Proteger credenciais, dados pessoais, banco e Storage.
- Não publicar produção sem build e validação de preview.

## Prioridades
1. Auditar código, dependências, scripts, Supabase, Edge Functions e políticas RLS.
2. Validar login administrativo e permissões de serviços, profissionais, horários, galeria e agendamentos.
3. Conferir dados comerciais e visuais contra informações confirmadas.
4. Executar build pelo workflow existente somente quando necessário e sem risco de cobrança.
5. Validar deploy/preview sem alterar produção prematuramente.
6. Atualizar a ficha operacional e este status.

## Segurança
Não executar migrações destrutivas, alterar usuários reais ou relaxar RLS para facilitar testes. Usar dados de teste isolados.
