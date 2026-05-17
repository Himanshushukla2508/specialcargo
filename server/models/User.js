import mongoose from 'mongoose'
import bcrypt   from 'bcryptjs'

const UserSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },

    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },

    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [6,    'Password must be at least 6 characters'],
      select:    false,   // never returned in queries by default
    },

    role: {
      type:    String,
      enum:    ['passenger', 'staff', 'admin'],
      default: 'passenger',
    },

    isActive: {
      type:    Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
    },
  },
  { timestamps: true }   // adds createdAt + updatedAt
)

// ── Hash password before save ─────────────────────────────────────────────────
UserSchema.pre('save', async function (next) {
  // Only hash if password field was actually modified
  if (!this.isModified('password')) return next()
  const salt   = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// ── Instance method: compare plain password against hash ──────────────────────
UserSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password)
}

// ── Static: safe user object to send to client (strips password) ──────────────
UserSchema.methods.toPublic = function () {
  return {
    _id:       this._id,
    name:      this.name,
    email:     this.email,
    role:      this.role,
    createdAt: this.createdAt,
  }
}

export default mongoose.model('User', UserSchema)