import api from './api'

export interface RecentTransactionDto {
  description: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string
}

export interface SummaryResponseDto {
  totalBalance: number
  totalIncome: number
  totalExpense: number
  savingsPercent: number
  recentTransactions: RecentTransactionDto[]
}

export async function fetchSummary(month: string) {
  const res = await api.get('/summary', { params: { month } })
  return res.data.data as SummaryResponseDto
}
