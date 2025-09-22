import api from './api'

export interface BudgetItemDto {
  _id: string
  month: string
  category: string | null
  amount: number
  used: number
  percent: number
  overspend?: boolean
  overspent?: boolean
}

export interface BudgetsListDto {
  items: BudgetItemDto[]
}

export interface CreateBudgetPayload {
  month: string
  category?: string | null
  amount: number
}

export interface UpdateBudgetPayload {
  amount?: number
  category?: string | null
}

export async function listBudgets(month: string) {
  const res = await api.get('/budgets', { params: { month } })
  return res.data.data as BudgetsListDto
}

export async function createBudget(payload: CreateBudgetPayload) {
  const res = await api.post('/budgets', payload)
  return res.data.data as BudgetItemDto
}

export async function updateBudget(id: string, payload: UpdateBudgetPayload) {
  const res = await api.put(`/budgets/${id}`, payload)
  return res.data.data as BudgetItemDto
}

export async function deleteBudget(id: string) {
  await api.delete(`/budgets/${id}`)
}
