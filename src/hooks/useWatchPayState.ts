import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_WITHDRAWALS,
  LIVE_ORDERS_DATA,
  MERCHANT_UPI_ID,
  REPLACEMENT_AMOUNTS,
  SUPPORTED_PLATFORMS,
} from '../data/mockOrders';
import { auth, db, initAnalytics } from '../lib/firebase';
import type {
  ClaimedOrder,
  LiveOrder,
  SupportTicket,
  WatchPayProfile,
  WithdrawalRequest,
  WithdrawalTickerItem,
} from '../types/watchpay';

const STORAGE_PREFIX = 'watchpay_app_state_v3';
const CYCLE_DURATIONS: readonly (2 | 3 | 5)[] = [2, 3, 2, 5, 3, 2];

interface PersistedState {
  theme: 'dark' | 'light';
  balance: number;
  claimedOrders: ClaimedOrder[];
  withdrawalRequests: WithdrawalRequest[];
  supportTickets: SupportTicket[];
  profile: WatchPayProfile;
}

function generateAutoGuestCode(): string {
  const num = 1000 + Math.floor(Math.random() * 9000);
  return `ABC-${num}`;
}

function createDefaultProfile(
  guestCode?: string,
  fallbackName?: string | null,
  fallbackEmail?: string | null
): WatchPayProfile {
  const code = guestCode || generateAutoGuestCode();
  return {
    displayName: fallbackName || `Member ${code}`,
    handle: fallbackEmail || code,
    guestCode: code,
    preferredChannel: 'UPI Instant',
    upiId: '',
  };
}

function getStorageKey(uid?: string | null): string {
  return `${STORAGE_PREFIX}_${uid || 'guest'}`;
}

function loadStateForUser(
  uid?: string | null,
  fallbackName?: string | null,
  fallbackEmail?: string | null
): PersistedState {
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) {
      const baseProfile = createDefaultProfile(undefined, fallbackName, fallbackEmail);
      return {
        theme: 'dark',
        balance: 0,
        claimedOrders: [],
        withdrawalRequests: [],
        supportTickets: [],
        profile: baseProfile,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const baseProfile = createDefaultProfile(
      parsed.profile?.guestCode,
      fallbackName,
      fallbackEmail
    );
    const rawProfileUpi = parsed.profile?.upiId === MERCHANT_UPI_ID ? '' : (parsed.profile?.upiId ?? '');
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      balance:
        typeof parsed.balance === 'number' && !Number.isNaN(parsed.balance) ? parsed.balance : 0,
      claimedOrders: Array.isArray(parsed.claimedOrders) ? parsed.claimedOrders : [],
      withdrawalRequests: Array.isArray(parsed.withdrawalRequests) ? parsed.withdrawalRequests : [],
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      profile: {
        ...baseProfile,
        ...(parsed.profile ?? {}),
        upiId: rawProfileUpi,
      },
    };
  } catch {
    return {
      theme: 'dark',
      balance: 0,
      claimedOrders: [],
      withdrawalRequests: [],
      supportTickets: [],
      profile: createDefaultProfile(undefined, fallbackName, fallbackEmail),
    };
  }
}

function createFreshOrder(slotIndex: number): LiveOrder {
  const amount = REPLACEMENT_AMOUNTS[Math.floor(Math.random() * REPLACEMENT_AMOUNTS.length)];
  const platform =
    SUPPORTED_PLATFORMS[Math.floor(Math.random() * SUPPORTED_PLATFORMS.length)].toUpperCase();
  const cycleSeconds = CYCLE_DURATIONS[Math.floor(Math.random() * CYCLE_DURATIONS.length)];
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const codePrefix = platform.slice(0, 2);

  return {
    id: `ord-${amount}-${Date.now()}-${slotIndex}-${Math.floor(Math.random() * 1000)}`,
    amount,
    bonus: Math.round(amount * 0.45),
    platform,
    status: 'available',
    cycleSeconds,
    etaMinutes: Math.floor(1 + Math.random() * 3),
    requestCode: `WP-${suffix}-${codePrefix}`,
    channel: 'UPI Instant',
    isExitingLeft: false,
    isFreshNew: true,
  };
}

