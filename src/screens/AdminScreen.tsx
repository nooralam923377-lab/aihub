import { useEffect, useState } from 'react';
import {
  BarChart3, Lock, Users, UserCheck, UserPlus, Crown, DollarSign, MessageSquare,
  Flame, ShieldAlert, RefreshCw, Radio, UserCog,
} from 'lucide-react';
import {
  fetchAdminStats, adminSetUserPlan, type AdminStats, type AdminUser,
} from '@/lib/tracking';
import { PrimaryButton, cn } from '@/components/ui';

const toolNames: Record<string, string> = {
  chat: 'AI Chat', image: 'Image Generator', photo: 'Photo Editor', writer: 'AI Writer',
  translator: 'Translator', pdf: 'PDF Assistant', voice: 'Voice Assistant', video: 'Video Tools',
};

const REFRESH_MS = 15_000;

type ErrorKind = 'WRONG_PASSCODE' | 'TOO_MANY' | 'FAILED';

function relative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function shortId(deviceId: string): string {
  return deviceId.slice(0, 8).toUpperCase();
}

export function AdminScreen({ onBack }: { onBack: () => void }) {
  const [passcode, setPasscode] = useState('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [tab, setTab] = useState<'overview' | 'users'>('overview');
  const [live, setLive] = useState(true);

  async function load(code: string): Promise<void> {
    const result = await fetchAdminStats(code);
    setStats(result.stats);
    setUsers(result.users);
  }

  async function unlock() {
    if (!passcode.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      await load(passcode.trim());
    } catch (err) {
      setError(err instanceof Error && ['WRONG_PASSCODE', 'TOO_MANY'].includes(err.message)
        ? (err.message as ErrorKind)
        : 'FAILED');
    } finally {
      setLoading(false);
    }
  }

  // Live mode: poll while the dashboard is open and the tab is visible.
  useEffect(() => {
    if (!stats || !live) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      load(passcode.trim()).catch(() => setError('FAILED'));
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [stats, live, passcode]);

  async function setUserPlan(user: AdminUser, plan: 'free' | 'premium') {
    if (user.plan === plan) return;
    setUsers((prev) =>
      prev.map((u) => (u.device_id === user.device_id ? { ...u, plan } : u)),
    );
    try {
      await adminSetUserPlan(passcode.trim(), user.device_id, plan);
      await load(passcode.trim());
    } catch {
      setUsers((prev) =>
        prev.map((u) =>
          u.device_id === user.device_id ? { ...u, plan: user.plan } : u,
        ),
      );
      setError('FAILED');
    }
  }

  const unlocked = stats !== null;

  return (
    <div className="animate-fade-in flex h-full flex-col">
      <header className="flex items-center gap-3 bg-white/80 px-5 pb-4 pt-12 backdrop-blur">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 active:scale-90"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-emerald-600" />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">Admin Dashboard</h1>
            <p className="text-xs text-neutral-500">Owner access only</p>
          </div>
        </div>
        {unlocked && (
          <button
            onClick={async () => {
              setLoading(true);
              try {
                await load(passcode.trim());
              } finally {
                setLoading(false);
              }
            }}
            aria-label="Refresh now"
            className="ml-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 transition hover:bg-emerald-100 active:scale-90"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
        )}
      </header>

      <div className="scrollbar-none flex-1 overflow-y-auto px-5 pb-10">
        {!unlocked ? (
          <div className="animate-scale-in mt-10 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200/70">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-200">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-center text-base font-extrabold">Owner verification</h2>
            <p className="mt-1 text-center text-xs text-neutral-500">
              Enter your admin passcode to view real app statistics.
            </p>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && unlock()}
              placeholder="Admin passcode"
              className="mt-5 h-12 w-full rounded-2xl bg-neutral-50 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            {error === 'WRONG_PASSCODE' && (
              <p className="mt-2 text-center text-xs font-bold text-red-500">Incorrect passcode.</p>
            )}
            {error === 'TOO_MANY' && (
              <p className="mt-2 text-center text-xs font-bold text-red-500">
                Too many attempts. Wait a minute and try again.
              </p>
            )}
            {error === 'FAILED' && (
              <p className="mt-2 text-center text-xs font-bold text-red-500">
                Could not load statistics. Check your connection and try again.
              </p>
            )}
            <div className="mt-4">
              <PrimaryButton onClick={unlock} loading={loading} disabled={!passcode.trim()}>
                Unlock dashboard
              </PrimaryButton>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-2">
              <TabButton active={tab === 'overview'} onClick={() => setTab('overview')} icon={BarChart3} label="Overview" />
              <TabButton active={tab === 'users'} onClick={() => setTab('users')} icon={UserCog} label={`Users (${users.length})`} />
              <button
                onClick={() => setLive((v) => !v)}
                className={cn(
                  'ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 transition active:scale-95',
                  live
                    ? 'bg-emerald-50 text-emerald-600 ring-emerald-200'
                    : 'bg-neutral-100 text-neutral-400 ring-neutral-200',
                )}
              >
                <Radio className={cn('h-3.5 w-3.5', live && 'animate-pulse-soft')} />
                {live ? 'Live' : 'Paused'}
              </button>
            </div>

            {tab === 'overview' ? (
              <div className="mt-4 space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <StatCard index={0} icon={Users} label="Total users" value={fmt(stats.total_users)} />
                  <StatCard index={1} icon={UserCheck} label="Active (24h)" value={fmt(stats.active_daily)} />
                  <StatCard index={2} icon={UserCheck} label="Active (30d)" value={fmt(stats.active_monthly)} />
                  <StatCard index={3} icon={UserPlus} label="New today" value={fmt(stats.new_24h)} sub={`${fmt(stats.new_30d)} this month`} />
                  <StatCard index={4} icon={Crown} label="Premium subscribers" value={fmt(stats.premium_count)} highlight />
                  <StatCard index={5} icon={DollarSign} label="Total revenue" value={`$${(stats.revenue_cents / 100).toFixed(2)}`} highlight />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <StatCard index={0} icon={MessageSquare} label="AI Chat messages" value={fmt(stats.chat_total)} sub={`${fmt(stats.chat_today)} today`} />
                  <StatCard index={1} icon={BarChart3} label="Tool actions (30d)" value={fmt(stats.popular_tools.reduce((a, t) => a + t.count, 0))} />
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
                  <p className="mb-4 flex items-center gap-2 text-sm font-extrabold">
                    <BarChart3 className="h-4 w-4 text-emerald-500" /> User growth
                  </p>
                  <p className="mb-3 text-[11px] font-semibold text-neutral-400">New registrations, last 14 days</p>
                  <GrowthChart data={stats.growth} />
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
                  <p className="mb-4 flex items-center gap-2 text-sm font-extrabold">
                    <Flame className="h-4 w-4 text-emerald-500" /> Most popular tools
                  </p>
                  <p className="mb-3 text-[11px] font-semibold text-neutral-400">Last 30 days</p>
                  {stats.popular_tools.length === 0 ? (
                    <p className="py-3 text-center text-xs text-neutral-400">
                      No tool usage recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {stats.popular_tools.map((t, i) => {
                        const max = stats.popular_tools[0]?.count || 1;
                        return (
                          <div key={t.tool}>
                            <div className="mb-1 flex items-center justify-between text-xs font-bold text-neutral-600">
                              <span>{toolNames[t.tool] ?? t.tool}</span>
                              <span className="text-neutral-400">{fmt(t.count)}</span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-neutral-100">
                              <div
                                style={{ width: `${(t.count / max) * 100}%` }}
                                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-700"
                              />
                            </div>
                            {i === 0 && t.count > 0 && (
                              <p className="mt-0.5 text-[10px] font-bold text-emerald-600">Top tool</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="pb-2 text-center text-[11px] font-semibold text-neutral-400">
                  Live data from your database, refreshing every 15 seconds.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {users.length === 0 ? (
                  <p className="rounded-3xl bg-white p-8 text-center text-sm text-neutral-400 shadow-sm ring-1 ring-neutral-200/70">
                    No users yet. They appear here the moment someone opens the app.
                  </p>
                ) : (
                  users.map((u, i) => (
                    <div
                      key={u.device_id}
                      style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                      className="animate-fade-up rounded-3xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/70"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold text-white',
                            u.plan === 'premium'
                              ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                              : 'bg-gradient-to-br from-emerald-400 to-teal-500',
                          )}
                        >
                          {u.plan === 'premium' ? <Crown className="h-4 w-4" /> : shortId(u.device_id).slice(0, 2)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 text-sm font-extrabold text-neutral-800">
                            User {shortId(u.device_id)}
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase',
                                u.plan === 'premium'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-neutral-100 text-neutral-500',
                              )}
                            >
                              {u.plan}
                            </span>
                          </p>
                          <p className="text-[11px] font-semibold text-neutral-400">
                            Joined {relative(u.first_seen)} · active {relative(u.last_seen)} · {fmt(u.usage_count)} actions
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <PlanChip
                          label="Free"
                          selected={u.plan === 'free'}
                          onClick={() => setUserPlan(u, 'free')}
                        />
                        <PlanChip
                          label="Premium"
                          selected={u.plan === 'premium'}
                          onClick={() => setUserPlan(u, 'premium')}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TabButton({
  active, onClick, icon: Icon, label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Users;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95',
        active
          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
          : 'bg-white text-neutral-500 ring-1 ring-neutral-200/70 hover:text-emerald-600',
      )}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

function PlanChip({
  label, selected, onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={selected}
      className={cn(
        'flex-1 rounded-2xl py-2 text-xs font-bold transition active:scale-95',
        selected
          ? 'cursor-default bg-emerald-500 text-white opacity-80'
          : label === 'Premium'
            ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100'
            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
      )}
    >
      {selected ? `Current: ${label}` : `Set ${label}`}
    </button>
  );
}

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

function StatCard({
  icon: Icon, label, value, sub, highlight, index,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  index: number;
}) {
  return (
    <div
      style={{ animationDelay: `${index * 50}ms` }}
      className={cn(
        'animate-fade-up rounded-3xl p-4 shadow-sm ring-1',
        highlight
          ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white ring-transparent'
          : 'bg-white ring-neutral-200/70',
      )}
    >
      <Icon className={cn('h-4 w-4', highlight ? 'text-emerald-100' : 'text-emerald-500')} />
      <p className={cn('mt-2 text-xl font-extrabold', highlight ? 'text-white' : 'text-neutral-800')}>
        {value}
      </p>
      <p className={cn('text-[11px] font-bold', highlight ? 'text-emerald-50' : 'text-neutral-500')}>
        {label}
      </p>
      {sub && (
        <p className={cn('mt-0.5 text-[10px] font-semibold', highlight ? 'text-emerald-100' : 'text-neutral-400')}>
          {sub}
        </p>
      )}
    </div>
  );
}

function GrowthChart({ data }: { data: { day: string; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="flex h-36 items-end gap-1.5">
      {data.map((d) => (
        <div key={d.day} className="group flex flex-1 flex-col items-center gap-1">
          <span className="text-[9px] font-bold text-neutral-400 opacity-0 transition group-hover:opacity-100">
            {d.count}
          </span>
          <div
            style={{ height: `${Math.max((d.count / max) * 100, 4)}%` }}
            className="w-full rounded-t-lg bg-gradient-to-t from-emerald-500 to-emerald-300 transition-all duration-500 hover:from-emerald-600 hover:to-emerald-400"
          />
          <span className="text-[8px] font-semibold text-neutral-400">{d.day.slice(8)}</span>
        </div>
      ))}
    </div>
  );
}
