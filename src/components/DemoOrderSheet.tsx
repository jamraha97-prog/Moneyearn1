import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COMMISSION_PERCENT, MERCHANT_UPI_ID } from '../data/mockOrders';
import type { LiveOrder } from '../types/watchpay';

interface DemoOrderSheetProps {
  order: (LiveOrder & { isClaimed: boolean }) | null;
  onClose: () => void;
  onConfirmPayment: (order: LiveOrder, gatewayName: string) => void;
  onGoToOrders: () => void;
}

interface GatewayOption {
  id: string;
  name: string;
  accentClass: string;
  buildUri: (params: string) => string;
  badgeText: string;
  badgeBg: string;
}

const GATEWAYS: GatewayOption[] = [
  {
    id: 'phonepe',
    name: 'PhonePe',
    accentClass: 'hover:border-purple-500/60 dark:hover:border-purple-400/50',
    buildUri: (params) => `phonepe://pay?${params}`,
    badgeText: 'Pe',
    badgeBg: 'bg-purple-600 text-white',
  },
  {
    id: 'gpay',
    name: 'Google Pay',
    accentClass: 'hover:border-sky-500/60 dark:hover:border-sky-400/50',
    buildUri: (params) => `tez://upi/pay?${params}`,
    badgeText: 'G',
    badgeBg: 'bg-sky-600 text-white',
  },
  {
    id: 'paytm',
    name: 'Paytm',
    accentClass: 'hover:border-cyan-500/60 dark:hover:border-cyan-400/50',
    buildUri: (params) => `paytmmp://pay?${params}`,
    badgeText: 'Ptm',
    badgeBg: 'bg-cyan-600 text-white',
  },
  {
    id: 'navi',
    name: 'Navi',
    accentClass: 'hover:border-emerald-500/60 dark:hover:border-emerald-400/50',
    buildUri: (params) => `navi://upi/pay?${params}`,
    badgeText: 'N',
    badgeBg: 'bg-emerald-600 text-white',
  },
];

function buildUpiQuery(order: LiveOrder): string {
  const search = new URLSearchParams({
    pa: MERCHANT_UPI_ID,
    pn: 'WatchPay',
    am: order.amount.toFixed(2),
    cu: 'INR',
    tn: `WatchPay ${order.platform} ${order.requestCode}`,
  });
  return search.toString();
}

export function DemoOrderSheet({
  order,
  onClose,
  onConfirmPayment,
  onGoToOrders,
}: DemoOrderSheetProps) {
  const [phase, setPhase] = useState<'select' | 'confirming' | 'processing' | 'done'>('select');
  const [selectedGateway, setSelectedGateway] = useState<GatewayOption | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    setSelectedGateway(null);
    setCopiedUpi(false);
    setPhase(order?.isClaimed ? 'done' : 'select');
  }, [order]);

  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const totalCredit = order.amount + order.bonus;
  const upiQuery = buildUpiQuery(order);
  const genericUpiUri = `upi://pay?${upiQuery}`;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_UPI_ID);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleChooseGateway = (gateway: GatewayOption) => {
    setSelectedGateway(gateway);
    setPhase('confirming');

    const uri = gateway.buildUri(upiQuery);
    const link = document.createElement('a');
    link.href = uri;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmPayment = () => {
    if (phase !== 'confirming' || !selectedGateway) return;
    setPhase('processing');
    window.setTimeout(() => {
      onConfirmPayment(order, selectedGateway.name);
      setPhase('done');
    }, 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-order-title"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#0d1318] sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-white/15 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-600 dark:text-emerald-400">
              Payment Gateway · UPI Checkout
            </p>
            <h3
              id="buy-order-title"
              className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {order.platform} · {order.requestCode}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment gateway"
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/8 dark:bg-[#080c10]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Payable Amount</span>
            <span className="font-mono text-base font-bold text-slate-900 tabular-nums dark:text-white">
              ₹{order.amount.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">
              Commission (+{COMMISSION_PERCENT}%)
            </span>
            <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              +₹{order.bonus.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm dark:border-white/8">
            <span className="font-semibold text-slate-900 dark:text-white">Total Return Credit</span>
            <span className="font-mono text-base font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              ₹{totalCredit.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-white/8 dark:bg-[#080c10]">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Pay to UPI ID
            </span>
            <span className="block truncate font-mono text-xs font-bold text-slate-900 dark:text-white">
              {MERCHANT_UPI_ID}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyUpi}
            className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#111820] dark:text-slate-200 dark:hover:bg-[#18222d] shrink-0"
          >
            {copiedUpi ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {phase === 'select' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Choose App to Pay ₹{order.amount.toLocaleString('en-IN')}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                UPI Instant
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {GATEWAYS.map((gateway) => (
                <button
                  key={gateway.id}
                  type="button"
                  onClick={() => handleChooseGateway(gateway)}
                  className={`flex min-h-[58px] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition-all active:scale-[0.98] dark:border-white/10 dark:bg-[#111820] ${gateway.accentClass}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${gateway.badgeBg}`}
                  >
                    {gateway.badgeText}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                      {gateway.name}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                      Pay ₹{order.amount}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <a
              href={genericUpiUri}
              onClick={() => {
                setSelectedGateway({
                  id: 'upi',
                  name: 'UPI App',
                  accentClass: '',
                  buildUri: (p) => `upi://pay?${p}`,
                  badgeText: 'UPI',
                  badgeBg: 'bg-emerald-600 text-white',
                });
                setPhase('confirming');
              }}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Or open any installed UPI app (₹{order.amount})</span>
            </a>
          </div>
        )}

        {phase === 'confirming' && selectedGateway && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/8 p-4 text-center">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Opening {selectedGateway.name}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                ₹{order.amount.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                To <span className="font-mono font-semibold">{MERCHANT_UPI_ID}</span>
              </p>
              <a
                href={selectedGateway.buildUri(upiQuery)}
                className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-white px-3 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:bg-[#0d1318] dark:text-emerald-300 dark:hover:bg-[#121c22]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open {selectedGateway.name} Again</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('select')}
                className="col-span-1 flex min-h-[46px] items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="col-span-2 flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.98]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Confirm Payment</span>
              </button>
            </div>
          </div>
        )}

        {phase === 'processing' && (
          <div className="mt-6 flex flex-col items-center justify-center gap-3 py-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Submitting ₹{order.amount} payment request...
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Checking transaction to {MERCHANT_UPI_ID}
            </p>
          </div>
        )}

        {phase === 'done' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-800 dark:text-amber-200">
              <Clock className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold">
                  Payment Request Pending (₹{order.amount.toFixed(2)})
                </p>
                <p className="opacity-85">
                  Your ₹{order.amount} payment request (+₹{order.bonus} commission) is now Pending
                  in your Orders tab.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
              >
                Back to Home
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToOrders();
                }}
                className="min-h-[44px] rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                View Orders
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
