import api from './api'
import { TransactionDto } from './transactions'

export interface TrendPoint {
  name: string
  income: number
  expenses: number
}

export interface CategorySlice {
  name: string
  value: number
}

export interface ExtendedSummaryDto {
  totalBalance: number
  totalIncome: number
  totalExpense: number
  savingsPercent: number
  recentTransactions: Array<{
    description: string
    amount: number
    type: 'income' | 'expense'
    category: string
    date: string
  }>
  trends: TrendPoint[]
  categoryBreakdown: CategorySlice[]
}

export async function fetchExtendedSummary(month: string) {
  const res = await api.get('/summary', { params: { month } })
  return res.data.data as ExtendedSummaryDto
}

export async function exportTransactionsCsv(month: string, category?: string) {
  const params: any = { month, limit: 1000 }
  if (category) params.category = category
  const res = await api.get('/transactions', { params })
  const items = res.data.data.items as TransactionDto[]

  const headers = ['Date', 'Payee', 'Category', 'Type', 'Amount']
  const rows = items.map((t) => [
    new Date(t.date).toISOString().slice(0, 10),
    t.description.replaceAll('"', '""'),
    t.category.replaceAll('"', '""'),
    t.type,
    t.amount.toFixed(2),
  ])

  const csv = [headers, ...rows]
    .map((r) => r.map((c) => `"${c}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  return url
}
