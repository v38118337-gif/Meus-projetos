# Configuração inicial do painel — VL Studio

O painel fica em `/admin` e autentica pelo Supabase Auth. Não existe cadastro público de administradores.

## Criar o primeiro acesso

1. No Supabase, abra **Authentication → Users** e crie o usuário da responsável com o e-mail escolhido e uma senha forte.
2. No SQL Editor do projeto `rydeghrphfmdpchybtwe`, execute o comando abaixo, substituindo o e-mail pelo mesmo usado no Auth:

```sql
insert into public.staff_profiles (user_id, full_name, role, active)
select id, 'Valéria Guedes Limoni Malta', 'owner', true
from auth.users
where email = 'COLOQUE-O-EMAIL-AQUI'
on conflict (user_id) do update
set full_name = excluded.full_name, role = 'owner', active = true;
```

3. Acesse `/admin` no domínio publicado e entre com o e-mail e a senha criados.

## Configuração do Netlify

Crie um site separado para este cliente, conectando o repositório `v38118337-gif/Meus-projetos` à branch `organizacao/multi-clientes`.

- Base directory: `clientes/vl-studio`
- Build command: `npm run build`
- Publish directory: `dist`
- Configuration file path: `clientes/vl-studio/netlify.toml` (para não usar o arquivo de configuração da Izaine na raiz)
- Variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (o projeto já possui fallback público no cliente; nunca adicione service_role/secret key).

O arquivo `netlify.toml` desta pasta contém o comando e as regras de rota do painel. Ao configurar o site, selecione este caminho como arquivo de configuração. Não altere o `netlify.toml` da raiz, que pertence ao site Izaine.

## Segurança e operação

- O site usa somente a chave publishable, própria para aplicações públicas. A segurança dos dados é aplicada por RLS.
- O Storage usa o bucket público `vl-studio-gallery` apenas para leitura pública; upload, alteração e exclusão exigem perfil de gerente/owner.
- Os pedidos públicos passam pela Edge Function `public-booking`, que usa a chave secreta somente no ambiente servidor, aplica limite de tentativas, valida serviço, profissional, expediente, fechamento e conflito de horário e grava o pedido como `pending`.
- Não existe conta administrativa pré-criada; o passo acima é obrigatório antes de entrar no painel.
- Cadastre primeiro serviços e profissionais, vinculando os serviços que cada profissional realiza. Depois configure os horários na aba **Horários** do painel; o formulário público libera opções conforme essa tabela.
- Confirme preços, telefone, horários e dados comerciais com a responsável antes de divulgar.
