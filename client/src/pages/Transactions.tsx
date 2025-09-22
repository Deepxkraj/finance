import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { listTransactions, createTransaction, updateTransaction, deleteTransaction, TransactionDto, TransactionType } from '../services/transactions'

interface FormValues {
  type: TransactionType
  amount: number
  date: string
  category: string
  description: string
  notes?: string
}

const pillColors: Record<string, string> = {
  Food: 'bg-emerald-50 text-emerald-700',
  Transport: 'bg-sky-50 text-sky-700',
  Entertainment: 'bg-purple-50 text-purple-700',
  Bills: 'bg-amber-50 text-amber-700',
  Other: 'bg-gray-100 text-gray-700',
}

const Transactions = () => {
  const [filters, setFilters] = useState({ month: (() => { const d = new Date(); const m = String(d.getMonth()+1).padStart(2,'0'); return `${d.getFullYear()}-${m}` })(), type: undefined as TransactionType | undefined, category: '' })
  const [page, setPage] = useState(1)
  const [limit] = useState(20)
  const [data, setData] = useState<{ items: TransactionDto[]; total: number }>({ items: [], total: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<TransactionDto | null>(null)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      type: 'expense',
      amount: 0,
      date: new Date().toISOString().slice(0,10),
      category: 'Other',
      description: '',
      notes: '',
    }
  })

  const monthOptions = useMemo(() => {
    const options: string[] = []
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))
      const y = d.getUTCFullYear()
      const m = String(d.getUTCMonth() + 1).padStart(2, '0')
      options.push(`${y}-${m}`)
    }
    return options
  }, [])

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await listTransactions({ ...filters, page, limit })
      setData({ items: res.items, total: res.total })
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filters, page])

  const onSubmit = async (values: FormValues) => {
    try {
      if (editing) {
        const updated = await updateTransaction(editing._id, values)
        setEditing(null)
        setDrawerOpen(false)
      } else {
        await createTransaction(values as any)
        setDrawerOpen(false)
      }
      reset()
      await load()
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Save failed')
    }
  }

  const onEditInline = (tx: TransactionDto) => {
    setEditing(tx)
    setValue('type', tx.type)
    setValue('amount', tx.amount)
    setValue('date', tx.date.slice(0,10))
    setValue('category', tx.category)
    setValue('description', tx.description)
    setValue('notes', tx.notes || '')
    setDrawerOpen(true)
  }

  const onDelete = async (tx: TransactionDto) => {
    if (!confirm('Delete this transaction?')) return
    try {
      await deleteTransaction(tx._id)
      await load()
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Delete failed')
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / limit))

  const renderCategoryPill = (cat: string) => {
    const cls = pillColors[cat] || pillColors['Other']
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${cls}`}>{cat}</span>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Month</label>
            <select
              value={filters.month}
              onChange={(e) => { setPage(1); setFilters({ ...filters, month: e.target.value }) }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              {monthOptions.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Type</label>
            <select
              value={filters.type || ''}
              onChange={(e) => { setPage(1); setFilters({ ...filters, type: (e.target.value || undefined) as any }) }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Category</label>
            <input
              value={filters.category}
              onChange={(e) => { setPage(1); setFilters({ ...filters, category: e.target.value }) }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Category"
            />
          </div>
        </div>

        <button
          onClick={() => { setEditing(null); reset(); setDrawerOpen(true) }}
          className="self-start md:self-auto bg-primary text-white px-4 py-2 rounded-md shadow-sm hover:bg-primary/90 transition-transform hover:scale-[1.02]"
        >
          Add Transaction
        </button>
      </div>

      {/* Table (desktop) */}
      <div className="hidden md:block bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payee</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.items.map((tx) => (
              <tr key={tx._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(tx.date).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{tx.description}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{renderCategoryPill(tx.category)}</td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-semibold ${tx.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <button onClick={() => onEditInline(tx)} className="text-primary hover:underline mr-3">Edit</button>
                  <button onClick={() => onDelete(tx)} className="text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">No transactions found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Card list (mobile) */}
      <div className="md:hidden space-y-3">
        {data.items.map((tx) => (
          <div key={tx._id} className="bg-white rounded-2xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{tx.description}</p>
                <p className="text-sm text-gray-500">{renderCategoryPill(tx.category)} • {new Date(tx.date).toLocaleDateString()}</p>
              </div>
              <div className={`font-semibold ${tx.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
              </div>
            </div>
            <div className="mt-3 flex items-center justify-end space-x-4">
              <button onClick={() => onEditInline(tx)} className="text-primary">Edit</button>
              <button onClick={() => onDelete(tx)} className="text-red-500">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Page {page} of {totalPages}
        </p>
        <div className="space-x-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded-md disabled:opacity-50">Prev</button>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border rounded-md disabled:opacity-50">Next</button>
        </div>
      </div>

      {/* Drawer / Modal */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setDrawerOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[480px] bg-white shadow-xl z-50 overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{editing ? 'Edit Transaction' : 'Add Transaction'}</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-gray-500 hover:text-gray-700">Close</button>
            </div>

            <form className="p-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
              <div className="flex items-center space-x-3">
                <label className={`px-3 py-1 rounded-md border cursor-pointer ${((register('type').value as any) === 'income') ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50'}`}>
                  <input type="radio" value="income" {...register('type', { required: true })} className="hidden" />
                  Income
                </label>
                <label className={`px-3 py-1 rounded-md border cursor-pointer ${((register('type').value as any) === 'expense') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50'}`}>
                  <input type="radio" value="expense" {...register('type', { required: true })} className="hidden" />
                  Expense
                </label>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Amount</label>
                <input type="number" step="0.01" {...register('amount', { required: 'Amount is required', min: 0.01 })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
                {errors.amount && <p className="text-sm text-red-500 mt-1">{errors.amount.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Date</label>
                <input type="date" {...register('date', { required: 'Date is required' })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
                {errors.date && <p className="text-sm text-red-500 mt-1">{errors.date.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Category</label>
                <input type="text" {...register('category', { required: 'Category is required' })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
                {errors.category && <p className="text-sm text-red-500 mt-1">{errors.category.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Payee</label>
                <input type="text" {...register('description', { required: 'Payee is required' })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
                {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Notes</label>
                <textarea {...register('notes')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" rows={3} />
              </div>

              <div className="flex items-center justify-end space-x-3">
                <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 border rounded-md">Cancel</button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="px-4 py-2 bg-primary text-white rounded-md">Save</motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Transactions
