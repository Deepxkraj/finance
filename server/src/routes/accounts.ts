import { Router, Request, Response } from 'express'
import mongoose from 'mongoose'
import { authenticateToken } from '../middleware/auth'
import { body, param } from 'express-validator'
import { handleValidationErrors } from '../middleware/validation'
import Account from '../models/Account'

const router = Router()

const createValidation = [
  body('name').isString().trim().notEmpty(),
  body('type').isIn(['checking', 'savings', 'credit', 'investment', 'cash']),
  body('balance').isFloat().optional(),
  body('institution').optional().isString(),
  body('last4').optional().isString(),
  body('notes').optional().isString(),
]

const updateValidation = [
  param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id'),
  body('name').optional().isString().trim().notEmpty(),
  body('type').optional().isIn(['checking', 'savings', 'credit', 'investment', 'cash']),
  body('balance').optional().isFloat(),
  body('institution').optional().isString(),
  body('last4').optional().isString(),
  body('notes').optional().isString(),
]

// GET /api/accounts
router.get('/accounts', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const items = await Account.find({ userId }).sort({ name: 1 }).lean()
    res.json({ success: true, data: { items } })
  } catch (error) {
    console.error('List accounts error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// POST /api/accounts
router.post('/accounts', authenticateToken, createValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const doc = await Account.create({ userId: new mongoose.Types.ObjectId(userId), ...req.body })
    res.status(201).json({ success: true, data: doc })
  } catch (error) {
    console.error('Create account error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// PUT /api/accounts/:id
router.put('/accounts/:id', authenticateToken, updateValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { id } = req.params
    const doc = await Account.findOneAndUpdate({ _id: id, userId: new mongoose.Types.ObjectId(userId) }, req.body, { new: true })
    if (!doc) { res.status(404).json({ success: false, message: 'Account not found' }); return }
    res.json({ success: true, data: doc })
  } catch (error) {
    console.error('Update account error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

// DELETE /api/accounts/:id
router.delete('/accounts/:id', authenticateToken, [param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid id')], handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId as string
    const { id } = req.params
    const result = await Account.findOneAndDelete({ _id: id, userId: new mongoose.Types.ObjectId(userId) })
    if (!result) { res.status(404).json({ success: false, message: 'Account not found' }); return }
    res.json({ success: true })
  } catch (error) {
    console.error('Delete account error:', error)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
})

export default router
