import express from 'express'
import sequelize from './config/db.js'
import authRoutes from './routes/authRoutes.js'


const app = express()
const PORT = 3333
app.use(express.json())
app.use('/auth', authRoutes)
sequelize.sync().then(() => {
  console.log('Database connected')
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
