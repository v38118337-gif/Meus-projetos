# Ficha do site — VL Studio de Beleza

- **Nome do site:** VL Studio de Beleza.
- **Cliente / responsável:** Valéria Guedes Limoni Malta.
- **Endereço:** Rua José Bonassa, 108 — Vila Feital, Mauá–SP, CEP 09333-400.
- **Hospedagem:** Netlify ainda precisa ser conectado/publicado como site separado para este cliente.
- **Login de hospedagem:** não informado.
- **Senha:** manter exclusivamente em cofre de senhas; nunca registrar neste documento ou no GitHub.
- **Domínio:** ainda não definido.
- **Registrador:** não informado.
- **Vencimento:** não aplicável até definição do domínio.
- **Banco de dados:** Supabase independente, projeto `rydeghrphfmdpchybtwe`, região `sa-east-1`.

## O que o site faz
Site institucional responsivo para apresentar o VL Studio de Beleza, seus serviços, galeria, avaliações e informações de contato.
Inclui painel administrativo com autenticação, gestão de serviços, profissionais, horários, galeria e status dos agendamentos.
Inclui solicitação pública de agendamento com validação no backend; a confirmação final é feita pela equipe do studio.

## Como rodar o site
1. Acesse a pasta `clientes/vl-studio`.
2. Execute `npm install` para instalar as dependências.
3. Execute `npm run dev` para iniciar localmente; use `npm run build` para gerar a versão de publicação.

## Última alteração
- **O que mudou:** implementação do site público, painel administrativo, bucket de imagens, Edge Function de agendamento e documentação de configuração.
- **Quando:** 09/12/2026.
- **Quem:** ChatGPT, a pedido do responsável pelo projeto.

## Pendências antes da publicação
- Criar o usuário owner no Supabase Auth e vinculá-lo a `staff_profiles` conforme `ADMIN-SETUP.md`.
- Cadastrar serviços, profissionais e horários reais.
- Confirmar preços, telefone, redes sociais e demais dados comerciais.
- Criar o site Netlify separado apontando para `clientes/vl-studio`.
- Executar build e teste final no ambiente de publicação.
