import mongoose, { Document, Schema } from 'mongoose'

export interface IAccount extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  type: 'checking' | 'savings' | 'credit' | 'investment' | 'cash'
  balance: number
  institution?: string
  last4?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const AccountSchema = new Schema<IAccount>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['checking', 'savings', 'credit', 'investment', 'cash'], required: true },
  balance: { type: Number, required: true, default: 0 },
  institution: { type: String, trim: true },
  last4: { type: String, trim: true },
  notes: { type: String, trim: true },
}, { timestamps: true })

AccountSchema.index({ userId: 1, name: 1 }, { unique: false })

export default mongoose.model<IAccount>('Account', AccountSchema)
