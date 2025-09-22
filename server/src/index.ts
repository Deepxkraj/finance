import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import healthRoutes from './routes/health'
import authRoutes from './routes/auth'
import summaryRoutes from './routes/summary'
import transactionsRoutes from './routes/transactions'
import budgetsRoutes from './routes/budgets'
import accountsRoutes from './routes/accounts'
import userRoutes from './routes/user'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Routes
app.use('/api', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api', summaryRoutes)
app.use('/api', transactionsRoutes)
app.use('/api', budgetsRoutes)
app.use('/api', accountsRoutes)
app.use('/api', userRoutes)

// MongoDB connection
const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance-app'
    await mongoose.connect(mongoURI)
    console.log('✅ MongoDB connected successfully')
  } catch (error) {
    console.error('❌ MongoDB connection error:', error)
    process.exit(1)
  }
}

// Start server
const startServer = async (): Promise<void> => {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

startServer()

export default app
