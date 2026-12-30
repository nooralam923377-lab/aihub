import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

const DEVICE_KEY = 'aihub_device_id';

function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export { getDeviceId };

let registered = false;

/** Marks this device as active; creates the user row on first launch. */
export async function trackPresence(): Promise<void> {
  try {
    const deviceId = getDeviceId();
    if (!registered) {
      const { error } = await supabase
        .from('app_users')
        .upsert(
          { device_id: deviceId },
          { onConflict: 'device_id', ignoreDuplicates: false },
        );
      if (error) throw error;
      registered = true;
    } else {
      const { error } = await supabase
        .from('app_users')
        .update({ last_seen: new Date().toISOString() })
        .eq('device_id', deviceId);
      if (error) throw error;
    }
  } catch (err) {
    console.error('presence tracking failed', err);
  }
}

/** Records one use of an AI tool. Never throws into the UI. */
export async function trackToolUse(tool: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('usage_events')
      .insert({ device_id: getDeviceId(), tool });
    if (error) throw error;
  } catch (err) {
    console.error('usage tracking failed', err);
  }
}

/** Records a premium activation. The price is set server-side. */
export async function trackSubscription(deviceId: string, plan: 'premium'): Promise<void> {
  try {
    const { error } = await supabase.rpc('record_subscription', {
      p_device_id: deviceId,
      p_plan: plan,
    });
    if (error) throw error;
  } catch (err) {
    console.error('subscription tracking failed', err);
  }
}

export interface AdminUser {
  device_id: string;
  plan: 'free' | 'premium';
  first_seen: string;
  last_seen: string;
  usage_count: number;
}

export interface AdminStats {
  total_users: number;
  active_daily: number;
  active_monthly: number;
  new_24h: number;
  new_30d: number;
  premium_count: number;
  revenue_cents: number;
  chat_total: number;
  chat_today: number;
  popular_tools: { tool: string; count: number }[];
  growth: { day: string; count: number }[];
}

/** Owner passcode check + stats fetch, via the admin edge function. */
export async function fetchAdminStats(
  passcode: string,
): Promise<{ stats: AdminStats; users: AdminUser[] }> {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-stats`;
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (response.status === 401) {
    throw new Error('WRONG_PASSCODE');
  }
  if (response.status === 429) {
    throw new Error('TOO_MANY');
  }
  if (!response.ok) {
    throw new Error('FAILED');
  }
  const data = await response.json();
  if (!data?.stats || typeof data.stats.total_users !== 'number' || !Array.isArray(data.users)) {
    throw new Error('FAILED');
  }
  return { stats: data.stats as AdminStats, users: data.users as AdminUser[] };
}

/** Owner action: flip a user between free and premium. */
export async function adminSetUserPlan(
  passcode: string,
  deviceId: string,
  plan: 'free' | 'premium',
): Promise<void> {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-stats`;
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode, action: 'set_plan', device_id: deviceId, plan }),
  });
  if (response.status === 401) {
    throw new Error('WRONG_PASSCODE');
  }
  if (!response.ok) {
    throw new Error('FAILED');
  }
}
