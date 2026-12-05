/*
# Correção da função criar_agendamento

1. Correção
- A função anterior reusava a variável v_termina para guardar tanto o fim do atendimento quanto o id criado (RETURNING id INTO v_termina), corrompendo os dois valores.
- Agora usa variáveis separadas v_id (id criado) e v_termina (horário de término).

2. Segurança
- Sem mudanças de políticas: mesmas concessões da migration anterior (reaplicadas por segurança).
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
  v_id uuid;
  v_dia_semana integer;
  v_hora_inicio time;
  v_hora_fim time;
  v_hora_local time;
  v_data_local date;
BEGIN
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

  IF p_inicia_em < (now() + interval '1 hour') THEN
    RAISE EXCEPTION 'Escolha um horário com pelo menos 1 hora de antecedência.';
  END IF;

  v_data_local := (p_inicia_em AT TIME ZONE 'America/Sao_Paulo')::date;
  v_hora_local := (p_inicia_em AT TIME ZONE 'America/Sao_Paulo')::time;
  v_dia_semana := EXTRACT(ISODOW FROM p_inicia_em AT TIME ZONE 'America/Sao_Paulo')::int % 7;

  SELECT hf.hora_inicio, hf.hora_fim INTO v_hora_inicio, v_hora_fim
  FROM horarios_funcionamento hf WHERE hf.dia_semana = v_dia_semana;
  IF NOT FOUND OR v_hora_inicio IS NULL THEN
    RAISE EXCEPTION 'Não atendemos neste dia da semana.';
  END IF;
  IF v_hora_local < v_hora_inicio OR (v_hora_local + make_interval(mins => v_duracao))::time > v_hora_fim THEN
    RAISE EXCEPTION 'Horário fora do funcionamento do estúdio.';
  END IF;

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
  RETURNING id INTO v_id;

  RETURN jsonb_build_object(
    'id', v_id,
    'inicia_em', p_inicia_em,
    'termina_em', v_termina,
    'duracao_min', v_duracao,
    'preco_centavos', v_preco,
    'status', 'pendente'
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.criar_agendamento(uuid, text, text, text, timestamptz, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_agendamento(uuid, text, text, text, timestamptz, text) TO anon, authenticated;
