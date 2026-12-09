# VL Studio de Beleza

Este diretório mantém o projeto do salão separado dos demais clientes do repositório.

## Identificação
- Identificador interno: `vl-studio`.
- Nome do negócio: **VL Studio de Beleza**.
- Responsável: **Valéria Guedes Limoni Malta**.
- Endereço informado: **Rua José Bonassa, 108**.
- Cidade, bairro e CEP: ainda não informados; não completar por suposição.
- WhatsApp visto na arte enviada: (11) 96433-1946 — confirmar antes de publicar.
- Serviços e preços vistos na arte precisam ser reconfirmados antes de exibição pública.

## Banco de dados
Projeto Supabase independente: `rydeghrphfmdpchybtwe` (região `sa-east-1`).
O banco possui estrutura inicial para equipe, serviços, profissionais, clientes, agenda, galeria, avaliações, promoções e configurações.
As configurações de identificação e endereço foram registradas em `site_settings`; nenhum dado de outra marca foi reutilizado.

## Regras de trabalho
- Manter este projeto isolado em `clientes/vl-studio/`.
- Não alterar `clientes/izaine-sousa/`.
- Trabalhar somente na branch `organizacao/multi-clientes`; nunca enviar alterações para `main`.
- Não versionar segredos, chaves privadas ou senhas. Usar variáveis de ambiente e cofre de senhas.

## Próximas etapas
1. Confirmar cidade, bairro e CEP do endereço.
2. Confirmar serviços, preços, telefone e horários.
3. Implementar o site e painel administrativo conectados ao Supabase.
4. Configurar armazenamento, políticas de acesso e publicação no Netlify.
