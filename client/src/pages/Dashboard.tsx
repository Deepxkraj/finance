import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { fetchSummary, SummaryResponseDto } from '../services/summary'

const Dashboard = () => {
  const { user } = useAuth()
  const [month, setMonth] = useState<string>(() => {
    const d = new Date()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    return `${d.getFullYear()}-${m}`
  })
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [summary, setSummary] = useState<SummaryResponseDto | null>(null)

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await fetchSummary(month)
        setSummary(data)
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load summary')
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [month])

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

  return (
    <div className="relative space-y-6">
      {/* Animated background gradient blobs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(closest-side, rgba(29,78,216,0.25), transparent)' }}
          animate={{ x: [0, 20, -15, 0], y: [0, 10, -10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(closest-side, rgba(59,130,246,0.2), transparent)' }}
          animate={{ x: [0, -15, 10, 0], y: [0, -10, 10, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Here's your financial overview.</p>
        </div>
        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </motion.div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-danger">{error}</div>
      )}

      {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-md h-28 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Balance */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.4 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-md p-6 border border-transparent dark:border-gray-800 hover:shadow-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Balance</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">${(summary?.totalBalance ?? 0).toLocaleString()}</p>
            </motion.div>

            {/* Income */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-md p-6 border border-transparent dark:border-gray-800 hover:shadow-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-400">Income</p>
              <p className="text-2xl font-bold text-green-500">${(summary?.totalIncome ?? 0).toLocaleString()}</p>
            </motion.div>

            {/* Expenses */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-md p-6 border border-transparent dark:border-gray-800 hover:shadow-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-400">Expenses</p>
              <p className="text-2xl font-bold text-red-500">${(summary?.totalExpense ?? 0).toLocaleString()}</p>
            </motion.div>

            {/* Savings % */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-md p-6 border border-transparent dark:border-gray-800 hover:shadow-lg"
            >
              <p className="text-sm text-gray-500 dark:text-gray-400">Savings Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{(summary?.savingsPercent ?? 0).toFixed(1)}%</p>
            </motion.div>
          </div>

          {/* Recent Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-md border border-transparent dark:border-gray-800 hover:shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Transactions</h3>
            </div>
            <div className="p-6">
              <div className="space-y-2">
                {(summary?.recentTransactions ?? []).map((t, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: idx * 0.05 }} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800/60 rounded-md px-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                          {t.category.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{t.description}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t.category} • {new Date(t.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className={`font-semibold ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                    </div>
                  </motion.div>
                ))}
                {summary && summary.recentTransactions.length === 0 && (
                  <p className="text-gray-500 dark:text-gray-400 text-sm">No transactions for this month.</p>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  )
}

export default Dashboard
