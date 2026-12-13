import { ArrowUpRight, TrendingUp } from 'lucide-react';
import type { WithdrawalTickerItem } from '../types/watchpay';

interface WithdrawalsTickerProps {
  items: WithdrawalTickerItem[];
}

export function WithdrawalsTicker({ items }: WithdrawalsTickerProps) {
  const duplicated = [...items, ...items];

  return (
    <section aria-label="Live withdrawals activity" className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
          <h2
            className="text-base font-bold tracking-tight text-slate-900 dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Withdrawals
          </h2>
        </div>

        <span className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
          Live Activity
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/8 dark:bg-[#0d1318]">
        <div className="border-b border-slate-200/80 px-4 py-2 text-xs text-slate-500 dark:border-white/6 dark:text-slate-400">
          Recent withdrawal payouts across partner platforms
        </div>

        <div className="relative overflow-hidden py-3">
          <div className="animate-ticker items-center">
            {duplicated.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="flex items-center gap-2.5 border-r border-slate-200/80 px-5 text-sm whitespace-nowrap dark:border-white/8"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{item.user}</span>
                <span className="font-mono font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                  ₹{item.amount}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  · {item.platform}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
