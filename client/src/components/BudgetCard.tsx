import { motion } from 'framer-motion'

interface BudgetCardProps {
  title: string
  used: number
  amount: number
  overspend?: boolean
  overspent?: boolean
  onDelete?: () => void
}

const BudgetCard = ({ title, used, amount, overspend, overspent, onDelete }: BudgetCardProps) => {
  const percent = amount > 0 ? Math.min(100, Math.round((used / amount) * 100)) : 0
  const raw = amount > 0 ? (used / amount) * 100 : 0
  const isOver100 = raw > 100 || overspent
  const isOver90 = raw >= 90 || overspend
  const isOver70 = raw >= 70

  const barColor = isOver100
    ? 'bg-red-500'
    : isOver90
    ? 'bg-orange-500'
    : isOver70
    ? 'bg-yellow-500'
    : 'bg-gradient-to-r from-primary to-accent'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`bg-white rounded-2xl shadow-md p-6 ${isDanger ? '' : ''}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-lg font-semibold text-gray-900">{title}</h4>
          <p className="text-sm text-gray-600">₹{used.toLocaleString()} of ₹{amount.toLocaleString()}</p>
        </div>
        <div className={`text-sm font-medium ${isOver100 ? 'text-red-500' : isOver90 ? 'text-orange-500' : isOver70 ? 'text-yellow-500' : 'text-gray-500'}`}>{percent}%</div>
        {onDelete && (
          <button
            onClick={onDelete}
            className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 text-gray-400 hover:text-red-500"
            aria-label="Delete budget"
            title="Delete"
          >
            🗑️
          </button>
        )}
      </div>

      <motion.div
        animate={isOver100 ? { x: [0, -2, 2, -2, 2, 0] } : {}}
        transition={{ duration: 0.35 }}
      >
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${barColor} ${isOver90 && !isOver100 ? 'animate-pulse' : ''}`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

export default BudgetCard
