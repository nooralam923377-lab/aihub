import { LayoutGrid, Sparkles, User } from 'lucide-react';
import { useAppState } from '@/lib/store';
import type { Screen } from '@/lib/types';
import { cn } from '@/components/ui';

interface NavItem {
  id: Screen;
  label: string;
  icon: typeof LayoutGrid;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutGrid },
  { id: 'tools', label: 'Tools', icon: Sparkles },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({
  current,
  onNavigate,
}: {
  current: Screen;
  onNavigate: (s: Screen) => void;
}) {
  const { plan } = useAppState();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-md items-center justify-around border-t border-neutral-200/80 bg-white/90 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-xl">
      {navItems.map((item) => {
        const active =
          current === item.id ||
          (item.id === 'dashboard' && !['dashboard', 'tools', 'profile'].includes(current));
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 transition-all duration-200 active:scale-90',
              active ? 'text-emerald-600' : 'text-neutral-400 hover:text-neutral-600',
            )}
          >
            <item.icon
              className="h-5 w-5"
              strokeWidth={active ? 2.5 : 2}
            />
            <span className="text-[10px] font-bold">{item.label}</span>
            <span
              className={cn(
                'h-1 w-1 rounded-full transition-all',
                active ? 'bg-emerald-500' : 'bg-transparent',
              )}
            />
          </button>
        );
      })}
      <button
        onClick={() => onNavigate('premium')}
        className={cn(
          'flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 transition-all duration-200 active:scale-90',
          current === 'premium' ? 'text-amber-500' : 'text-neutral-400 hover:text-neutral-600',
        )}
      >
        <Sparkles className="h-5 w-5" strokeWidth={current === 'premium' ? 2.5 : 2} />
        <span className="text-[10px] font-bold">{plan === 'premium' ? 'Premium' : 'Go Pro'}</span>
        <span
          className={cn(
            'h-1 w-1 rounded-full transition-all',
            current === 'premium' ? 'bg-amber-400' : 'bg-transparent',
          )}
        />
      </button>
    </nav>
  );
}
