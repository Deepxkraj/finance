import { Router, Request, Response } from 'express'
import mongoose from 'mongoose'
import { authenticateToken } from '../middleware/auth'
import Transaction, { ITransaction } from '../models/Transaction'
import { body, param, query } from 'express-validator'
import { handleValidationErrors } from '../middleware/validation'

const router = Router()

// Validation rules
const createValidation = [
  body('description').isString().trim().notEmpty().withMessage('Payee/description is required'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').isString().trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().toDate().withMessage('Date must be ISO8601'),
  body('notes').optional().isString(),
]

const updateValidation = [
  param('id').custom((value) => mongoose.isValidObjectId(value)).withMessage('Invalid id'),
  body('description').optional().isString().trim().notEmpty(),
  body('amount').optional().isFloat({ gt: 0 }),
  body('type').optional().isIn(['income', 'expense']),
  body('category').optional().isString().trim().notEmpty(),
  body('date').optional().isISO8601().toDate(),
  body('notes').optional().isString(),
]

// GET /api/transactions?month=YYYY-MM&category=Food&type=expense&page=1&limit=20
router.get('/transactions', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { month, category, type } = req.query as Record<string, string>
    const page = Math.max(parseInt((req.query.page as string) || '1', 10), 1)
    const limit = Math.min(Math.max(parseInt((req.query.limit as string) || '20', 10), 1), 100)

    const filter: any = { userId: new mongoose.Types.ObjectId(userId) }

    if (month) {
      const monthRegex = /^\d{4}-\d{2}$/
      if (!monthRegex.test(month)) {
        res.status(400).json({ success: false, message: 'Invalid month format. Use YYYY-MM' })
        return
      }
      const [year, m] = month.split('-').map(Number)
      const startDate = new Date(Date.UTC(year, m - 1, 1, 0, 0, 0))
      const endDate = new Date(Date.UTC(year, m, 1, 0, 0, 0))
      filter.date = { $gte: startDate, $lt: endDate }
    }

    if (category) filter.category = category
    if (type) filter.type = type

    const [items, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ date: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Transaction.countDocuments(filter),
    ])

    res.json({ success: true, data: { items, page, limit, total } })
  } catch (error) {
    console.error('List transactions error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// POST /api/transactions
router.post('/transactions', authenticateToken, createValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { description, amount, type, category, date, notes } = req.body

    const tx = await Transaction.create({
      userId: new mongoose.Types.ObjectId(userId),
      description,
      amount,
      type,
      category,
      date,
      notes,
    } as any)

    res.status(201).json({ success: true, data: tx })
  } catch (error) {
    console.error('Create transaction error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// PUT /api/transactions/:id
router.put('/transactions/:id', authenticateToken, updateValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { id } = req.params

    const update: Partial<ITransaction> = { ...req.body }
    // Prevent changing ownership
    delete (update as any).userId

    const tx = await Transaction.findOneAndUpdate(
      { _id: id, userId: new mongoose.Types.ObjectId(userId) },
      update,
      { new: true }
    )

    if (!tx) {
      res.status(404).json({ success: false, message: 'Transaction not found' })
      return
    }

    res.json({ success: true, data: tx })
  } catch (error) {
    console.error('Update transaction error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// DELETE /api/transactions/:id
router.delete('/transactions/:id', authenticateToken, [param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id')], handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { id } = req.params

    const result = await Transaction.findOneAndDelete({ _id: id, userId: new mongoose.Types.ObjectId(userId) })

    if (!result) {
      res.status(404).json({ success: false, message: 'Transaction not found' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('Delete transaction error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

export default router
