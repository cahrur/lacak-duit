export interface User {
  id: number
  email: string
  name: string
  salary: number
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
}

export interface Transaction {
  id: number
  user_id: number
  pocket_id?: number
  type: 'income' | 'expense'
  amount: number
  description: string
  category: string
  date: string
  is_scanned: boolean
  scan_data?: string
  created_at: string
  updated_at: string
  pocket?: Pocket
}

export interface TransactionRequest {
  type: 'income' | 'expense'
  amount: number
  description: string
  category: string
  date: string
  pocket_id?: number
}

export interface Pocket {
  id: number
  user_id: number
  name: string
  percentage: number
  balance: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PocketRequest {
  name: string
  percentage: number
}

export interface ScanRequest {
  image_data: string
}

export interface ScanResponse {
  amount: number
  description: string
  category: string
  date: string
}

export interface RecapResponse {
  total_income: number
  total_expense: number
  balance: number
  pocket_balances: PocketBalance[]
  category_summary: Record<string, CategorySummary>
  monthly_data: MonthlyData[]
}

export interface PocketBalance {
  pocket_id: number
  pocket_name: string
  balance: number
  percentage: number
}

export interface CategorySummary {
  total_amount: number
  count: number
}

export interface MonthlyData {
  month: string
  income: number
  expense: number
  balance: number
}

export interface ApiError {
  error: string
}
