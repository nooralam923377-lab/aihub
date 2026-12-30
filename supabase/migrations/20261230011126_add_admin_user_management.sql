/*
# Admin user management functions

1. New Functions
- `admin_users(p_limit int)`: returns the user list for the admin dashboard —
  device id, plan, first/last seen, and each user's usage count. SECURITY
  DEFINER, executable by service_role only (the edge function checks the owner
  passcode first).
- `admin_set_user_plan(p_device_id text, p_plan text)`: flips a user between
  free and premium. Validates the plan value and updates the matching
  subscription row when downgrading so revenue stays consistent.

2. Security
- Both functions run as definer with a fixed search_path.
- EXECUTE revoked from PUBLIC/anon/authenticated, granted to service_role only.
- No new tables; no changes to existing policies or grants.
*/

CREATE OR REPLACE FUNCTION admin_users(p_limit int DEFAULT 50)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_result json;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 200 THEN
    RAISE EXCEPTION 'Invalid limit';
  END IF;

  SELECT json_agg(
    json_build_object(
      'device_id', u.device_id,
      'plan', u.plan,
      'first_seen', u.first_seen,
      'last_seen', u.last_seen,
      'usage_count', (SELECT count(*) FROM usage_events e WHERE e.device_id = u.device_id)
    ) ORDER BY u.last_seen DESC
  )
  INTO v_result
  FROM (
    SELECT device_id, plan, first_seen, last_seen
    FROM app_users
    ORDER BY last_seen DESC
    LIMIT p_limit
  ) u;

  IF v_result IS NULL THEN
    v_result = '[]'::json;
  END IF;
  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION admin_set_user_plan(p_device_id text, p_plan text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF p_plan NOT IN ('free', 'premium') THEN
    RAISE EXCEPTION 'Invalid plan';
  END IF;
  IF p_device_id IS NULL OR length(p_device_id) = 0 OR length(p_device_id) > 100 THEN
    RAISE EXCEPTION 'Invalid device';
  END IF;

  UPDATE app_users SET plan = p_plan WHERE device_id = p_device_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  IF p_plan = 'free' THEN
    DELETE FROM subscriptions WHERE device_id = p_device_id;
  ELSE
    IF NOT EXISTS (SELECT 1 FROM subscriptions WHERE device_id = p_device_id) THEN
      INSERT INTO subscriptions (device_id, plan, amount_cents) VALUES (p_device_id, 'premium', 999);
    END IF;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION admin_users(int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_users(int) TO service_role;

REVOKE EXECUTE ON FUNCTION admin_set_user_plan(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_set_user_plan(text, text) TO service_role;
