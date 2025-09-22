import { Router, Request, Response } from 'express'
import mongoose from 'mongoose'
import { authenticateToken } from '../middleware/auth'
import { body, param, query } from 'express-validator'
import { handleValidationErrors } from '../middleware/validation'
import Budget from '../models/Budget'
import Transaction from '../models/Transaction'

const router = Router()

const createValidation = [
  body('month').matches(/^\d{4}-\d{2}$/).withMessage('Month must be YYYY-MM'),
  body('category').optional().isString().trim(),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be > 0'),
]

const updateValidation = [
  param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id'),
  body('amount').optional().isFloat({ gt: 0 }),
]

// Helper to aggregate spent per category or overall for a user + month
async function aggregateSpent(userId: string, month: string) {
  const [year, m] = month.split('-').map(Number)
  const startDate = new Date(Date.UTC(year, m - 1, 1, 0, 0, 0))
  const endDate = new Date(Date.UTC(year, m, 1, 0, 0, 0))

  const match = {
    userId: new mongoose.Types.ObjectId(userId),
    date: { $gte: startDate, $lt: endDate },
    type: 'expense' as const,
  }

  const results = await Transaction.aggregate([
    { $match: match },
    // normalize categories to lowercase to avoid mismatches like "Food" vs "food"
    { $group: { _id: { $toLower: '$category' }, spent: { $sum: '$amount' } } },
  ])

  const overall = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: null, spent: { $sum: '$amount' } } },
  ])

  const byCategory: Record<string, number> = {}
  for (const r of results) byCategory[r._id] = r.spent
  const overallSpent = overall[0]?.spent || 0

  return { byCategory, overallSpent }
}

// GET /api/budgets?month=YYYY-MM
router.get('/budgets', authenticateToken, [query('month').matches(/^\d{4}-\d{2}$/)], handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const month = req.query.month as string

    const [budgets, spent] = await Promise.all([
      Budget.find({ userId, month }).sort({ category: 1 }).lean(),
      aggregateSpent(userId, month),
    ])

    const items = budgets.map((b) => {
      const key = (b.category || '').toLowerCase()
      const used = b.category ? (spent.byCategory[key] || 0) : spent.overallSpent
      const rawPercent = b.amount > 0 ? (used / b.amount) * 100 : 0
      const percent = Math.round(Math.min(100, rawPercent))
      const overspend = rawPercent >= 90
      const overspent = rawPercent > 100
      return {
        _id: b._id,
        month: b.month,
        category: b.category || null,
        amount: b.amount,
        used,
        percent,
        overspend,
        overspent,
      }
    })

    res.json({ success: true, data: { items } })
  } catch (error) {
    console.error('List budgets error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// POST /api/budgets
router.post('/budgets', authenticateToken, createValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { month, category, amount } = req.body

    const budget = await Budget.create({
      userId: new mongoose.Types.ObjectId(userId),
      month,
      category: category || undefined,
      amount,
    })

    res.status(201).json({ success: true, data: budget })
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(400).json({ success: false, message: 'Budget for this month/category already exists' })
      return
    }
    console.error('Create budget error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// PUT /api/budgets/:id
router.put('/budgets/:id', authenticateToken, updateValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { id } = req.params

    const update: Partial<{ amount: number; category: string | null }> = {}
    if (typeof req.body.amount !== 'undefined') update.amount = req.body.amount
    if (typeof req.body.category !== 'undefined') update.category = req.body.category

    const doc = await Budget.findOneAndUpdate(
      { _id: id, userId: new mongoose.Types.ObjectId(userId) },
      update,
      { new: true }
    )

    if (!doc) {
      res.status(404).json({ success: false, message: 'Budget not found' })
      return
    }

    res.json({ success: true, data: doc })
  } catch (error) {
    console.error('Update budget error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// DELETE /api/budgets/:id
router.delete('/budgets/:id', authenticateToken, [param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id')], handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { id } = req.params

    const result = await Budget.findOneAndDelete({ _id: id, userId: new mongoose.Types.ObjectId(userId) })

    if (!result) {
      res.status(404).json({ success: false, message: 'Budget not found' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('Delete budget error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

export default router
