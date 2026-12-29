import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
const serviceRoleKey = secretKeys.default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!serviceRoleKey) throw new Error('Missing Supabase secret API key.');
const sharedPassword = Deno.env.get('CLUB_SHARED_PASSWORD')!;
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });

  if (request.method === 'GET') {
    const month = new URL(request.url).searchParams.get('month') ?? '';
    if (!/^\d{4}-\d{2}$/.test(month)) return json({ error: 'Неверный месяц.' }, 400);
    const start = `${month}-01`;
    const year = Number(month.slice(0, 4));
    const monthNumber = Number(month.slice(5, 7));
    if (monthNumber < 1 || monthNumber > 12) return json({ error: 'Неверный месяц.' }, 400);
    const end = `${month}-${String(new Date(year, monthNumber, 0).getDate()).padStart(2, '0')}`;
    const { data, error } = await supabase
      .from('club_calendar_completions')
      .select('challenge_date, participant_name')
      .gte('challenge_date', start)
      .lte('challenge_date', end)
      .order('challenge_date');
    if (error) {
      console.error('Calendar read failed:', error);
      return json({ error: 'Не получилось загрузить отметки.' }, 500);
    }
    return json({ completions: data });
  }

  if (request.method !== 'POST' && request.method !== 'DELETE') return json({ error: 'Метод не поддерживается.' }, 405);
  let payload: { name?: unknown; password?: unknown; date?: unknown };
  try { payload = await request.json(); } catch { return json({ error: 'Проверь поля формы.' }, 400); }
  const name = typeof payload.name === 'string' ? payload.name.trim().slice(0, 40) : '';
  const password = typeof payload.password === 'string' ? payload.password : '';
  const date = typeof payload.date === 'string' ? payload.date : '';
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !password) {
    return json({ error: 'Укажи имя, пароль и день задания.' }, 400);
  }
  if (password !== sharedPassword) return json({ error: 'Пароль клуба не подошёл.' }, 401);

  if (request.method === 'DELETE') {
    const { error } = await supabase.from('club_calendar_completions')
      .delete()
      .eq('challenge_date', date)
      .eq('participant_name', name);
    if (error) {
      console.error('Calendar deletion failed:', error);
      return json({ error: 'Не получилось удалить отметку.' }, 500);
    }
    return json({ ok: true, name, date });
  }

  const { error } = await supabase.from('club_calendar_completions').upsert({
    challenge_date: date,
    participant_name: name,
  }, { onConflict: 'challenge_date,participant_name' });
  if (error) return json({ error: 'Не получилось сохранить отметку.' }, 500);
  return json({ ok: true, name, date });
});
