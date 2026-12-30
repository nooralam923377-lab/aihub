import { Check, Crown, Sparkles } from 'lucide-react';
import { setState, useAppState, getState } from '@/lib/store';
import { trackPresence, trackSubscription, getDeviceId } from '@/lib/tracking';
import { PrimaryButton, ScreenShell, cn } from '@/components/ui';

const premiumFeatures = [
  'Unlimited AI chats & messages',
  'Unlimited image generations',
  'Priority processing speed',
  'All 16 tools, no locks',
  'Advanced photo & video editing',
  'Document chat with big PDFs',
];

export function PremiumScreen({ onBack }: { onBack: () => void }) {
  const { plan } = useAppState();

  async function switchPlan(next: 'free' | 'premium') {
    setState({ plan: next });
    await trackPresence();
    if (next === 'premium') {
      await trackSubscription(getDeviceId(), 'premium');
    }
  }

  return (
    <ScreenShell title="Premium" subtitle="Unlock everything" onBack={onBack}>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 p-6 text-white shadow-xl shadow-orange-200/60">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 animate-float-slow rounded-full bg-white/15" />
        <Crown className="h-9 w-9" />
        <h2 className="mt-3 text-xl font-extrabold">
          {plan === 'premium' ? 'You are Premium!' : 'AI HUB Premium'}
        </h2>
        <p className="mt-1 text-xs text-amber-50">
          {plan === 'premium'
            ? 'Every tool unlocked, priority speed, zero limits.'
            : 'One plan. Every tool. Unlimited creativity.'}
        </p>
      </div>

      <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200/70">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
          What you get
        </p>
        <ul className="space-y-3">
          {premiumFeatures.map((f, i) => (
            <li
              key={f}
              style={{ animationDelay: `${i * 50}ms` }}
              className="animate-fade-up flex items-center gap-3 text-sm font-semibold text-neutral-700"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 space-y-3">
        <PlanCard
          title="Free"
          price="$0"
          period="forever"
          features={['10 AI chats / day', '5 image generations / day', 'Basic photo editing', 'Community support']}
          current={plan === 'free'}
          active={plan === 'free'}
          onSelect={() => switchPlan('free')}
        />
        <PlanCard
          title="Premium"
          price="$9.99"
          period="per month"
          highlight
          features={['Unlimited everything', 'Priority speed', 'All 16 tools unlocked', 'Premium support']}
          current={plan === 'premium'}
          active={plan === 'premium'}
          onSelect={() => switchPlan('premium')}
        />
      </div>

      {plan !== 'premium' && (
        <div className="mt-5">
          <PrimaryButton onClick={() => switchPlan('premium')}>
            <Sparkles className="h-4 w-4" /> Start 7-day free trial
          </PrimaryButton>
          <p className="mt-2 text-center text-[11px] text-neutral-400">
            Demo checkout — no payment is taken. Card payments can be connected later.
          </p>
        </div>
      )}
      <div className="pb-20" />
    </ScreenShell>
  );
}

function PlanCard({
  title,
  price,
  period,
  features,
  highlight,
  current,
  active,
  onSelect,
}: {
  title: string;
  price: string;
  period: string;
  features: string[];
  highlight?: boolean;
  current: boolean;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={cn(
        'animate-scale-in relative rounded-3xl p-5 transition-all duration-200',
        highlight
          ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-200'
          : 'bg-white ring-1 ring-neutral-200/70',
      )}
    >
      {highlight && (
        <span className="absolute right-4 top-4 rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
          BEST VALUE
        </span>
      )}
      <p className="text-sm font-extrabold">{title}</p>
      <p className="mt-1">
        <span className="text-2xl font-extrabold">{price}</span>
        <span className={cn('ml-1 text-xs font-semibold', highlight ? 'text-emerald-100' : 'text-neutral-400')}>
          {period}
        </span>
      </p>
      <ul className="mt-3 space-y-1.5">
        {features.map((f) => (
          <li key={f} className={cn('flex items-center gap-2 text-xs font-semibold', highlight ? 'text-emerald-50' : 'text-neutral-600')}>
            <Check className="h-3 w-3 shrink-0" strokeWidth={3} /> {f}
          </li>
        ))}
      </ul>
      <button
        onClick={onSelect}
        disabled={current}
        className={cn(
          'mt-4 w-full rounded-2xl py-2.5 text-xs font-bold transition active:scale-95',
          highlight
            ? 'bg-white text-emerald-600 shadow hover:bg-emerald-50'
            : 'bg-neutral-900 text-white hover:bg-neutral-700',
          current && 'cursor-default opacity-70',
        )}
      >
        {current ? (active && title === 'Free' ? 'Current plan' : 'Current plan') : 'Switch to this plan'}
      </button>
    </div>
  );
}
