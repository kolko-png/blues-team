// Tipe-tipe ini merepresentasikan struktur tabel di supabase/schema.sql.
// Idealnya di-generate otomatis dengan `supabase gen types typescript`,
// tapi didefinisikan manual dulu agar development tidak terblokir.

export type UserRole = "owner" | "admin" | "staff";
export type AccountType = "real" | "demo";
export type ClientStatus = "active" | "inactive" | "stopped" | "pending";
export type TransactionType = "income" | "expense" | "transfer";
export type NotificationType = "info" | "success" | "warning" | "error";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Broker {
  id: string;
  name: string;
  logo_url: string | null;
  website: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string | null;
  photo_url: string | null;
  broker_id: string | null;
  broker?: Broker;
  trading_account_number: string | null;
  account_type: AccountType;
  join_date: string;
  start_balance: number;
  current_balance: number;
  next_month_balance: number | null;
  profit_nominal: number; // generated column
  growth_percent: number; // generated column
  status: ClientStatus;
  pic_id: string | null;
  pic?: Profile;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientBalanceHistory {
  id: string;
  client_id: string;
  balance_before: number;
  balance_after: number;
  note: string | null;
  screenshot_url: string | null;
  recorded_by: string | null;
  recorded_at: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  is_active: boolean;
  created_at: string;
}

export interface CashAccount {
  id: string;
  name: string;
  opening_balance: number;
  current_balance: number;
  is_active: boolean;
  created_at: string;
}

export interface Income {
  id: string;
  date: string;
  category_id: string | null;
  category?: Category;
  cash_account_id: string | null;
  client_id: string | null;
  client?: Client;
  amount: number;
  description: string | null;
  proof_url: string | null;
  staff_id: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  date: string;
  category_id: string | null;
  category?: Category;
  cash_account_id: string | null;
  vendor: string | null;
  amount: number;
  description: string | null;
  attachment_url: string | null;
  staff_id: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  from_cash_account_id: string | null;
  to_cash_account_id: string | null;
  amount: number;
  description: string | null;
  staff_id: string | null;
  created_at: string;
}

export interface Attachment {
  id: string;
  entity_type: string;
  entity_id: string;
  file_url: string;
  file_name: string | null;
  file_type: string | null;
  uploaded_by: string | null;
  uploaded_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  user?: Profile;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  description: string;
  ip_address: string | null;
  device: string | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: unknown;
  updated_by: string | null;
  updated_at: string;
}

// Ringkasan yang dipakai di Dashboard
export interface DashboardSummary {
  totalCash: number;
  totalIncome: number;
  totalExpense: number;
  profitThisMonth: number;
  profitThisYear: number;
  totalClients: number;
  activeClients: number;
  newClientsThisMonth: number;
  stoppedClients: number;
  topBroker: string | null;
  totalClientCapital: number;
  totalCurrentEquity: number;
  totalProfit: number;
  averageGrowth: number;
  topGainerClient: Client | null;
  topLoserClient: Client | null;
}
