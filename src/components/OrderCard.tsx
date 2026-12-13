import { CheckCircle2, Gift, Lock, ShoppingBag } from 'lucide-react';
import type { LiveOrder } from '../types/watchpay';

interface OrderCardProps {
  order: LiveOrder & { isClaimed: boolean };
  onBuyNow: (order: LiveOrder) => void;
  onSoldOutClick: (order: LiveOrder) => void;
}

export function OrderCard({ order, onBuyNow, onSoldOutClick }: OrderCardProps) {
  const isAvailable = order.status === 'available' && !order.isClaimed;
  const isSoldOut = order.status === 'sold_out' && !order.isClaimed;

  const animClass = order.isExitingLeft
    ? 'animate-order-exit-left pointer-events-none'
    : order.isFreshNew
      ? 'animate-order-enter-fast'
      : '';

  return (
    <article
      className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors duration-150 ${animClass} ${
        isSoldOut
          ? 'border-rose-300/60 bg-rose-50/40 dark:border-rose-500/20 dark:bg-[#130d10]'
          : order.isClaimed
            ? 'border-amber-300/70 bg-amber-50/50 dark:border-amber-500/25 dark:bg-[#16130c]'
            : 'border-slate-200 bg-white hover:border-emerald-500/40 dark:border-white/8 dark:bg-[#0d1318] dark:hover:border-emerald-500/35'
      }`}
    >
      <div className="min-w-0 space-y-2">
        <div className="flex items-baseline gap-2">
          <span
            className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            ₹{order.amount.toLocaleString('en-IN')}
          </span>
          <span className="truncate font-mono text-xs text-slate-400 dark:text-slate-500">
            {order.requestCode}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">+₹{order.bonus} (45% comm.)</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="whitespace-nowrap">Request From</span>
          <span className="font-mono font-semibold tracking-wide text-sky-700 dark:text-sky-400 whitespace-nowrap">
            {order.platform}
          </span>
        </div>
      </div>

      <div className="shrink-0">
        {isAvailable && (
          <button
            type="button"
            onClick={() => onBuyNow(order)}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold tracking-wide text-slate-950 uppercase shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buy Now</span>
          </button>
        )}

        {order.isClaimed && (
          <button
            type="button"
            onClick={() => onBuyNow(order)}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-bold tracking-wide text-amber-700 uppercase transition-colors hover:bg-amber-500/15 dark:text-amber-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pending</span>
          </button>
        )}

        {isSoldOut && (
          <button
            type="button"
            onClick={() => onSoldOutClick(order)}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-rose-400/50 bg-rose-500/5 px-3.5 py-2.5 text-xs font-bold tracking-wide text-rose-600 uppercase transition-colors hover:bg-rose-500/10 dark:border-rose-500/35 dark:text-rose-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">
              Sold Out{typeof order.soldOutSecondsLeft === 'number' ? ` · ${order.soldOutSecondsLeft}s` : ''}
            </span>
          </button>
        )}
      </div>
    </article>
  );
}
