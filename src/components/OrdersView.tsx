import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ClaimedOrder, OrderHistoryFilter } from '../types/watchpay';

interface OrdersViewProps {
  claimedOrders: ClaimedOrder[];
  onBrowseOrders: () => void;
  onRetryOrder: (orderId: string) => void;
}

export function OrdersView({ claimedOrders, onBrowseOrders, onRetryOrder }: OrdersViewProps) {
  const [statusFilter, setStatusFilter] = useState<OrderHistoryFilter>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    let success = 0;
    let pending = 0;
    let failed = 0;
    for (const item of claimedOrders) {
      if (item.status === 'Success') success += 1;
      else if (item.status === 'Pending') pending += 1;
      else if (item.status === 'Failed') failed += 1;
    }
    return { all: claimedOrders.length, success, pending, failed };
  }, [claimedOrders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return claimedOrders.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.platform.toLowerCase().includes(q) ||
        item.requestCode.toLowerCase().includes(q) ||
        item.channel.toLowerCase().includes(q) ||
        String(item.amount).includes(q)
      );
    });
  }, [claimedOrders, statusFilter, query]);

  const totalRequested = claimedOrders.reduce((acc, o) => acc + o.amount, 0);
  const totalCommission = claimedOrders
    .filter((o) => o.status === 'Success')
    .reduce((acc, o) => acc + o.bonus, 0);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your payment requests across Success, Pending, and Failed statuses.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Requested</span>
            <span className="font-mono font-bold text-slate-900 tabular-nums dark:text-white">
              ₹{totalRequested.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-white/10" />
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Commission (45%)
            </span>
            <span className="font-mono font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              +₹{totalCommission.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      <div
        className="grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/8 dark:bg-[#0d1318] sm:inline-flex"
        role="tablist"
        aria-label="Order status filter"
      >
        {(
          [
            { id: 'all', label: `All (${counts.all})` },
            { id: 'Success', label: `Success (${counts.success})` },
            { id: 'Pending', label: `Pending (${counts.pending})` },
            { id: 'Failed', label: `Failed (${counts.failed})` },
          ] as const
        ).map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:px-3.5 ${
                isActive
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {claimedOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-white/8 dark:bg-[#0d1318]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2
            className="mt-4 text-lg font-bold text-slate-900 dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            No orders yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Select Buy Now on any available order on the Home tab to submit a UPI payment request.
          </p>
          <button
            type="button"
            onClick={onBrowseOrders}
            className="mt-5 flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            <span>Browse Live Orders</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search amount, platform, or ID..."
              aria-label="Search orders"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#0d1318] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-white/8 dark:bg-[#0d1318] dark:text-slate-400">
              No {statusFilter === 'all' ? '' : statusFilter.toLowerCase()} orders match your
              filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filtered.map((item) => {
                const formattedTime = new Date(item.claimedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });

                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/8 dark:bg-[#0d1318]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                            {item.platform}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{item.requestCode}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formattedTime}</span>
                        </div>

                        <div className="flex items-baseline gap-2.5">
                          <span
                            className="text-xl font-bold text-slate-900 tabular-nums dark:text-white"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            ₹{item.amount.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                            +₹{item.bonus} (45% comm.)
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.channel} · To {item.upiId}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {item.status === 'Success' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Success</span>
                          </span>
                        )}
                        {item.status === 'Pending' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                            <Clock className="h-4 w-4" aria-hidden="true" />
                            <span>Pending</span>
                          </span>
                        )}
                        {item.status === 'Failed' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Failed</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {item.status === 'Failed' && (
                      <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3 dark:border-white/8">
                        <p className="text-xs text-rose-600 dark:text-rose-400">
                          {item.failureReason || 'Payment verification failed.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRetryOrder(item.orderId)}
                          className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300 shrink-0"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Retry</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
