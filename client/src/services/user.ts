import api from './api'

export interface UserProfileDto {
  _id: string
  firstName: string
  lastName: string
  email: string
  createdAt: string
  updatedAt: string
}

export async function getMe() {
  const res = await api.get('/me')
  return res.data.data as UserProfileDto
}

export async function updateProfile(payload: Partial<Pick<UserProfileDto, 'firstName' | 'lastName'>>) {
  const res = await api.put('/me', payload)
  return res.data.data as UserProfileDto
}

export async function changePassword(currentPassword: string, newPassword: string) {
  await api.put('/me/password', { currentPassword, newPassword })
}
