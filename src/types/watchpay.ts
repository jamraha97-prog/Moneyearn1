export type TabId = 'home' | 'orders' | 'profile';

export type OrderStatus = 'available' | 'sold_out' | 'claimed';

export type OrderFilter = 'all' | 'available' | 'sold_out';

export type OrderRecordStatus = 'Success' | 'Pending' | 'Failed';

export type OrderHistoryFilter = 'all' | 'Success' | 'Pending' | 'Failed';

export type PayoutChannel = 'PhonePe' | 'Google Pay' | 'Paytm' | 'Navi' | 'UPI Instant';

export interface LiveOrder {
  id: string;
  amount: number;
  bonus: number;
  platform: string;
  status: 'available' | 'sold_out';
  soldOutSecondsLeft?: number;
  cycleSeconds: 2 | 3 | 5;
  etaMinutes: number;
  requestCode: string;
  channel: PayoutChannel;
  isExitingLeft?: boolean;
  isFreshNew?: boolean;
}

export interface ClaimedOrder {
  id: string;
  orderId: string;
  requestCode: string;
  platform: string;
  amount: number;
  bonus: number;
  totalCredit: number;
  channel: string;
  upiId: string;
  claimedAt: string;
  status: OrderRecordStatus;
  failureReason?: string;
}

export interface WithdrawalRequest {
  id: string;
  amount: number;
  upiId: string;
  requestedAt: string;
  status: 'Pending' | 'Processed';
}

export interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'Open';
}

export interface WithdrawalTickerItem {
  id: string;
  user: string;
  amount: number;
  platform: string;
  timeAgo: string;
}

export interface WatchPayProfile {
  displayName: string;
  handle: string;
  guestCode?: string;
  preferredChannel: PayoutChannel;
  upiId: string;
}
