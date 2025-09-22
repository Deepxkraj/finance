import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { ApiResponse } from '../types'

interface AuthRequest extends Request {
  userId?: string
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    const response: ApiResponse = {
      success: false,
      message: 'Access token required'
    }
    res.status(401).json(response)
    return
  }

  const jwtSecret = process.env.JWT_SECRET || 'your-secret-key'
  
  jwt.verify(token, jwtSecret, (err: any, decoded: any) => {
    if (err) {
      const response: ApiResponse = {
        success: false,
        message: 'Invalid or expired token'
      }
      res.status(403).json(response)
      return
    }

    req.userId = decoded.userId
    next()
  })
}
