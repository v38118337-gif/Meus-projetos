import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const secretMap = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
const serviceKey = secretMap.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!supabaseUrl || !serviceKey) throw new Error('Supabase server credentials are unavailable.');

const admin = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function cleanPhone(value: unknown) {
  return String(value || '').replace(/[^0-9]/g, '');
}

async function hash(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return response({ error: 'Método não permitido.' }, 405);

  try {
    const body = await req.json();
    if (body.website) return response({ ok: true });
    const name = String(body.name || '').trim();
    const phone = cleanPhone(body.phone);
    const email = String(body.email || '').trim();
    const serviceId = String(body.service_id || '');
    const professionalId = String(body.professional_id || '');
    const startsAt = new Date(body.starts_at);
    const notes = String(body.notes || '').trim().slice(0, 500);

    if (name.length < 2 || name.length > 100) return response({ error: 'Informe um nome válido.' }, 400);
    if (phone.length < 10 || phone.length > 13) return response({ error: 'Informe um telefone válido com DDD.' }, 400);
    if (email.length > 180 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return response({ error: 'Informe um e-mail válido.' }, 400);
    if (!serviceId || !professionalId || Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) {
      return response({ error: 'Confira o serviço, profissional, data e horário.' }, 400);
    }

    const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || req.headers.get('cf-connecting-ip') || 'unknown';
    const ipHash = await hash(forwarded);
    const { data: allowed, error: limitError } = await admin.rpc('consume_booking_rate_limit', { p_ip_hash: ipHash });
    if (limitError || allowed !== true) return response({ error: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' }, 429);

    const { data: service, error: serviceError } = await admin
      .from('services').select('id,duration_minutes').eq('id', serviceId).eq('active', true).single();
    if (serviceError || !service) return response({ error: 'Serviço indisponível.' }, 400);

    const { data: professionalService } = await admin
      .from('professional_services').select('professional_id')
      .eq('professional_id', professionalId).eq('service_id', serviceId).maybeSingle();
    const { data: professional } = await admin
      .from('professionals').select('id').eq('id', professionalId).eq('active', true).maybeSingle();
    if (!professionalService || !professional) return response({ error: 'Profissional não atende este serviço.' }, 400);

    const endsAt = new Date(startsAt.getTime() + service.duration_minutes * 60_000);
    const localWeekday = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo', weekday: 'short',
    }).format(startsAt);
    const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const weekday = weekdayMap[localWeekday];
    const localStartTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(startsAt);
    const localEndTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(endsAt);

    const { data: hours } = await admin.from('business_hours').select('opens_at,closes_at')
      .eq('weekday', weekday).eq('active', true).maybeSingle();
    if (!hours || localStartTime < hours.opens_at.slice(0, 5) || localEndTime > hours.closes_at.slice(0, 5)) {
      return response({ error: 'Este horário está fora do expediente.' }, 400);
    }

    const { data: closures } = await admin.from('business_closures').select('id')
      .lt('starts_at', endsAt.toISOString()).gt('ends_at', startsAt.toISOString()).limit(1);
    if (closures?.length) return response({ error: 'O salão não atende neste horário.' }, 400);

    let customerId: string;
    const { data: existingCustomer } = await admin.from('customers').select('id').eq('phone', phone).maybeSingle();
    if (existingCustomer) {
      customerId = existingCustomer.id;
    } else {
      const { data: customer, error: customerError } = await admin.from('customers')
        .insert({ full_name: name, phone, email: email || null }).select('id').single();
      if (customerError || !customer) return response({ error: 'Não foi possível registrar seus dados. Tente novamente.' }, 500);
      customerId = customer.id;
    }

    const { data: appointment, error: appointmentError } = await admin.from('appointments').insert({
      customer_id: customerId,
      service_id: serviceId,
      professional_id: professionalId,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: 'pending',
      customer_notes: notes || null,
    }).select('id').single();

    if (appointmentError) {
      if (appointmentError.code === '23P01') return response({ error: 'Este horário acabou de ser reservado. Escolha outro.' }, 409);
      return response({ error: 'Não foi possível concluir a solicitação. Tente novamente.' }, 500);
    }

    return response({ ok: true, appointment_id: appointment.id });
  } catch (_error) {
    return response({ error: 'Não foi possível processar a solicitação.' }, 400);
  }
});