import {
  ArrowDownToLine,
  Check,
  Headphones,
  LogIn,
  LogOut,
  RotateCcw,
  Send,
  User,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  ClaimedOrder,
  SupportTicket,
  WatchPayProfile,
  WithdrawalRequest,
} from '../types/watchpay';

interface ProfileViewProps {
  balance: number;
  claimedOrders: ClaimedOrder[];
  withdrawalRequests: WithdrawalRequest[];
  supportTickets: SupportTicket[];
  profile: WatchPayProfile;
  theme: 'dark' | 'light';
  userEmail: string | null;
  isGuest: boolean;
  onUpdateProfile: (patch: Partial<WatchPayProfile>) => void;
  onRequestWithdrawal: (amount: number, upiId: string) => void;
  onSubmitSupportTicket: (subject: string, message: string) => SupportTicket;
  onToggleTheme: () => void;
  onResetSession: () => void;
  onExitAuth: () => void;
}

const SUPPORT_SUBJECTS = [
  'Payment Pending / Failed',
  'Withdrawal Request',
  '45% Commission Query',
  'Account & Login Help',
];

export function ProfileView({
  balance,
  claimedOrders,
  withdrawalRequests,
  supportTickets,
  profile,
  theme,
  userEmail,
  isGuest,
  onUpdateProfile,
  onRequestWithdrawal,
  onSubmitSupportTicket,
  onToggleTheme,
  onResetSession,
  onExitAuth,
}: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [upiDraft, setUpiDraft] = useState(profile.upiId);
  const [savedNotice, setSavedNotice] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawUpi, setWithdrawUpi] = useState(profile.upiId);
  const [withdrawFeedback, setWithdrawFeedback] = useState<string | null>(null);

  const [supportSubject, setSupportSubject] = useState(SUPPORT_SUBJECTS[0]);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportFeedback, setSupportFeedback] = useState<string | null>(null);

  useEffect(() => {
    setNameDraft(profile.displayName);
    setUpiDraft(profile.upiId);
    setWithdrawUpi(profile.upiId);
  }, [profile.displayName, profile.upiId]);

  const totalCommission = claimedOrders
    .filter((o) => o.status === 'Success')
    .reduce((sum, o) => sum + o.bonus, 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      displayName: nameDraft.trim() || `Member ${profile.guestCode || 'ABC'}`,
      upiId: upiDraft.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(withdrawAmount);
    const cleanUpi = withdrawUpi.trim();
    if (cleanUpi.length < 6 || Number.isNaN(numericAmount) || numericAmount < 100) {
      setWithdrawFeedback('Enter a valid UPI ID or mobile number and minimum ₹100.');
      return;
    }
    if (numericAmount > balance) {
      setWithdrawFeedback(`Available wallet balance is ₹${balance.toFixed(2)}.`);
      return;
    }
    onRequestWithdrawal(numericAmount, cleanUpi);
    setWithdrawAmount('');
    setWithdrawFeedback(`Withdrawal request for ₹${numericAmount} submitted to ${cleanUpi}.`);
    window.setTimeout(() => setWithdrawFeedback(null), 3500);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) {
      setSupportFeedback('Please describe your issue before submitting.');
      return;
    }
    const ticket = onSubmitSupportTicket(supportSubject, supportMessage.trim());
    setSupportMessage('');
    setSupportFeedback(`Support ticket ${ticket.id} created. Our team will respond shortly.`);
    window.setTimeout(() => setSupportFeedback(null), 4000);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#0d1318] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1
              className="text-xl font-bold text-slate-900 dark:text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {profile.displayName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {userEmail
                ? `${userEmail} · Registered Account`
                : `Guest ID: ${profile.guestCode || profile.handle}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Wallet Balance</span>
            <span className="font-mono text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              ₹{balance.toFixed(2)}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Commission (45%)
            </span>
            <span className="font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              ₹{totalCommission.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Wallet & Commission Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#0d1318]">
        <div className="flex items-center gap-2.5">
          <Wallet className="h-5 w-5 text-emerald-500" aria-hidden="true" />
          <h2
            className="text-base font-bold text-slate-900 dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Wallet &amp; Commission
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/8 dark:bg-[#080c10]">
            <span className="text-xs text-slate-500 dark:text-slate-400">Available Wallet</span>
            <p className="mt-1 font-mono text-lg font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              ₹{balance.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/8 dark:bg-[#080c10]">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Commission Rate
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              45% Per Order
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/8 dark:bg-[#080c10]">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Total Commission Earned
            </span>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              ₹{totalCommission.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Request Withdrawal Section */}
        <form
          onSubmit={handleWithdrawalSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#0d1318]"
        >
          <div className="flex items-center gap-2.5">
            <ArrowDownToLine className="h-5 w-5 text-emerald-500" aria-hidden="true" />
            <h2
              className="text-base font-bold text-slate-900 dark:text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Request Withdrawal
            </h2>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wd-amount"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Amount (Min ₹100)
            </label>
            <input
              id="wd-amount"
              type="number"
              min={100}
              step={1}
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="500"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#080c10] dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wd-upi"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Receiving UPI ID or Mobile Number
            </label>
            <input
              id="wd-upi"
              type="text"
              value={withdrawUpi}
              onChange={(e) => setWithdrawUpi(e.target.value)}
              placeholder="Enter your UPI ID or number"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#080c10] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          {withdrawFeedback && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {withdrawFeedback}
            </p>
          )}

          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            <span>Submit Withdrawal Request</span>
          </button>

          {withdrawalRequests.length > 0 && (
            <div className="space-y-2 border-t border-slate-200/80 pt-3 dark:border-white/8">
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Recent Withdrawal Requests
              </span>
              {withdrawalRequests.slice(0, 3).map((wd) => (
                <div
                  key={wd.id}
                  className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="font-mono font-semibold tabular-nums">
                    ₹{wd.amount} → {wd.upiId}
                  </span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    {wd.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Customer Support Section */}
        <form
          onSubmit={handleSupportSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#0d1318]"
        >
          <div className="flex items-center gap-2.5">
            <Headphones className="h-5 w-5 text-emerald-500" aria-hidden="true" />
            <h2
              className="text-base font-bold text-slate-900 dark:text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Customer Support
            </h2>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sup-subject"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Issue Category
            </label>
            <select
              id="sup-subject"
              value={supportSubject}
              onChange={(e) => setSupportSubject(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#080c10] dark:text-white"
            >
              {SUPPORT_SUBJECTS.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sup-message"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Message / Order Reference
            </label>
            <textarea
              id="sup-message"
              rows={3}
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder="Share order code, payment amount, or UPI reference..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#080c10] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          {supportFeedback && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {supportFeedback}
            </p>
          )}

          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-500/25 dark:text-emerald-300"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send Support Ticket</span>
          </button>

          {supportTickets.length > 0 && (
            <div className="space-y-2 border-t border-slate-200/80 pt-3 dark:border-white/8">
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Your Support Tickets
              </span>
              {supportTickets.slice(0, 2).map((tk) => (
                <div
                  key={tk.id}
                  className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="truncate font-mono">
                    {tk.id} · {tk.subject}
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {tk.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Account Settings & Appearance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#0d1318]"
        >
          <h2
            className="text-base font-bold text-slate-900 dark:text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Profile Settings
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="wp-display-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Display Name
            </label>
            <input
              id="wp-display-name"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#080c10] dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wp-upi-id"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Your Receiving UPI ID / Number
            </label>
            <input
              id="wp-upi-id"
              type="text"
              value={upiDraft}
              onChange={(e) => setUpiDraft(e.target.value)}
              placeholder="Enter your UPI ID or number"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#080c10] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/15"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Preferences</span>
            )}
          </button>
        </form>

        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#0d1318]">
          <div className="space-y-4">
            <h2
              className="text-base font-bold text-slate-900 dark:text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Appearance &amp; Account
            </h2>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-white/8 dark:bg-[#080c10]">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Color Theme</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Currently using {theme === 'dark' ? 'Dark' : 'Light'} mode
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#111820] dark:text-slate-200 dark:hover:bg-[#18222d]"
              >
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onResetSession}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/8 px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-500/15 dark:text-rose-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Data</span>
            </button>

            <button
              type="button"
              onClick={onExitAuth}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#080c10] dark:text-slate-200 dark:hover:bg-white/5"
            >
              {isGuest ? (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Login / Sign Up</span>
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
