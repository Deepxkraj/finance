import { Router, Request, Response } from 'express'
import { body, validationResult } from 'express-validator'
import jwt from 'jsonwebtoken'
import User from '../models/User'
import { ApiResponse } from '../types'
import { handleValidationErrors } from '../middleware/validation'

const router = Router()

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = '15m'
const REFRESH_TOKEN_EXPIRES_IN = '7d'

// Generate tokens
const generateTokens = (userId: string) => {
  const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  const refreshToken = jwt.sign({ userId, type: 'refresh' }, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN })
  return { accessToken, refreshToken }
}

// Signup validation rules
const signupValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
]

// Login validation rules
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
]

// POST /auth/signup
router.post('/signup', signupValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, password } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      const response: ApiResponse = {
        success: false,
        message: 'User with this email already exists'
      }
      res.status(400).json(response)
      return
    }

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email,
      password
    })

    await user.save()

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id.toString())

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })

    const response: ApiResponse = {
      success: true,
      message: 'User created successfully',
      data: {
        user: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        },
        accessToken
      }
    }

    res.status(201).json(response)
  } catch (error) {
    console.error('Signup error:', error)
    const response: ApiResponse = {
      success: false,
      message: 'Internal server error'
    }
    res.status(500).json(response)
  }
})

// POST /auth/login
router.post('/login', loginValidation, handleValidationErrors, async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      const response: ApiResponse = {
        success: false,
        message: 'Invalid email or password'
      }
      res.status(401).json(response)
      return
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      const response: ApiResponse = {
        success: false,
        message: 'Invalid email or password'
      }
      res.status(401).json(response)
      return
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id.toString())

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })

    const response: ApiResponse = {
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        },
        accessToken
      }
    }

    res.json(response)
  } catch (error) {
    console.error('Login error:', error)
    const response: ApiResponse = {
      success: false,
      message: 'Internal server error'
    }
    res.status(500).json(response)
  }
})

// POST /auth/refresh
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.cookies

    if (!refreshToken) {
      const response: ApiResponse = {
        success: false,
        message: 'Refresh token not provided'
      }
      res.status(401).json(response)
      return
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as any
    if (decoded.type !== 'refresh') {
      const response: ApiResponse = {
        success: false,
        message: 'Invalid refresh token'
      }
      res.status(401).json(response)
      return
    }

    // Find user
    const user = await User.findById(decoded.userId)
    if (!user) {
      const response: ApiResponse = {
        success: false,
        message: 'User not found'
      }
      res.status(401).json(response)
      return
    }

    // Generate new access token
    const accessToken = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })

    const response: ApiResponse = {
      success: true,
      message: 'Token refreshed successfully',
      data: {
        user: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        },
        accessToken
      }
    }

    res.json(response)
  } catch (error) {
    console.error('Refresh token error:', error)
    const response: ApiResponse = {
      success: false,
      message: 'Invalid refresh token'
    }
    res.status(401).json(response)
  }
})

// POST /auth/logout
router.post('/logout', (req: Request, res: Response): void => {
  // Clear refresh token cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  })

  const response: ApiResponse = {
    success: true,
    message: 'Logout successful'
  }

  res.json(response)
})

export default router
