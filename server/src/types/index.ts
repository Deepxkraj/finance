// Common types used across the application

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

export interface User {
  _id: string
  firstName: string
  lastName: string
  email: string
  password: string
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  _id: string
  userId: string
  description: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: Date
  createdAt: Date
  updatedAt: Date
}

export interface Account {
  _id: string
  userId: string
  name: string
  type: 'checking' | 'savings' | 'credit' | 'investment'
  balance: number
  createdAt: Date
  updatedAt: Date
}
