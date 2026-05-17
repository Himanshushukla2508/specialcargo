import express       from 'express'
import cors          from 'cors'
import dotenv        from 'dotenv'
import connectDB     from './config/db.js'
import authRoutes    from './routes/authRoutes.js'
import flightRoutes  from './Routes/flightroutes.js'
import bookingRoutes from './Routes/bookingRoutes.js'
import adminRoutes   from './routes/adminRoutes.js'

dotenv.config()
connectDB()

const app = express()

app.use(cors({
  origin:      process.env.NODE_ENV === 'production'
                 ? process.env.CLIENT_URL
                 : 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json({ limit: '10kb' }))

app.use('/api/auth',     authRoutes)
app.use('/api/flights',  flightRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/admin',    adminRoutes)

app.get('/api/health', (_, res) =>
  res.json({ status: 'ok', time: new Date().toISOString() })
)

app.use((req, res) =>
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` })
)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(err.statusCode || 500).json({ message: err.message || 'Internal server error.' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () =>
  console.log(`✈  AirCargo server → http://localhost:${PORT}`)
)