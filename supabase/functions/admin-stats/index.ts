// Owner-only admin analytics endpoint.
// Verifies the passcode server-side (bcrypt in the database), then returns
// aggregated stats (admin_stats) and the user list (admin_users) computed in
// the database. A { action: "set_plan" } request flips a user's plan.
// Wrong or missing passcode -> 401 with no data. Rate limited per IP.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 10;

// Per-instance rate limiting: slows brute-force; not a shared counter.
const attempts = new Map<string, { start: number; count: number }>();

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const passcode = body?.passcode;
    if (typeof passcode !== 'string' || passcode.length === 0 || passcode.length > 200) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    const now = Date.now();
    for (const [key, entry] of attempts) {
      if (now - entry.start > WINDOW_MS) attempts.delete(key);
    }
    const entry = attempts.get(ip);
    if (entry && now - entry.start <= WINDOW_MS) {
      entry.count++;
      if (entry.count > MAX_ATTEMPTS) {
        return new Response(JSON.stringify({ error: 'Too many attempts, try again shortly' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    } else {
      attempts.set(ip, { start: now, count: 1 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: ok, error: verifyError } = await supabase.rpc('verify_admin_passcode', {
      p_passcode: passcode,
    });
    if (verifyError || ok !== true) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (body?.action === 'set_plan') {
      const deviceId = body?.device_id;
      const plan = body?.plan;
      if (typeof deviceId !== 'string' || (plan !== 'free' && plan !== 'premium')) {
        return new Response(JSON.stringify({ error: 'Invalid request' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { error: planError } = await supabase.rpc('admin_set_user_plan', {
        p_device_id: deviceId,
        p_plan: plan,
      });
      if (planError) {
        console.error('admin_set_user_plan failed', planError);
        return new Response(JSON.stringify({ error: 'Could not update user' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const [{ data: stats, error: statsError }, { data: users, error: usersError }] =
      await Promise.all([supabase.rpc('admin_stats'), supabase.rpc('admin_users', { p_limit: 50 })]);

    if (statsError || !stats || usersError) {
      console.error('admin queries failed', statsError ?? usersError);
      return new Response(JSON.stringify({ error: 'Could not load statistics' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ stats, users: users ?? [] }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('admin-stats error', err);
    return new Response(JSON.stringify({ error: 'Request failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
