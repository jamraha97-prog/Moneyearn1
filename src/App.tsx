import { Clock, Flame, Info, Loader2, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuthPage } from './components/AuthPage';
import { BottomNav } from './components/BottomNav';
import { DemoOrderSheet } from './components/DemoOrderSheet';
import { OrderCard } from './components/OrderCard';
import { OrdersView } from './components/OrdersView';
import { ProfileView } from './components/ProfileView';
import { TopBar } from './components/TopBar';
import { WalletModal } from './components/WalletModal';
import { WithdrawalsTicker } from './components/WithdrawalsTicker';
import { SUPPORTED_PLATFORMS } from './data/mockOrders';
import { useWatchPayState } from './hooks/useWatchPayState';
import type { LiveOrder, OrderFilter, TabId } from './types/watchpay';

function formatCountdown(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function App() {
  const {
    authReady,
    firebaseUser,
    isAuthenticated,
    isGuest,
    theme,
    balance,
    claimedOrders,
    withdrawalRequests,
    supportTickets,
    profile,
    withdrawals,
    orders,
    hourlyTimerSeconds,
    toggleTheme,
    claimOrderPayment,
    updateProfile,
    requestWithdrawal,
    submitSupportTicket,
    resetSession,
    enterGuestMode,
    exitAuthSession,
  } = useWatchPayState();

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('ALL');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (filter === 'available' && (order.status !== 'available' || order.isClaimed)) {
        return false;
      }
      if (filter === 'sold_out' && order.status !== 'sold_out') {
        return false;
      }
      if (platformFilter !== 'ALL' && order.platform !== platformFilter) {
        return false;
      }
      return true;
    });
  }, [orders, filter, platformFilter]);

  const selectedOrder = useMemo(
    () => (selectedOrderId ? orders.find((o) => o.id === selectedOrderId) ?? null : null),
    [orders, selectedOrderId]
  );

  const availableCount = orders.filter((o) => o.status === 'available' && !o.isClaimed).length;

  const handleSoldOutClick = (order: LiveOrder) => {
    const secs = order.soldOutSecondsLeft ?? order.cycleSeconds;
    showToast(`${order.platform} ₹${order.amount} refreshing in ${secs}s.`);
  };

  const handleReset = () => {
    resetSession();
    showToast('Wallet balance and order history reset to ₹0.00.');
  };

  const handleRetryOrder = (orderId: string) => {
    const existing = orders.find((o) => o.id === orderId);
    if (existing) {
      setSelectedOrderId(existing.id);
    } else {
      setActiveTab('home');
      showToast('Select any live order to start a fresh payment.');
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-[#080c10] dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-500" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
            Loading WatchPay...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onContinueAsGuest={() => {
          enterGuestMode();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-[#080c10] dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        balance={balance}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenWalletModal={() => setWalletOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 pt-4 pb-20 sm:px-6 sm:pt-5 md:pb-12">
        {activeTab === 'home' && (
          <div className="space-y-4">
            <WithdrawalsTicker items={withdrawals} />

            <section
              aria-label="Live Orders overview"
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/8 dark:bg-[#0d1318] sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-500 shrink-0" aria-hidden="true" />
                  <h1
                    className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Live Orders
                  </h1>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Instant Amount + 45% Commission · Payouts from {SUPPORTED_PLATFORMS.join(', ')}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
                <div
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5"
                  aria-label="Live session countdown timer"
                >
                  <Clock
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                    {formatCountdown(hourlyTimerSeconds)}
                  </span>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                  <Zap className="h-5 w-5 fill-current" aria-hidden="true" />
                </div>
              </div>
            </section>

            <section aria-label="Payout request cards" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/8 dark:bg-[#0d1318]"
                  role="tablist"
                  aria-label="Filter orders by status"
                >
                  {(
                    [
                      { id: 'all', label: `All (${orders.length})` },
                      { id: 'available', label: `Available (${availableCount})` },
                      {
                        id: 'sold_out',
                        label: `Sold Out (${orders.filter((o) => o.status === 'sold_out').length})`,
                      },
                    ] as const
                  ).map((item) => {
                    const isActive = filter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setFilter(item.id)}
                        className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="platform-select" className="sr-only">
                    Filter by platform
                  </label>
                  <select
                    id="platform-select"
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value)}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#0d1318] dark:text-slate-200"
                  >
                    <option value="ALL">All Platforms</option>
                    {SUPPORTED_PLATFORMS.map((p) => (
                      <option key={p} value={p.toUpperCase()}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-white/8 dark:bg-[#0d1318]">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No orders match the current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all');
                      setPlatformFilter('ALL');
                    }}
                    className="mt-3 min-h-[40px] rounded-xl bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 overflow-hidden md:grid-cols-2 lg:grid-cols-3">
                  {filteredOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onBuyNow={(ord) => setSelectedOrderId(ord.id)}
                      onSoldOutClick={handleSoldOutClick}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'orders' && (
          <OrdersView
            claimedOrders={claimedOrders}
            onBrowseOrders={() => setActiveTab('home')}
            onRetryOrder={handleRetryOrder}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            balance={balance}
            claimedOrders={claimedOrders}
            withdrawalRequests={withdrawalRequests}
            supportTickets={supportTickets}
            profile={profile}
            theme={theme}
            userEmail={firebaseUser?.email ?? null}
            isGuest={isGuest}
            onUpdateProfile={updateProfile}
            onRequestWithdrawal={requestWithdrawal}
            onSubmitSupportTicket={submitSupportTicket}
            onToggleTheme={toggleTheme}
            onResetSession={handleReset}
            onExitAuth={() => {
              void exitAuthSession();
              setActiveTab('home');
            }}
          />
        )}
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-800 shadow-xl dark:border-white/12 dark:bg-[#141c24] dark:text-slate-100 md:bottom-6"
        >
          <Info className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <DemoOrderSheet
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        onConfirmPayment={(order, gatewayName) => {
          claimOrderPayment(order, gatewayName);
        }}
        onGoToOrders={() => setActiveTab('orders')}
      />

      <WalletModal
        isOpen={walletOpen}
        balance={balance}
        defaultUpiId={profile.upiId}
        claimedOrders={claimedOrders}
        withdrawalRequests={withdrawalRequests}
        onClose={() => setWalletOpen(false)}
        onViewOrders={() => setActiveTab('orders')}
        onRequestWithdrawal={requestWithdrawal}
      />

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        ordersCount={claimedOrders.length}
      />
    </div>
  );
}
