import api from './api'

export type AccountType = 'checking' | 'savings' | 'credit' | 'investment' | 'cash'

export interface AccountDto {
  _id: string
  name: string
  type: AccountType
  balance: number
  institution?: string
  last4?: string
  notes?: string
}

export interface AccountListDto { items: AccountDto[] }

export async function listAccounts() {
  const res = await api.get('/accounts')
  return res.data.data as AccountListDto
}

export async function createAccount(payload: Omit<AccountDto, '_id'>) {
  const res = await api.post('/accounts', payload)
  return res.data.data as AccountDto
}

export async function updateAccount(id: string, payload: Partial<Omit<AccountDto, '_id'>>) {
  const res = await api.put(`/accounts/${id}`, payload)
  return res.data.data as AccountDto
}

export async function deleteAccount(id: string) {
  await api.delete(`/accounts/${id}`)
}
