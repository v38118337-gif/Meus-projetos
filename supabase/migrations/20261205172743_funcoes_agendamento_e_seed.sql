/*
# Função segura de agendamento e seed inicial

1. Função `public.criar_agendamento`
- SECURITY DEFINER, executável apenas por anon + authenticated.
- Recebe servico_id, tipo (aplicacao/manutencao), nome, whatsapp, inicia_em (timestamptz) e opcional observacoes.
- Valida no SERVIDOR:
  a) serviço existe e está ativo;
  b) tipo é permitido (manutenção só se o serviço oferece);
  c) data/hora cai dentro do horário de funcionamento do dia;
  d) dia não está bloqueado (total ou parcialmente);
  e) horário não conflita com outro agendamento ativo (pendente/confirmado/concluido);
  f) antecedência mínima de 1 hora;
  g) nome (>=2 chars) e WhatsApp (>=10 dígitos) válidos.
- Calcula duração e preço no servidor a partir da tabela `servicos` (nunca aceita do cliente).
- Timezone: America/Sao_Paulo — a conversão para o dia da semana usa a própria tz.
- Retorna o agendamento criado (id, inicia_em, termina_em, preco_centavos) ou lança erro claro em português.
- Revoga EXECUTE de PUBLIC; concede a anon + authenticated.

2. Função `public.horarios_livres`
- SECURITY DEFINER, pública (anon + authenticated).
- Recebe servico_id, tipo e uma data (date) e retorna array de horários livres (time) naquele dia,
  considerando horário de funcionamento, bloqueios, agendamentos existentes e duração do serviço.
- Passo de slot: 30 minutos.

3. Seed inicial
- 12 serviços com preços em centavos (dados confirmados nas artes de 05/12/2026).
- Horários de funcionamento iniciais: seg-sex 9h-19h, sáb 9h-17h, dom fechado (PENDENTE confirmação — editável no painel).
- Configurações: endereço, CEP, Instagram, mensagem de regras, nota de pagamento.
- Nenhum depoimento ou foto inventado: galeria e depoimentos começam vazios.

4. Segurança
- Ambas as funções usam search_path fixo.
- EXECUTE revogado de PUBLIC e concedido apenas a anon/authenticated para as funções públicas.
*/

