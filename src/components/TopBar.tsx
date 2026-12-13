import { Moon, Sun, Wallet, Zap } from 'lucide-react';
import type { TabId } from '../types/watchpay';

interface TopBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  balance: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenWalletModal: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  balance,
  theme,
  onToggleTheme,
  onOpenWalletModal,
}: TopBarProps) {
  const navItems: { id: TabId; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'orders', label: 'Orders' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <header className="sticky top-0 z-30 h-13 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/8 dark:bg-[#080c10]/90">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex min-h-[44px] items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
          </span>
          <span
            className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            WATCHPAY
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[11px] h-0.5 rounded-full bg-emerald-500" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenWalletModal}
            aria-label={`Wallet balance: ₹${balance.toFixed(2)}`}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 font-mono text-sm font-bold text-slate-950 tabular-nums shadow-sm shadow-emerald-500/20 transition-transform hover:bg-emerald-400 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080c10]"
          >
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>₹{balance.toFixed(2)}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-amber-500 transition-colors hover:bg-slate-200 dark:border-white/10 dark:bg-[#111820] dark:text-amber-300 dark:hover:bg-[#18222d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
