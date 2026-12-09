# Projeto do salão — cadastro em confirmação

Este diretório mantém o projeto do salão separado dos demais clientes do repositório.

## Estado atual
- Identificador interno do projeto: `vl-studio`.
- Nome público correto: **pendente de confirmação do responsável**.
- Endereço: **pendente de confirmação**.
- Não utilizar endereço ou dados de outra marca/arte como se fossem deste negócio.
- WhatsApp visto na arte enviada: (11) 96433-1946 — confirmar antes de publicar.
- Referências de serviços e preços vieram de uma arte enviada e precisam ser reconfirmadas antes de exibição pública.

## Banco de dados
Projeto Supabase independente: `rydeghrphfmdpchybtwe` (região `sa-east-1`).
O banco possui estrutura inicial para equipe, serviços, profissionais, clientes, agenda, galeria, avaliações, promoções e configurações.
Não inserir dados fictícios de endereço, horários, equipe ou promoções.

## Regras de trabalho
- Manter este projeto isolado em `clientes/vl-studio/`.
- Não alterar `clientes/izaine-sousa/`.
- Trabalhar somente na branch `organizacao/multi-clientes`; nunca enviar alterações para `main`.
- Não versionar segredos, chaves privadas ou senhas. Usar variáveis de ambiente e cofre de senhas.

## Próximas etapas
1. Confirmar nome público e endereço corretos.
2. Confirmar serviços, preços, telefone e horários.
3. Implementar o site e painel administrativo conectados ao Supabase.
4. Configurar armazenamento, políticas de acesso e publicação no Netlify.
