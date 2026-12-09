# Supabase — VL Studio

Projeto remoto: `rydeghrphfmdpchybtwe` (sa-east-1).

## Componentes provisionados

- Bucket `vl-studio-gallery`: público para leitura; upload, alteração e exclusão exigem perfil manager/owner via `private.is_manager()`.
- Edge Function `public-booking`: recebe solicitações públicas, valida serviço/profissional/expediente/fechamentos, cria o cliente se necessário e grava o agendamento como `pending`.
- A função é executada sem JWT obrigatório porque o formulário é público. Ela usa a chave secreta do projeto somente no ambiente gerenciado da Edge Function (`SUPABASE_SECRET_KEYS` ou `SUPABASE_SERVICE_ROLE_KEY`), nunca no navegador.
- Limite de cinco tentativas por janela de 15 minutos por IP com hash SHA-256; o IP original não é armazenado.
- A tabela `appointments` mantém a constraint de exclusão que impede sobreposição de horários ativos por profissional.

## Segurança

- Não conceder a chave secret/service_role ao frontend.
- O painel usa Supabase Auth e verifica `staff_profiles.role` e `active`.
- O site público consulta apenas os registros publicados/ativos sujeitos às policies existentes.
- Não foi criada conta administrativa automaticamente. Siga `../ADMIN-SETUP.md`.

## Manutenção

O código-fonte da Edge Function está em `functions/public-booking/index.ts`. A versão atualmente implantada no Supabase foi verificada como ativa. Mudanças futuras devem ser testadas e implantadas novamente no projeto remoto.