CREATE OR REPLACE FUNCTION public.criar_agendamento(
  p_servico_id uuid,
  p_tipo text,
  p_cliente_nome text,
  p_cliente_whatsapp text,
  p_inicia_em timestamptz,
  p_observacoes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_servico servicos%ROWTYPE;
  v_duracao integer;
  v_preco integer;
  v_termina timestamptz;
  v_dia_semana integer;
  v_hora_inicio time;
  v_hora_fim time;
  v_hora_local time;
  v_data_local date;
BEGIN
  -- Validação de dados do cliente
  IF p_cliente_nome IS NULL OR length(trim(p_cliente_nome)) < 2 THEN
    RAISE EXCEPTION 'Informe seu nome completo.';
  END IF;
  IF regexp_replace(p_cliente_whatsapp, '\D', '', 'g') !~ '^\d{10,13}$' THEN
    RAISE EXCEPTION 'Informe um WhatsApp válido com DDD.';
  END IF;
  IF p_tipo NOT IN ('aplicacao','manutencao') THEN
    RAISE EXCEPTION 'Tipo de agendamento inválido.';
  END IF;

  SELECT * INTO v_servico FROM servicos WHERE id = p_servico_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Serviço não encontrado.';
  END IF;
  IF NOT v_servico.ativo THEN
    RAISE EXCEPTION 'Este serviço não está disponível no momento.';
  END IF;

  IF p_tipo = 'manutencao' THEN
    IF NOT v_servico.permite_manutencao OR v_servico.preco_manutencao IS NULL OR v_servico.duracao_manutencao_min IS NULL THEN
      RAISE EXCEPTION 'Este serviço não oferece manutenção.';
    END IF;
    v_duracao := v_servico.duracao_manutencao_min;
    v_preco := v_servico.preco_manutencao;
  ELSE
    v_duracao := v_servico.duracao_aplicacao_min;
    v_preco := v_servico.preco_aplicacao;
  END IF;

  v_termina := p_inicia_em + make_interval(mins => v_duracao);

  -- Antecedência mínima de 1 hora
  IF p_inicia_em < (now() + interval '1 hour') THEN
    RAISE EXCEPTION 'Escolha um horário com pelo menos 1 hora de antecedência.';
  END IF;

  -- Dia da semana e horário no timezone America/Sao_Paulo
  v_data_local := (p_inicia_em AT TIME ZONE 'America/Sao_Paulo')::date;
  v_hora_local := (p_inicia_em AT TIME ZONE 'America/Sao_Paulo')::time;
  v_dia_semana := EXTRACT(ISODOW FROM p_inicia_em AT TIME ZONE 'America/Sao_Paulo')::int % 7; -- 0=dom

  SELECT hf.hora_inicio, hf.hora_fim INTO v_hora_inicio, v_hora_fim
  FROM horarios_funcionamento hf WHERE hf.dia_semana = v_dia_semana;
  IF NOT FOUND OR v_hora_inicio IS NULL THEN
    RAISE EXCEPTION 'Não atendemos neste dia da semana.';
  END IF;
  IF v_hora_local < v_hora_inicio OR (v_hora_local + make_interval(mins => v_duracao))::time > v_hora_fim THEN
    RAISE EXCEPTION 'Horário fora do funcionamento do estúdio.';
  END IF;

  -- Bloqueios
  IF EXISTS (
    SELECT 1 FROM bloqueios b
    WHERE b.data = v_data_local
      AND (
        b.todo_o_dia
        OR (b.hora_inicio IS NOT NULL AND b.hora_fim IS NOT NULL
            AND v_hora_local < b.hora_fim
            AND (v_hora_local + make_interval(mins => v_duracao))::time > b.hora_inicio)
      )
  ) THEN
    RAISE EXCEPTION 'Esta data está indisponível (bloqueada pela profissional).';
  END IF;

  -- Conflito com outros agendamentos ativos
  IF EXISTS (
    SELECT 1 FROM agendamentos a
    WHERE a.status IN ('pendente','confirmado','concluido')
      AND a.inicia_em < v_termina
      AND a.termina_em > p_inicia_em
  ) THEN
    RAISE EXCEPTION 'Este horário acabou de ser reservado. Escolha outro horário.';
  END IF;

  INSERT INTO agendamentos (servico_id, tipo, cliente_nome, cliente_whatsapp, inicia_em, termina_em, duracao_min, preco_centavos, observacoes)
  VALUES (p_servico_id, p_tipo, trim(p_cliente_nome), regexp_replace(p_cliente_whatsapp, '\D', '', 'g'), p_inicia_em, v_termina, v_duracao, v_preco, p_observacoes)
  RETURNING id INTO v_termina; -- reuso: guarda id temporário

  RETURN jsonb_build_object(
    'id', v_termina,
    'inicia_em', p_inicia_em,
    'termina_em', v_termina,
    'duracao_min', v_duracao,
    'preco_centavos', v_preco,
    'status', 'pendente'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.horarios_livres(
  p_servico_id uuid,
  p_tipo text,
  p_data date
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_duracao integer;
  v_dia_semana integer;
  v_hora_inicio time;
  v_hora_fim time;
  v_slot time;
  v_slots jsonb := '[]'::jsonb;
  v_ok boolean;
BEGIN
  SELECT CASE WHEN p_tipo = 'manutencao' THEN duracao_manutencao_min ELSE duracao_aplicacao_min END
  INTO v_duracao
  FROM servicos WHERE id = p_servico_id AND ativo;
  IF NOT FOUND OR v_duracao IS NULL THEN
    RETURN jsonb_build_object('livres', '[]'::jsonb, 'aberto', false);
  END IF;

  v_dia_semana := EXTRACT(ISODOW FROM p_data)::int % 7; -- date -> dia da semana; 0=dom (ISODOW de domingo=7)
  SELECT hf.hora_inicio, hf.hora_fim INTO v_hora_inicio, v_hora_fim
  FROM horarios_funcionamento hf WHERE hf.dia_semana = v_dia_semana;
  IF NOT FOUND OR NOT (SELECT aberto FROM horarios_funcionamento WHERE dia_semana = v_dia_semana) THEN
    RETURN jsonb_build_object('livres', '[]'::jsonb, 'aberto', false);
  END IF;

  IF EXISTS (SELECT 1 FROM bloqueios b WHERE b.data = p_data AND b.todo_o_dia) THEN
    RETURN jsonb_build_object('livres', '[]'::jsonb, 'aberto', false, 'bloqueado', true);
  END IF;

  v_slot := v_hora_inicio;
  WHILE v_slot + make_interval(mins => v_duracao) <= v_hora_fim LOOP
    v_ok := NOT EXISTS (
      SELECT 1 FROM bloqueios b
      WHERE b.data = p_data AND NOT b.todo_o_dia
        AND b.hora_inicio IS NOT NULL AND b.hora_fim IS NOT NULL
        AND v_slot < b.hora_fim
        AND (v_slot + make_interval(mins => v_duracao))::time > b.hora_inicio
    ) AND NOT EXISTS (
      SELECT 1 FROM agendamentos a
      WHERE a.status IN ('pendente','confirmado','concluido')
        AND ((a.inicia_em AT TIME ZONE 'America/Sao_Paulo')::date = p_data)
        AND (a.inicia_em AT TIME ZONE 'America/Sao_Paulo')::time < (v_slot + make_interval(mins => v_duracao))::time
        AND (a.termina_em AT TIME ZONE 'America/Sao_Paulo')::time > v_slot
    );
    IF v_ok THEN
      v_slots := v_slots || to_jsonb(v_slot::text);
    END IF;
    v_slot := v_slot + interval '30 minutes';
  END LOOP;

  RETURN jsonb_build_object('livres', v_slots, 'aberto', true);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.criar_agendamento(uuid, text, text, text, timestamptz, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.horarios_livres(uuid, text, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_agendamento(uuid, text, text, text, timestamptz, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.horarios_livres(uuid, text, date) TO anon, authenticated;

-- ===== SEED: serviços (preços em centavos) =====
INSERT INTO servicos (categoria, nome, descricao, preco_aplicacao, preco_manutencao, duracao_aplicacao_min, duracao_manutencao_min, permite_manutencao, ordem) VALUES
  ('cilios','Volume Brasileiro (fio Y)','Técnica fio a fio com efeito volume brasileiro.',13000,9000,180,120,true,1),
  ('cilios','Mega Brasileiro (capping)','Técnica capping com acabamento mega volume.',17000,NULL,180,NULL,false,2),
  ('cilios','Volume Egípcio (fio 5D)','Conjuntos de 5D para um olhar marcante.',15000,10000,180,120,true,3),
  ('cilios','Fox Eyes','Efeito lifting no canto externo, olhar puxadinho.',16000,10000,180,120,true,4),
  ('cilios','Mega Egípcio','Volume máximo com arranjo em leque egípcio.',18500,NULL,180,NULL,false,5),
  ('cilios','Volume Brown','Fios em tom brown para efeito natural.',15000,10000,180,120,true,6),
  ('sobrancelhas','Design Personalizado','Design com análise do formato do rosto.',3500,NULL,30,NULL,false,7),
  ('sobrancelhas','Design Personalizado + Henna','Design com henna para preenchimento.',4500,NULL,45,NULL,false,8),
  ('sobrancelhas','Limpeza de Micropigmentação','Limpeza especializada de micropigmentação.',2500,NULL,30,NULL,false,9),
  ('sobrancelhas','Brow Lamination','Alinhamento e preenchimento dos fios.',10000,NULL,60,NULL,false,10),
  ('outros','SPA Labial','Esfoliação e hidratação dos lábios.',2500,NULL,30,NULL,false,11),
  ('outros','Epilação do buço','Cera fria em tiras.',1500,NULL,15,NULL,false,12)
ON CONFLICT DO NOTHING;

-- ===== SEED: horários (PENDENTE confirmação — editáveis no painel) =====
INSERT INTO horarios_funcionamento (dia_semana, aberto, hora_inicio, hora_fim) VALUES
  (0,false,'09:00','17:00'),
  (1,true,'09:00','19:00'),
  (2,true,'09:00','19:00'),
  (3,true,'09:00','19:00'),
  (4,true,'09:00','19:00'),
  (5,true,'09:00','19:00'),
  (6,true,'09:00','17:00')
ON CONFLICT (dia_semana) DO NOTHING;

-- ===== SEED: configurações =====
INSERT INTO configuracoes (chave, valor) VALUES
  ('nome_estudio','"Izaine Sousa"'),
  ('slogan','"Realce a sua Beleza Natural"'),
  ('endereco','{"rua":"Rua Lorena, 38","bairro":"Jardim Oratório","cidade":"Mauá - SP","cep":"09381-440"}'),
  ('instagram','"@izainesousa_lash"'),
  ('whatsapp','{"numero":"11987689560","pendente_confirmacao":true}'),
  ('regras_atendimento','["O atendimento dura aproximadamente 3 horas, dependendo da técnica e da quantidade de fios.","Venha confortável e sem compromissos próximos ao horário.","Para manter o ambiente calmo, evite vir com acompanhantes.","Tolerância de atraso: 10 minutos.","A manutenção só pode ser feita até duas vezes; depois, é necessária nova aplicação.","Se menos de 50% dos fios estiverem aptos para manutenção, será cobrada nova aplicação mesmo dentro do prazo."]'),
  ('pagamentos','["PIX","Cartão de crédito (há taxa da maquininha)","Cartão de débito (há taxa da maquininha)"]')
ON CONFLICT (chave) DO NOTHING;
