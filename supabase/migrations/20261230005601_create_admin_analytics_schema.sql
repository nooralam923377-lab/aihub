/*
# Admin analytics schema for AI HUB

1. New Tables
- `app_users`: one row per app installation (anonymous device id, no sign-in).
  - `id` (uuid, primary key)
  - `device_id` (text, unique) - random id generated in the browser
  - `plan` (text, 'free' or 'premium')
  - `first_seen` (timestamptz) - counts as registration date
  - `last_seen` (timestamptz) - used for daily/monthly active counts
- `usage_events`: one row per AI tool action (chat message, image, writing, etc.)
  - `id` (uuid, primary key)
  - `device_id` (text)
  - `tool` (text) - which AI tool was used
  - `created_at` (timestamptz)
- `subscriptions`: premium activations used to compute real revenue
  - `id` (uuid, primary key)
  - `device_id` (text)
  - `plan` (text, must be 'premium')
  - `amount_cents` (int, server-set price, never client-supplied)
  - `created_at` (timestamptz)
- `admin_config`: owner passcode hash for the admin dashboard
  - `id` (int, primary key)
  - `passcode_hash` (text, bcrypt via pgcrypto)

2. Security
- RLS enabled on all four tables.
- The app is anonymous (no sign-in), so `app_users` and `usage_events` accept
  INSERT/UPDATE from `anon, authenticated` but have NO SELECT policy: no one
  can read the raw data through the Data API.
- `subscriptions` and `admin_config` have NO client policies or grants at all.
- Aggregated stats are exposed only through `admin_stats()`, a SECURITY DEFINER
  function granted EXECUTE to `service_role` only. The edge function calls it
  after verifying the owner passcode via `verify_admin_passcode()`.
- `record_subscription()` sets the price server-side so the client can never
  choose the amount.

3. Notes
- This is a single-tenant app with no auth; per-device tracking is the identity
  model by design. The admin gate is the passcode, enforced server-side.
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text UNIQUE NOT NULL,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text,
  tool text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text,
  plan text NOT NULL CHECK (plan = 'premium'),
  amount_cents int NOT NULL DEFAULT 999,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_config (
  id int PRIMARY KEY,
  passcode_hash text NOT NULL
);

INSERT INTO admin_config (id, passcode_hash)
VALUES (1, crypt('AIHUB-ADMIN-9237', gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_config ENABLE ROW LEVEL SECURITY;

-- Anonymous app: writes allowed, reads denied (no SELECT policies anywhere).
DROP POLICY IF EXISTS "app_users_insert" ON app_users;
CREATE POLICY "app_users_insert" ON app_users FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "app_users_update" ON app_users;
CREATE POLICY "app_users_update" ON app_users FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "usage_events_insert" ON usage_events;
CREATE POLICY "usage_events_insert" ON usage_events FOR INSERT
TO anon, authenticated WITH CHECK (true);

REVOKE ALL ON app_users FROM anon, authenticated;
GRANT INSERT (device_id, plan, last_seen) ON app_users TO anon, authenticated;
GRANT UPDATE (plan, last_seen) ON app_users TO anon, authenticated;

REVOKE ALL ON usage_events FROM anon, authenticated;
GRANT INSERT (device_id, tool) ON usage_events TO anon, authenticated;

REVOKE ALL ON subscriptions FROM anon, authenticated, service_role;
GRANT SELECT ON subscriptions TO service_role;

REVOKE ALL ON admin_config FROM anon, authenticated, service_role;
GRANT SELECT ON admin_config TO service_role;

CREATE OR REPLACE FUNCTION record_subscription(p_device_id text, p_plan text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF p_plan <> 'premium' THEN
    RAISE EXCEPTION 'Invalid plan';
  END IF;
  IF p_device_id IS NULL OR length(p_device_id) = 0 OR length(p_device_id) > 100 THEN
    RAISE EXCEPTION 'Invalid device';
  END IF;

  INSERT INTO subscriptions (device_id, plan, amount_cents)
  VALUES (p_device_id, 'premium', 999);
END;
$$;

REVOKE EXECUTE ON FUNCTION record_subscription(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION record_subscription(text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION verify_admin_passcode(p_passcode text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public, extensions
AS $$
DECLARE
  v_hash text;
BEGIN
  SELECT passcode_hash INTO v_hash FROM admin_config WHERE id = 1;
  IF v_hash IS NULL THEN
    RETURN false;
  END IF;
  RETURN crypt(p_passcode, v_hash) = v_hash;
END;
$$;

REVOKE EXECUTE ON FUNCTION verify_admin_passcode(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION verify_admin_passcode(text) TO service_role;

CREATE OR REPLACE FUNCTION admin_stats()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_result json;
  v_growth json;
BEGIN
  SELECT json_agg(json_build_object('day', to_char(g.day, 'YYYY-MM-DD'), 'count', COALESCE(r.cnt, 0)))
  INTO v_growth
  FROM generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') AS g(day)
  LEFT JOIN (
    SELECT first_seen::date AS reg_day, count(*) AS cnt
    FROM app_users
    GROUP BY 1
  ) r ON r.reg_day = g.day::date;

  IF v_growth IS NULL THEN
    v_growth = '[]'::json;
  END IF;

  SELECT json_build_object(
    'total_users', (SELECT count(*) FROM app_users),
    'active_daily', (SELECT count(*) FROM app_users WHERE last_seen >= now() - interval '24 hours'),
    'active_monthly', (SELECT count(*) FROM app_users WHERE last_seen >= now() - interval '30 days'),
    'new_24h', (SELECT count(*) FROM app_users WHERE first_seen >= now() - interval '24 hours'),
    'new_30d', (SELECT count(*) FROM app_users WHERE first_seen >= now() - interval '30 days'),
    'premium_count', (SELECT count(*) FROM app_users WHERE plan = 'premium'),
    'revenue_cents', (SELECT coalesce(sum(amount_cents), 0) FROM subscriptions),
    'chat_total', (SELECT count(*) FROM usage_events WHERE tool = 'chat'),
    'chat_today', (SELECT count(*) FROM usage_events WHERE tool = 'chat' AND created_at >= date_trunc('day', now())),
    'popular_tools', COALESCE((
      SELECT json_agg(json_build_object('tool', t.tool, 'count', t.cnt))
      FROM (
        SELECT tool, count(*) AS cnt
        FROM usage_events
        WHERE created_at >= now() - interval '30 days'
        GROUP BY tool
        ORDER BY cnt DESC
        LIMIT 8
      ) t
    ), '[]'::json),
    'growth', v_growth
  )
  INTO v_result;
  RETURN v_result;
END;
$$;

REVOKE EXECUTE ON FUNCTION admin_stats() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_stats() TO service_role;
