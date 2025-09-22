import { Router, Request, Response } from 'express'
import { authenticateToken } from '../middleware/auth'
import { body } from 'express-validator'
import { handleValidationErrors } from '../middleware/validation'
import User from '../models/User'
import bcrypt from 'bcrypt'

const router = Router()

// GET /api/me
router.get('/me', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).userId as string
  const user = await User.findById(userId).select('_id firstName lastName email createdAt updatedAt').lean()
  res.json({ success: true, data: user })
})

// PUT /api/me (update profile)
router.put('/me', authenticateToken, [
  body('firstName').optional().isString().trim().notEmpty(),
  body('lastName').optional().isString().trim().notEmpty(),
], handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).userId as string
  const { firstName, lastName } = req.body
  const user = await User.findByIdAndUpdate(userId, { firstName, lastName }, { new: true }).select('_id firstName lastName email createdAt updatedAt')
  res.json({ success: true, data: user })
})

// PUT /api/me/password (change password)
router.put('/me/password', authenticateToken, [
  body('currentPassword').isString().notEmpty(),
  body('newPassword').isLength({ min: 6 })
], handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).userId as string
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(userId)
  if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return }
  const ok = await user.comparePassword(currentPassword)
  if (!ok) { res.status(400).json({ success: false, message: 'Current password is incorrect' }); return }
  user.password = newPassword
  await user.save()
  res.json({ success: true })
})

export default router
