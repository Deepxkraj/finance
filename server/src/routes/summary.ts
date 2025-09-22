import { Router, Request, Response } from 'express'
import { authenticateToken } from '../middleware/auth'
import Transaction from '../models/Transaction'
import mongoose from 'mongoose'

const router = Router()

// GET /api/summary?month=YYYY-MM
router.get('/summary', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const monthParam = (req.query.month as string) || ''

    // Validate month format YYYY-MM
    const monthRegex = /^\d{4}-\d{2}$/
    if (!monthRegex.test(monthParam)) {
      res.status(400).json({ success: false, message: 'Invalid month format. Use YYYY-MM' })
      return
    }

    const [year, month] = monthParam.split('-').map(Number)
    const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0))
    const endDate = new Date(Date.UTC(year, month, 1, 0, 0, 0))

    const userId = (req as any).userId as string
    const userObjectId = new mongoose.Types.ObjectId(userId)

    // Aggregate monthly totals
    const totals = await Transaction.aggregate([
      { $match: { userId: userObjectId, date: { $gte: startDate, $lt: endDate } } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ])

    const totalIncome = totals.find(t => t._id === 'income')?.total || 0
    const totalExpense = totals.find(t => t._id === 'expense')?.total || 0

    // Compute balance as income - expense, savings percent as ((income - expense)/income)
    const totalBalance = totalIncome - totalExpense
    const savingsPercent = totalIncome > 0 ? Math.round(((totalBalance) / totalIncome) * 1000) / 10 : 0

    // Recent 5 transactions (latest first) for that month
    const recentTransactions = await Transaction.find({
      userId,
      date: { $gte: startDate, $lt: endDate },
    })
      .sort({ date: -1 })
      .limit(5)
      .select('description amount type category date')
      .lean()

    // Category breakdown for selected month (expenses only)
    const categoryBreakdown = await Transaction.aggregate([
      { $match: { userId: userObjectId, date: { $gte: startDate, $lt: endDate }, type: 'expense' } },
      { $group: { _id: '$category', value: { $sum: '$amount' } } },
      { $project: { _id: 0, name: '$_id', value: 1 } },
      { $sort: { value: -1 } }
    ])

    // 12-month income/expense trends ending at selected month
    const trendStart = new Date(Date.UTC(year, month - 12, 1, 0, 0, 0))
    const trendsRaw = await Transaction.aggregate([
      { $match: { userId: userObjectId, date: { $gte: trendStart, $lt: endDate } } },
      {
        $group: {
          _id: { y: { $year: '$date' }, m: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' }
        }
      }
    ])

    // Normalize trends to ensure all months are present
    const trendsMap: Record<string, { name: string; income: number; expenses: number }> = {}
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(year, month - 1 - i, 1))
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
      trendsMap[key] = { name: key, income: 0, expenses: 0 }
    }
    for (const r of trendsRaw) {
      const key = `${r._id.y}-${String(r._id.m).padStart(2, '0')}`
      if (!trendsMap[key]) continue
      if (r._id.type === 'income') trendsMap[key].income = r.total
      if (r._id.type === 'expense') trendsMap[key].expenses = r.total
    }
    const trends = Object.values(trendsMap)

    res.json({
      success: true,
      data: {
        totalBalance,
        totalIncome,
        totalExpense,
        savingsPercent,
        recentTransactions,
        trends,
        categoryBreakdown,
      },
    })
  } catch (error) {
    console.error('Summary error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

export default router
