import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { AnimatePresence, motion } from 'framer-motion'
import { listAccounts, createAccount, updateAccount, deleteAccount, AccountDto, AccountType } from '../services/accounts'

interface FormValues {
  name: string
  type: AccountType
  balance: number
  institution?: string
  last4?: string
  notes?: string
}

const Accounts = () => {
  const [items, setItems] = useState<AccountDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<AccountDto | null>(null)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    defaultValues: { name: '', type: 'checking', balance: 0, institution: '', last4: '', notes: '' }
  })

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await listAccounts()
      setItems(res.items)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load accounts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const onSubmit = async (values: FormValues) => {
    try {
      if (editing) {
        await updateAccount(editing._id, values)
      } else {
        await createAccount(values as any)
      }
      setOpen(false)
      setEditing(null)
      reset()
      await load()
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Save failed')
    }
  }

  const onEdit = (a: AccountDto) => {
    setEditing(a)
    setValue('name', a.name)
    setValue('type', a.type)
    setValue('balance', a.balance)
    setValue('institution', a.institution || '')
    setValue('last4', a.last4 || '')
    setValue('notes', a.notes || '')
    setOpen(true)
  }

  const onDelete = async (a: AccountDto) => {
    if (!confirm('Delete this account?')) return
    try {
      await deleteAccount(a._id)
      await load()
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Accounts</h1>
        <button onClick={() => { setEditing(null); reset(); setOpen(true) }} className="bg-primary text-white px-4 py-2 rounded-md shadow-sm hover:bg-primary/90 transition-transform hover:scale-[1.02]">Add Account</button>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-500">{error}</div>}

      {/* Table (desktop) */}
      <div className="hidden md:block bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Institution</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last 4</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((a) => (
              <tr key={a._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{a.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 capitalize">{a.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{a.institution || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{a.last4 || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">${a.balance.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <button onClick={() => onEdit(a)} className="text-primary hover:underline mr-3">Edit</button>
                  <button onClick={() => onDelete(a)} className="text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-gray-500">No accounts yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Card list (mobile) */}
      <div className="md:hidden space-y-3">
        {items.map((a) => (
          <div key={a._id} className="bg-white rounded-2xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{a.name}</p>
                <p className="text-sm text-gray-500 capitalize">{a.type} • {a.institution || '—'} • {a.last4 || '—'}</p>
              </div>
              <div className="font-semibold text-gray-900">${a.balance.toLocaleString()}</div>
            </div>
            <div className="mt-3 flex items-center justify-end space-x-4">
              <button onClick={() => onEdit(a)} className="text-primary">Edit</button>
              <button onClick={() => onDelete(a)} className="text-red-500">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 z-40" onClick={() => setOpen(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">{editing ? 'Edit Account' : 'Add Account'}</h3>
                <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Name</label>
                    <input {...register('name', { required: 'Name is required' })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                    {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Type</label>
                    <select {...register('type', { required: true })} className="w-full px-3 py-2 border border-gray-300 rounded-md capitalize">
                      <option value="checking">checking</option>
                      <option value="savings">savings</option>
                      <option value="credit">credit</option>
                      <option value="investment">investment</option>
                      <option value="cash">cash</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Balance</label>
                    <input type="number" step="0.01" {...register('balance', { required: true })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Institution</label>
                    <input {...register('institution')} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Last 4</label>
                    <input {...register('last4')} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Notes</label>
                    <textarea rows={3} {...register('notes')} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div className="flex items-center justify-end space-x-3 pt-2">
                    <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-md">Cancel</button>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="px-4 py-2 bg-primary text-white rounded-md">Save</motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Accounts
