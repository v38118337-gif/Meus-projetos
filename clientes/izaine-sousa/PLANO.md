# Plano de execução — Izaine Sousa

## Regras
- Trabalhar somente na branch `organizacao/multi-clientes` e dentro de `clientes/izaine-sousa/`.
- Preservar o HTML histórico da raiz e o projeto VL Studio.
- Custo zero; não ativar serviços pagos.
- Não expor credenciais nem alterar banco/RLS sem auditoria e rollback.

## Prioridades
1. Corrigir o contrato de autenticação: `App.tsx` espera `isAdmin`, mas `auth.ts` não exporta essa função na versão auditada.
2. Definir restauração assíncrona da sessão e validação real em `admin_users`, mantendo RLS como proteção efetiva.
3. Executar type-check e build `npm run build`.
4. Auditar e testar o editor de textos em `AbaTextosSite.tsx`.
5. Auditar o fluxo de imagens, identificando URLs repetidas e usos distintos sem duplicar registros/sistemas.
6. Validar `dist`, configuração Netlify e preview antes de produção.
7. Atualizar a ficha do site e este status.

## Critério
Nenhuma correção será considerada concluída até passar por build/testes disponíveis e revisão do fluxo administrativo.