export function useWatchPayState() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [state, setState] = useState<PersistedState>(() => loadStateForUser(null));
  const [withdrawals, setWithdrawals] = useState<WithdrawalTickerItem[]>(INITIAL_WITHDRAWALS);
  const [hourlyTimerSeconds, setHourlyTimerSeconds] = useState<number>(3600);

  const [liveOrders, setLiveOrders] = useState<LiveOrder[]>(() =>
    LIVE_ORDERS_DATA.map((order) => ({
      ...order,
      soldOutSecondsLeft: order.status === 'sold_out' ? order.cycleSeconds : undefined,
      isExitingLeft: false,
      isFreshNew: false,
    }))
  );

  const liveOrdersRef = useRef<LiveOrder[]>(liveOrders);
  liveOrdersRef.current = liveOrders;

  const replacingIdsRef = useRef<Set<string>>(new Set());
  const pendingTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    void initAnalytics();
    return () => {
      for (const t of pendingTimeoutsRef.current) {
        window.clearTimeout(t);
      }
    };
  }, []);

  // Firebase Auth subscription
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setIsGuest(false);
        const localLoaded = loadStateForUser(user.uid, user.displayName, user.email);
        setState((prev) => ({
          ...localLoaded,
          theme: prev.theme,
        }));

        try {
          const snap = await getDoc(doc(db, 'watchpay_users', user.uid));
          if (snap.exists()) {
            const remote = snap.data() as Partial<PersistedState>;
            setState((curr) => ({
              ...curr,
              balance: typeof remote.balance === 'number' ? remote.balance : curr.balance,
              claimedOrders: Array.isArray(remote.claimedOrders)
                ? remote.claimedOrders
                : curr.claimedOrders,
              withdrawalRequests: Array.isArray(remote.withdrawalRequests)
                ? remote.withdrawalRequests
                : curr.withdrawalRequests,
              supportTickets: Array.isArray(remote.supportTickets)
                ? remote.supportTickets
                : curr.supportTickets,
              profile: {
                ...curr.profile,
                ...(remote.profile ?? {}),
              },
            }));
          }
        } catch {
          // Local storage fallback
        }
      } else {
        setState((prev) => ({
          ...loadStateForUser(null),
          theme: prev.theme,
        }));
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // 1-hour header countdown timer (resets to 3600 when hitting 0)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setHourlyTimerSeconds((prev) => (prev <= 1 ? 3600 : prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Deterministic 2s / 3s / 5s order rotation:
  // Available -> Sold Out (2s/3s/5s countdown) -> Slide Left -> New Order Slide In
  useEffect(() => {
    let tickCounter = 0;

    const interval = window.setInterval(() => {
      tickCounter += 1;
      const currentSnapshot = liveOrdersRef.current;
      const newlyExiting: { id: string; slotIndex: number }[] = [];

      const updated = currentSnapshot.map((order, idx) => {
        if (order.status === 'sold_out' && !order.isExitingLeft) {
          const nextLeft = (order.soldOutSecondsLeft ?? order.cycleSeconds) - 1;
          if (nextLeft <= 0) {
            if (!replacingIdsRef.current.has(order.id)) {
              replacingIdsRef.current.add(order.id);
              newlyExiting.push({ id: order.id, slotIndex: idx });
            }
            return { ...order, soldOutSecondsLeft: 0, isExitingLeft: true };
          }
          return { ...order, soldOutSecondsLeft: nextLeft };
        }
        return order;
      });

      // Every 2 seconds, rotate 1 available order into Sold Out (2s, 3s, or 5s)
      const activeSoldOutCount = updated.filter(
        (o) => o.status === 'sold_out' || o.isExitingLeft
      ).length;

      if (tickCounter % 2 === 0 || activeSoldOutCount < 2) {
        const candidates = updated
          .map((o, i) => ({ o, i }))
          .filter(({ o }) => o.status === 'available' && !o.isExitingLeft && !o.isFreshNew);

        if (candidates.length > 0 && activeSoldOutCount < 4) {
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          const duration = CYCLE_DURATIONS[Math.floor(Math.random() * CYCLE_DURATIONS.length)];
          updated[picked.i] = {
            ...picked.o,
            status: 'sold_out',
            cycleSeconds: duration,
            soldOutSecondsLeft: duration,
          };
        }
      }

      setLiveOrders(updated);

      // Schedule exact replacement right after 220ms left-scroll exit completes
      if (newlyExiting.length > 0) {
        for (const target of newlyExiting) {
          const replaceTimer = window.setTimeout(() => {
            const replacement = createFreshOrder(target.slotIndex);
            setLiveOrders((curr) =>
              curr.map((o) => (o.id === target.id ? replacement : o))
            );
            replacingIdsRef.current.delete(target.id);

            const settleTimer = window.setTimeout(() => {
              setLiveOrders((curr) =>
                curr.map((o) => (o.id === replacement.id ? { ...o, isFreshNew: false } : o))
              );
            }, 240);
            pendingTimeoutsRef.current.push(settleTimer);
          }, 220);

          pendingTimeoutsRef.current.push(replaceTimer);
        }
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Theme & local persistence
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      const uid = firebaseUser?.uid ?? null;
      localStorage.setItem(getStorageKey(uid), JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, firebaseUser]);

  const syncRemote = (nextState: PersistedState) => {
    if (!firebaseUser) return;
    void setDoc(
      doc(db, 'watchpay_users', firebaseUser.uid),
      {
        balance: nextState.balance,
        claimedOrders: nextState.claimedOrders.slice(0, 50),
        withdrawalRequests: nextState.withdrawalRequests.slice(0, 30),
        supportTickets: nextState.supportTickets.slice(0, 20),
        profile: nextState.profile,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    ).catch(() => {
      // Silent fallback
    });
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const claimOrderPayment = (order: LiveOrder, gatewayName: string) => {
    const totalCredit = order.amount + order.bonus;
    const recordId = `ord-req-${Date.now()}`;

    const newRecord: ClaimedOrder = {
      id: recordId,
      orderId: order.id,
      requestCode: order.requestCode,
      platform: order.platform,
      amount: order.amount,
      bonus: order.bonus,
      totalCredit,
      channel: gatewayName,
      upiId: MERCHANT_UPI_ID,
      claimedAt: new Date().toISOString(),
      status: 'Pending',
    };

    setState((prev) => {
      const nextState: PersistedState = {
        ...prev,
        claimedOrders: [newRecord, ...prev.claimedOrders],
      };
      syncRemote(nextState);
      return nextState;
    });

    setWithdrawals((prev) => [
      {
        id: `w-${Date.now()}`,
        user: state.profile.displayName,
        amount: order.amount,
        platform: order.platform,
        timeAgo: 'Just now',
      },
      ...prev.slice(0, 8),
    ]);

    const failTimer = window.setTimeout(() => {
      setState((prev) => {
        const updatedOrders = prev.claimedOrders.map((item) =>
          item.id === recordId && item.status === 'Pending'
            ? {
                ...item,
                status: 'Failed' as const,
                failureReason: 'UPI confirmation not received for usadubai@ptyes.',
              }
            : item
        );
        const nextState: PersistedState = { ...prev, claimedOrders: updatedOrders };
        syncRemote(nextState);
        return nextState;
      });
    }, 5500);

    pendingTimeoutsRef.current.push(failTimer);
    return newRecord;
  };

  const updateProfile = (patch: Partial<WatchPayProfile>) => {
    setState((prev) => {
      const nextState: PersistedState = {
        ...prev,
        profile: { ...prev.profile, ...patch },
      };
      syncRemote(nextState);
      return nextState;
    });
  };

  const requestWithdrawal = (amount: number, upiId: string) => {
    const req: WithdrawalRequest = {
      id: `wd-${Date.now()}`,
      amount,
      upiId,
      requestedAt: new Date().toISOString(),
      status: 'Pending',
    };
    setState((prev) => {
      const nextState: PersistedState = {
        ...prev,
        balance: Math.max(0, prev.balance - amount),
        withdrawalRequests: [req, ...prev.withdrawalRequests],
      };
      syncRemote(nextState);
      return nextState;
    });
    return req;
  };

  const submitSupportTicket = (subject: string, message: string) => {
    const ticket: SupportTicket = {
      id: `SUP-${Math.floor(10000 + Math.random() * 90000)}`,
      subject,
      message,
      createdAt: new Date().toISOString(),
      status: 'Open',
    };
    setState((prev) => {
      const nextState: PersistedState = {
        ...prev,
        supportTickets: [ticket, ...prev.supportTickets],
      };
      syncRemote(nextState);
      return nextState;
    });
    return ticket;
  };

  const resetSession = () => {
    setState((prev) => {
      const nextState: PersistedState = {
        theme: prev.theme,
        balance: 0,
        claimedOrders: [],
        withdrawalRequests: [],
        supportTickets: [],
        profile: prev.profile,
      };
      syncRemote(nextState);
      return nextState;
    });
    setWithdrawals(INITIAL_WITHDRAWALS);
  };

  const enterGuestMode = () => {
    setState((prev) => {
      const guestCode = prev.profile.guestCode || generateAutoGuestCode();
      return {
        ...prev,
        profile: {
          ...prev.profile,
          guestCode,
          displayName:
            !prev.profile.displayName || prev.profile.displayName === 'WatchPay Member'
              ? `Member ${guestCode}`
              : prev.profile.displayName,
          handle: guestCode,
        },
      };
    });
    setIsGuest(true);
  };

  const exitAuthSession = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    setIsGuest(false);
  };

  const claimedOrderIds = useMemo(
    () =>
      new Set(
        state.claimedOrders
          .filter((c) => c.status === 'Success' || c.status === 'Pending')
          .map((c) => c.orderId)
      ),
    [state.claimedOrders]
  );

  const ordersWithLiveState = useMemo(() => {
    return liveOrders.map((order) => ({
      ...order,
      isClaimed: claimedOrderIds.has(order.id),
    }));
  }, [liveOrders, claimedOrderIds]);

  return {
    authReady,
    firebaseUser,
    isAuthenticated: Boolean(firebaseUser) || isGuest,
    isGuest,
    theme: state.theme,
    balance: state.balance,
    claimedOrders: state.claimedOrders,
    withdrawalRequests: state.withdrawalRequests,
    supportTickets: state.supportTickets,
    profile: state.profile,
    withdrawals,
    orders: ordersWithLiveState,
    hourlyTimerSeconds,
    toggleTheme,
    claimOrderPayment,
    updateProfile,
    requestWithdrawal,
    submitSupportTicket,
    resetSession,
    enterGuestMode,
    exitAuthSession,
  };
}
