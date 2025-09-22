import api from './api'

export type TransactionType = 'income' | 'expense'

export interface TransactionDto {
  _id: string
  description: string
  amount: number
  type: TransactionType
  category: string
  date: string
  notes?: string
}

export interface TransactionListResponse {
  items: TransactionDto[]
  page: number
  limit: number
  total: number
}

export interface TransactionFilters {
  month?: string
  category?: string
  type?: TransactionType
  page?: number
  limit?: number
}

export async function listTransactions(filters: TransactionFilters) {
  const res = await api.get('/transactions', { params: filters })
  return res.data.data as TransactionListResponse
}

export async function createTransaction(payload: Omit<TransactionDto, '_id'>) {
  const res = await api.post('/transactions', payload)
  return res.data.data as TransactionDto
}

export async function updateTransaction(id: string, payload: Partial<Omit<TransactionDto, '_id'>>) {
  const res = await api.put(`/transactions/${id}`, payload)
  return res.data.data as TransactionDto
}

export async function deleteTransaction(id: string) {
  await api.delete(`/transactions/${id}`)
}
