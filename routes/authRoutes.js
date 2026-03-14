import express from 'express'
import bcrypt from 'bcrypt'
import User from '../models/user.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body
    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' })
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({ email, password: hashedPassword })
    res.json({ message: 'User registered', id: user.id, email: user.email })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ where: { email } })
  if (!user) {
    return res.status(400).json({ message: 'User not found' })
  }
  const validPassword = await bcrypt.compare(password, user.password)
  if (!validPassword) {
    return res.status(400).json({ message: 'Invalid password' })
  }
  if (user.mustChangePassword === true) {
    return res.json({ message: 'You must change password', userId: user.id })
  }
  res.json({
    message: 'Login successful',
    user: { id: user.id, email: user.email, role: user.role },
  })
})

router.post('/change-password', async (req, res) => {
  const { userId, newPassword } = req.body
  const user = await User.findByPk(userId)
  if (!user) {
    return res.status(400).json({ message: 'User not found' })
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10)
  user.password = hashedPassword
  user.mustChangePassword = false
  await user.save()
  res.json({ message: 'Password changed successfully' })
})

router.post('/delete-account', async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ where: { email } })
  if (!user) {
    return res.status(400).json({ message: 'User not found' })
  }
  const validPassword = await bcrypt.compare(password, user.password)
  if (!validPassword) {
    return res.status(400).json({ message: 'Invalid password' })
  }
  await user.destroy()
  res.json({ message: 'Account deleted successfully' })
})

router.get('/admin', async (req, res) => {
  const { email } = req.query
  const user = await User.findOne({ where: { email } })
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' })
  }
  res.json({ message: 'Welcome, admin!' })
})

router.post('/change-email', async (req, res) => {
  const { email, newEmail, password } = req.body
  const user = await User.findOne({ where: { email } })

  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }
  const validPassword = await bcrypt.compare(password, user.password)
  if (!validPassword) {
    return res.status(400).json({ message: 'Invalid password' })
  }
  const emailExists = await User.findOne({ where: { email: newEmail } })
  if (emailExists) {
    return res.status(400).json({ message: 'Email already in use' })
  }
  user.email = newEmail
  await user.save()
  res.json({ message: 'Email changed successfully' })
})

export default router
