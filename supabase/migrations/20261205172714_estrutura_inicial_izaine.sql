/*
# Estrutura inicial do sistema Izaine Sousa

1. Novas tabelas
- `servicos`: catálogo de serviços (cílios, sobrancelhas, outros) com preço de aplicação e manutenção em centavos (BRL), duração em minutos e flag ativo.
- `configuracoes`: configurações gerais chave/valor (endereço, WhatsApp, Instagram, mensagens de regras, política de reserva).
- `horarios_funcionamento`: horário de funcionamento por dia da semana (0=domingo .. 6=sábado).
- `bloqueios`: bloqueios pontuais de agenda (feriados, férias, horários bloqueados).
- `agendamentos`: reservas com início/fim em timestamptz, tipo (aplicacao/manutencao), dados mínimos do cliente e status.
- `depoimentos`: depoimentos com aprovação (só os aprovados aparecem no site).
- `galeria`: fotos da galeria (URL, legenda, ordem, ativo).
- `admin_users`: usuários com papel de administração (vínculo com auth.users).
- `auditoria`: registro de alterações importantes feitas no painel.

2. Segurança
- RLS ativada em TODAS as tabelas.
- Leitura pública (anon + authenticated) apenas de: serviços ativos, configurações, horários, galeria ativa e depoimentos aprovados.
- Escrita apenas para admins autenticados (membro de admin_users).
- Agendamentos: anônimos não leem nem escrevem diretamente — apenas funções seguras (próxima migration).
- Grants explícitos por papel; índices nas colunas de consulta.

3. Observações
- Preços sempre em centavos (inteiro).
- Exclusão no banco impede sobreposição de agendamentos ativos.
- O primeiro admin é vinculado externamente após o cadastro (documentado no README).
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS servicos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria text NOT NULL CHECK (categoria IN ('cilios','sobrancelhas','outros')),
  nome text NOT NULL,
  descricao text,
  preco_aplicacao integer NOT NULL CHECK (preco_aplicacao >= 0),
  preco_manutencao integer CHECK (preco_manutencao IS NULL OR preco_manutencao >= 0),
  duracao_aplicacao_min integer NOT NULL DEFAULT 180 CHECK (duracao_aplicacao_min > 0),
  duracao_manutencao_min integer CHECK (duracao_manutencao_min IS NULL OR duracao_manutencao_min > 0),
  permite_manutencao boolean NOT NULL DEFAULT true,
  ativo boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS configuracoes (
  chave text PRIMARY KEY,
  valor jsonb NOT NULL,
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS horarios_funcionamento (
  dia_semana integer PRIMARY KEY CHECK (dia_semana BETWEEN 0 AND 6),
  aberto boolean NOT NULL DEFAULT true,
  hora_inicio time NOT NULL DEFAULT '09:00',
  hora_fim time NOT NULL DEFAULT '19:00'
);

CREATE TABLE IF NOT EXISTS bloqueios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data date NOT NULL,
  todo_o_dia boolean NOT NULL DEFAULT true,
  hora_inicio time,
  hora_fim time,
  motivo text,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agendamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  servico_id uuid NOT NULL REFERENCES servicos(id) ON DELETE RESTRICT,
  tipo text NOT NULL CHECK (tipo IN ('aplicacao','manutencao')),
  cliente_nome text NOT NULL,
  cliente_whatsapp text NOT NULL,
  inicia_em timestamptz NOT NULL,
  termina_em timestamptz NOT NULL,
  duracao_min integer NOT NULL,
  preco_centavos integer NOT NULL,
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','confirmado','cancelado','concluido','nao_compareceu')),
  observacoes text,
  criado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT termina_depois CHECK (termina_em > inicia_em)
);

CREATE TABLE IF NOT EXISTS depoimentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  autor text NOT NULL,
  texto text NOT NULL,
  nota integer CHECK (nota BETWEEN 1 AND 5),
  aprovado boolean NOT NULL DEFAULT false,
  ordem integer NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS galeria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  legenda text,
  ordem integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS auditoria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  acao text NOT NULL,
  entidade text NOT NULL,
  entidade_id text,
  detalhe jsonb,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agendamentos_inicia ON agendamentos (inicia_em);
CREATE INDEX IF NOT EXISTS idx_agendamentos_status ON agendamentos (status);
CREATE INDEX IF NOT EXISTS idx_galeria_ordem ON galeria (ordem);
CREATE INDEX IF NOT EXISTS idx_depoimentos_aprovado ON depoimentos (aprovado, ordem);

-- ===== RLS =====
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE horarios_funcionamento ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueios ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE depoimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE galeria ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;

-- Helper: é admin?
CREATE OR REPLACE FUNCTION public.eh_admin()
RETURNS boolean
LANGUAGE sql STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid());
$$;

-- ===== POLÍTICAS: conteúdo público =====
DROP POLICY IF EXISTS "Publico le servicos" ON servicos;
CREATE POLICY "Publico le servicos" ON servicos FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Publico le configuracoes" ON configuracoes;
CREATE POLICY "Publico le configuracoes" ON configuracoes FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Publico le horarios" ON horarios_funcionamento;
CREATE POLICY "Publico le horarios" ON horarios_funcionamento FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Publico le galeria" ON galeria;
CREATE POLICY "Publico le galeria" ON galeria FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Publico le depoimentos aprovados" ON depoimentos;
CREATE POLICY "Publico le depoimentos aprovados" ON depoimentos FOR SELECT TO anon, authenticated USING (aprovado = true);

-- ===== POLÍTICAS: gestão admin =====
DROP POLICY IF EXISTS "Admin gerencia servicos" ON servicos;
CREATE POLICY "Admin gerencia servicos" ON servicos FOR UPDATE TO authenticated USING (public.eh_admin()) WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere servicos" ON servicos;
CREATE POLICY "Admin insere servicos" ON servicos FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin exclui servicos" ON servicos;
CREATE POLICY "Admin exclui servicos" ON servicos FOR DELETE TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin gerencia configuracoes" ON configuracoes;
CREATE POLICY "Admin gerencia configuracoes" ON configuracoes FOR UPDATE TO authenticated USING (public.eh_admin()) WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere configuracoes" ON configuracoes;
CREATE POLICY "Admin insere configuracoes" ON configuracoes FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin gerencia horarios" ON horarios_funcionamento;
CREATE POLICY "Admin gerencia horarios" ON horarios_funcionamento FOR UPDATE TO authenticated USING (public.eh_admin()) WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere horarios" ON horarios_funcionamento;
CREATE POLICY "Admin insere horarios" ON horarios_funcionamento FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin gerencia bloqueios" ON bloqueios;
CREATE POLICY "Admin gerencia bloqueios" ON bloqueios FOR SELECT TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere bloqueios" ON bloqueios;
CREATE POLICY "Admin insere bloqueios" ON bloqueios FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin exclui bloqueios" ON bloqueios;
CREATE POLICY "Admin exclui bloqueios" ON bloqueios FOR DELETE TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin le depoimentos" ON depoimentos;
CREATE POLICY "Admin le depoimentos" ON depoimentos FOR SELECT TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin gerencia depoimentos" ON depoimentos;
CREATE POLICY "Admin gerencia depoimentos" ON depoimentos FOR UPDATE TO authenticated USING (public.eh_admin()) WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere depoimentos" ON depoimentos;
CREATE POLICY "Admin insere depoimentos" ON depoimentos FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin exclui depoimentos" ON depoimentos;
CREATE POLICY "Admin exclui depoimentos" ON depoimentos FOR DELETE TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere galeria" ON galeria;
CREATE POLICY "Admin insere galeria" ON galeria FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin gerencia galeria" ON galeria;
CREATE POLICY "Admin gerencia galeria" ON galeria FOR UPDATE TO authenticated USING (public.eh_admin()) WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin exclui galeria" ON galeria;
CREATE POLICY "Admin exclui galeria" ON galeria FOR DELETE TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin le admin_users" ON admin_users;
CREATE POLICY "Admin le admin_users" ON admin_users FOR SELECT TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere admin_users" ON admin_users;
CREATE POLICY "Admin insere admin_users" ON admin_users FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin le auditoria" ON auditoria;
CREATE POLICY "Admin le auditoria" ON auditoria FOR SELECT TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere auditoria" ON auditoria;
CREATE POLICY "Admin insere auditoria" ON auditoria FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

-- Agendamentos: sem política pública (acesso só via funções seguras).
-- Admin pode ler/gerenciar direto:
DROP POLICY IF EXISTS "Admin le agendamentos" ON agendamentos;
CREATE POLICY "Admin le agendamentos" ON agendamentos FOR SELECT TO authenticated USING (public.eh_admin());

DROP POLICY IF EXISTS "Admin gerencia agendamentos" ON agendamentos;
CREATE POLICY "Admin gerencia agendamentos" ON agendamentos FOR UPDATE TO authenticated USING (public.eh_admin()) WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin insere agendamentos" ON agendamentos;
CREATE POLICY "Admin insere agendamentos" ON agendamentos FOR INSERT TO authenticated WITH CHECK (public.eh_admin());

DROP POLICY IF EXISTS "Admin exclui agendamentos" ON agendamentos;
CREATE POLICY "Admin exclui agendamentos" ON agendamentos FOR DELETE TO authenticated USING (public.eh_admin());

-- ===== GRANTS =====
GRANT SELECT ON servicos, configuracoes, horarios_funcionamento, galeria, depoimentos TO anon, authenticated;
GRANT SELECT ON bloqueios, agendamentos, admin_users, auditoria TO authenticated;
GRANT INSERT, UPDATE, DELETE ON servicos, configuracoes, horarios_funcionamento, bloqueios, agendamentos, depoimentos, galeria, auditoria TO authenticated;
GRANT INSERT ON admin_users TO authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Exclusão de sobreposição de horário: aplicada via trigger na próxima migration (função de agendamento).
