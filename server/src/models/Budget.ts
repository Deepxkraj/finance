import mongoose, { Document, Schema } from 'mongoose'

export interface IBudget extends Document {
  userId: mongoose.Types.ObjectId
  month: string // YYYY-MM
  category?: string // if undefined -> overall monthly budget
  amount: number
  createdAt: Date
  updatedAt: Date
}

const BudgetSchema = new Schema<IBudget>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  month: {
    type: String,
    required: true,
    match: [/^\d{4}-\d{2}$/ , 'Month must be YYYY-MM'],
    index: true,
  },
  category: {
    type: String,
    required: false,
    trim: true,
    index: true,
  },
  amount: {
    type: Number,
    required: true,
    min: [0, 'Amount must be positive'],
  },
}, {
  timestamps: true,
})

BudgetSchema.index({ userId: 1, month: 1, category: 1 }, { unique: true })

export default mongoose.model<IBudget>('Budget', BudgetSchema)
