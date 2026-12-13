import { ArrowDownToLine, CheckCircle2, ClipboardList, Wallet, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ClaimedOrder, WithdrawalRequest } from '../types/watchpay';

interface WalletModalProps {
  isOpen: boolean;
  balance: number;
  defaultUpiId: string;
  claimedOrders: ClaimedOrder[];
  withdrawalRequests: WithdrawalRequest[];
  onClose: () => void;
  onViewOrders: () => void;
  onRequestWithdrawal: (amount: number, upiId: string) => void;
}

export function WalletModal({
  isOpen,
  balance,
  defaultUpiId,
  claimedOrders,
  withdrawalRequests,
  onClose,
  onViewOrders,
  onRequestWithdrawal,
}: WalletModalProps) {
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [amount, setAmount] = useState('100');
  const [upiId, setUpiId] = useState(defaultUpiId);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShowWithdrawForm(false);
    setAmount(balance >= 100 ? String(Math.floor(balance)) : '100');
    setUpiId(defaultUpiId);
    setErrorMsg(null);
    setSuccessMsg(null);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, balance, defaultUpiId, onClose]);

  if (!isOpen) return null;

  const successOrders = claimedOrders.filter((o) => o.status === 'Success');
  const totalPrincipal = successOrders.reduce((sum, o) => sum + o.amount, 0);
  const totalCommission = successOrders.reduce((sum, o) => sum + o.bonus, 0);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const numericAmount = Number(amount);
    const cleanUpi = upiId.trim();

    if (Number.isNaN(numericAmount) || numericAmount < 100) {
      setErrorMsg('Minimum withdrawal amount is ₹100.');
      return;
    }
    if (cleanUpi.length < 6) {
      setErrorMsg('Please enter a valid UPI ID or mobile number.');
      return;
    }
    if (numericAmount > balance) {
      setErrorMsg(`Insufficient wallet balance (Available: ₹${balance.toFixed(2)}).`);
      return;
    }

    onRequestWithdrawal(numericAmount, cleanUpi);
    setSuccessMsg(`Withdrawal request of ₹${numericAmount.toFixed(2)} submitted to ${cleanUpi}.`);
    setShowWithdrawForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#0d1318] sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-white/15 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="wallet-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Wallet &amp; Commission
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Minimum withdrawal: ₹100
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/8 dark:bg-[#080c10]">
          <span className="text-xs text-slate-500 dark:text-slate-400">Available Balance</span>
          <p className="mt-1 font-mono text-3xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            ₹{balance.toFixed(2)}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-xs dark:border-white/8">
            <div>
              <span className="block text-slate-500 dark:text-slate-400">Verified Principal</span>
              <span className="mt-0.5 block font-mono font-bold text-slate-900 tabular-nums dark:text-white">
                ₹{totalPrincipal.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="block text-slate-500 dark:text-slate-400">Commission (45%)</span>
              <span className="mt-0.5 block font-mono font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                +₹{totalCommission.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {successMsg && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        {showWithdrawForm && (
          <form
            onSubmit={handleWithdrawSubmit}
            className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#080c10]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Withdraw to UPI
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Min ₹100
              </span>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="modal-wd-amount"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                Withdrawal Amount (₹)
              </label>
              <input
                id="modal-wd-amount"
                type="number"
                min={100}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#0d1318] dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="modal-wd-upi"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                Receiving UPI ID or Mobile Number
              </label>
              <input
                id="modal-wd-upi"
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="Enter your UPI ID or number"
                className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#0d1318] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirm Withdraw</span>
            </button>
          </form>
        )}

        {withdrawalRequests.length > 0 && !showWithdrawForm && (
          <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/8 dark:bg-[#080c10]">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Latest Withdrawal</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {withdrawalRequests[0].status}
              </span>
            </div>
            <p className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
              ₹{withdrawalRequests[0].amount} → {withdrawalRequests[0].upiId}
            </p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setShowWithdrawForm((prev) => !prev);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
              showWithdrawForm
                ? 'border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showWithdrawForm ? 'Cancel Withdraw' : 'Withdraw'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onViewOrders();
            }}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#111820] dark:text-slate-200 dark:hover:bg-[#18222d]"
          >
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Orders ({claimedOrders.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
