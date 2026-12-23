# Fluxo autônomo de desenvolvimento

Este padrão vale para todos os clientes atuais e futuros deste repositório.

## Ciclo
Identificar objetivo → ler regras e especificação → verificar branch/estado → planejar → implementar → testar → corrigir → revisar → documentar → validar preview.

## Custo zero
Não ativar serviços, APIs, créditos, upgrades, builds ou automações que possam gerar cobrança. Verificar limites gratuitos antes de usar recursos externos. Em caso de dúvida, interromper a opção e buscar alternativa gratuita.

## Isolamento
Cada cliente possui código, dados, credenciais, banco, armazenamento e deploy próprios. Nunca reutilizar secrets nem alterar arquivos de outro cliente por conveniência.

## Novo cliente
Criar `clientes/<slug>/` com README, ESPECIFICACAO, PLANO e STATUS. Registrar apenas fatos confirmados e marcar o restante como pendente.

## Entrega
Distinguir código alterado, testes executados, build, preview e publicação. Registrar comandos e resultados; não declarar pronto sem evidência.
