import { api } from '../utils/api'
import { Transaction, TransactionRequest, ScanRequest, ScanResponse, RecapResponse } from '../types'

export const transactionService = {
  async scanTransaction(imageData: string): Promise<ScanResponse> {
    const response = await api.post<ScanResponse>('/transactions/scan', { imageData })
    return response.data
  },

  async createTransaction(data: TransactionRequest): Promise<{ message: string; transaction: Transaction }> {
    const response = await api.post<{ message: string; transaction: Transaction }>('/transactions', data)
    return response.data
  },

  async getTransactions(limit = 10, offset = 0, filters?: { start_date?: string; end_date?: string; category?: string; type?: 'income' | 'expense' }): Promise<{ transactions: Transaction[] }> {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
    if (filters?.start_date) params.set('start_date', filters.start_date)
    if (filters?.end_date) params.set('end_date', filters.end_date)
    if (filters?.category) params.set('category', filters.category)
    if (filters?.type) params.set('type', filters.type)
    const response = await api.get<{ transactions: Transaction[] }>(`/transactions?${params.toString()}`)
    return response.data
  },

  async getTransaction(id: number): Promise<{ transaction: Transaction }> {
    const response = await api.get<{ transaction: Transaction }>(`/transactions/${id}`)
    return response.data
  },

  async updateTransaction(id: number, data: TransactionRequest): Promise<{ message: string; transaction: Transaction }> {
    const response = await api.put<{ message: string; transaction: Transaction }>(`/transactions/${id}`, data)
    return response.data
  },

  async deleteTransaction(id: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/transactions/${id}`)
    return response.data
  },

  async getRecap(): Promise<RecapResponse> {
    const response = await api.get<RecapResponse>('/transactions/recap')
    return response.data
  },
}
