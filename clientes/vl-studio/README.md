# VL Studio de Beleza

Site institucional responsivo com integração ao Supabase, painel administrativo protegido e solicitação de agendamento.

## Identificação
- **Responsável:** Valéria Guedes Limoni Malta.
- **Endereço:** Rua José Bonassa, 108 — Vila Feital, Mauá–SP, CEP 09333-400.
- **Projeto Supabase:** `rydeghrphfmdpchybtwe` (sa-east-1).
- **Hospedagem:** Netlify planejado; criar um site separado apontando para esta pasta.

## Executar localmente
1. Entre nesta pasta: `cd clientes/vl-studio`.
2. Instale dependências: `npm install`.
3. Inicie: `npm run dev`.

## Recursos implementados
- Site público com apresentação, serviços dinâmicos, galeria, avaliações e endereço.
- Painel em `/admin` com autenticação Supabase.
- Cadastro e ativação de serviços e profissionais, com vínculo entre eles.
- Configuração de horários de funcionamento.
- Upload de imagens para o Supabase Storage.
- Gestão do estado dos agendamentos.
- Solicitação pública de agendamento com validação no banco de dados.
- Bucket de galeria com leitura pública e escrita restrita à equipe autorizada.

## Configuração inicial
Leia [ADMIN-SETUP.md](./ADMIN-SETUP.md) para criar o primeiro usuário administrador e configurar o Netlify.

## Regras do repositório
- Este projeto fica isolado em `clientes/vl-studio/`.
- Trabalhar somente na branch `organizacao/multi-clientes`.
- Não modificar `main`, `index.html` da raiz ou `clientes/izaine-sousa/`.
- Nunca versionar senhas, service_role ou chaves secretas.
