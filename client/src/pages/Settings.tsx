import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { getMe, updateProfile, changePassword, UserProfileDto } from '../services/user'

interface ProfileValues {
  firstName: string
  lastName: string
}

interface PasswordValues {
  currentPassword: string
  newPassword: string
}

const Settings = () => {
  const [me, setMe] = useState<UserProfileDto | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const profileForm = useForm<ProfileValues>({ defaultValues: { firstName: '', lastName: '' } })
  const passwordForm = useForm<PasswordValues>({ defaultValues: { currentPassword: '', newPassword: '' } })

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getMe()
        setMe(data)
        profileForm.reset({ firstName: data.firstName, lastName: data.lastName })
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  const onSaveProfile = profileForm.handleSubmit(async (v) => {
    setSuccess('')
    try {
      const updated = await updateProfile(v)
      setMe(updated)
      setSuccess('Profile updated successfully')
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Update failed')
    }
  })

  const onChangePassword = passwordForm.handleSubmit(async (v) => {
    setSuccess('')
    try {
      await changePassword(v.currentPassword, v.newPassword)
      setSuccess('Password changed successfully')
      passwordForm.reset({ currentPassword: '', newPassword: '' })
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Password change failed')
    }
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600">{error}</div>}
      {success && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-emerald-700">{success}</div>}

      {/* Profile Card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="bg-white rounded-2xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile</h3>
        <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={onSaveProfile}>
          <div>
            <label className="block text-sm text-gray-600 mb-1">First Name</label>
            <input {...profileForm.register('firstName', { required: true })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Last Name</label>
            <input {...profileForm.register('lastName', { required: true })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm text-gray-600 mb-1">Email</label>
            <input disabled value={me?.email || ''} className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-600" />
          </div>
          <div className="sm:col-span-2 flex items-center justify-end">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="px-4 py-2 bg-primary text-white rounded-md">Save</motion.button>
          </div>
        </form>
      </motion.div>

      {/* Password Card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="bg-white rounded-2xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
        <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={onChangePassword}>
          <div className="sm:col-span-2">
            <label className="block text-sm text-gray-600 mb-1">Current Password</label>
            <input type="password" {...passwordForm.register('currentPassword', { required: true })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm text-gray-600 mb-1">New Password</label>
            <input type="password" {...passwordForm.register('newPassword', { required: true, minLength: 6 })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div className="sm:col-span-2 flex items-center justify-end">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Update Password</motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default Settings
