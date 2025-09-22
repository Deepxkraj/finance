import { useEffect, useMemo, useState } from 'react'
import { listBudgets, createBudget, updateBudget, deleteBudget, BudgetItemDto } from '../services/budgets'

type NewBudget = { month: string; category: string; amount: number }

const Budgets = () => {
  const [month, setMonth] = useState<string>(() => {
    const d = new Date()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    return `${d.getFullYear()}-${m}`
  })
  const [items, setItems] = useState<BudgetItemDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // form state
  const [form, setForm] = useState<NewBudget>({ month: '', category: '', amount: 0 })
  const [editingId, setEditingId] = useState<string | null>(null)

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

  const resetForm = () => setForm({ month, category: '', amount: 0 })

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await listBudgets(month)
      setItems(res.items)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load budgets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    resetForm()
    load()
  }, [month])

  const onSubmit = async () => {
    try {
      if (!form.month || form.amount <= 0) {
        setError('Please provide a valid month and amount > 0')
        return
      }
      if (editingId) {
        await updateBudget(editingId, { amount: form.amount, category: form.category || null })
      } else {
        await createBudget({ month: form.month, amount: form.amount, category: form.category || null })
      }
      setEditingId(null)
      resetForm()
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Save failed')
    }
  }

  const onEdit = (b: BudgetItemDto) => {
    setEditingId(b._id)
    setForm({ month: b.month, category: b.category || '', amount: b.amount })
  }

  const onDelete = async (id: string) => {
    try {
      await deleteBudget(id)
      await load()
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="-m-6 p-6 min-h-screen bg-[#F5F9FF] text-[#1F2937] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <label className="block text-sm text-[#3F4C6B] mb-1">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 bg-white border border-[#E5E7EB] rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => { setEditingId(null); resetForm() }}
          className="px-4 py-2 rounded-md bg-primary text-white hover:bg-[#1E40AF] transition-transform hover:scale-[1.02]"
        >
          New Budget
        </button>
      </div>

      {error && <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Card */}
        <div className="rounded-2xl border p-6 lg:col-span-1" style={{ background: '#FFFFFF', borderColor: '#E5E7EB' }}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: '#1F2937' }}>{editingId ? 'Edit Budget' : 'Add Budget'}</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-1" style={{ color: '#3F4C6B' }}>Month</label>
              <input type="month" className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-md focus:outline-none focus:ring-2 focus:ring-primary" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm mb-1" style={{ color: '#3F4C6B' }}>Category</label>
              <input className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-md focus:outline-none focus:ring-2 focus:ring-primary" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Food" />
            </div>
            <div>
              <label className="block text-sm mb-1" style={{ color: '#3F4C6B' }}>Amount</label>
              <input type="number" step="0.01" className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-md focus:outline-none focus:ring-2 focus:ring-primary" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            </div>
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => { setEditingId(null); resetForm() }} className="px-4 py-2 rounded-md border border-[#E5E7EB] hover:bg-[#F5F9FF]">Reset</button>
              <button onClick={onSubmit} className="px-4 py-2 rounded-md bg-primary text-white hover:bg-[#1E40AF]">{editingId ? 'Update' : 'Save'}</button>
            </div>
          </div>
        </div>

        {/* Overview Card */}
        <div className="rounded-2xl border p-6 lg:col-span-2" style={{ background: '#FFFFFF', borderColor: '#E5E7EB' }}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: '#1F2937' }}>Overview</h3>
          {loading ? (
            <p className="text-[#3F4C6B]">Loading...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-[#3F4C6B]">
                    <th className="text-left py-2 pr-4">Category</th>
                    <th className="text-right py-2 pr-4">Allocated</th>
                    <th className="text-right py-2 pr-4">Spent</th>
                    <th className="text-right py-2 pr-4">Remaining</th>
                    <th className="text-right py-2 pr-4">Used %</th>
                    <th className="text-left py-2 pr-4">Status</th>
                    <th className="text-left py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ divideColor: '#E5E7EB' }}>
                  {items.map((b) => {
                    const remaining = Math.max(0, b.amount - b.used)
                    const usedPercent = b.amount > 0 ? Math.round((b.used / b.amount) * 100) : 0
                    const statusText = usedPercent > 100 ? 'Over 100%' : usedPercent >= 90 ? 'Over 90%' : 'OK'
                    const statusColor = usedPercent > 100 ? 'text-red-600' : usedPercent >= 90 ? 'text-orange-500' : 'text-emerald-600'
                    return (
                      <tr key={b._id} className="hover:bg-[#F5F9FF]">
                        <td className="py-2 pr-4">{b.category || 'Overall'}</td>
                        <td className="py-2 pr-4 text-right">{b.amount.toFixed(2)}</td>
                        <td className="py-2 pr-4 text-right">{b.used.toFixed(2)}</td>
                        <td className="py-2 pr-4 text-right">{remaining.toFixed(2)}</td>
                        <td className="py-2 pr-4 text-right">{usedPercent}%</td>
                        <td className={`py-2 pr-4 ${statusColor}`}>{statusText}</td>
                        <td className="py-2 space-x-2">
                          <button onClick={() => onEdit(b)} className="px-3 py-1 rounded-md border border-[#E5E7EB] hover:bg-[#F5F9FF]">Edit</button>
                          <button onClick={() => onDelete(b._id)} className="px-3 py-1 rounded-md border border-red-300 text-red-600 hover:bg-red-50">Delete</button>
                        </td>
                      </tr>
                    )
                  })}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-[#3F4C6B]">No budgets configured for this month.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Budgets
