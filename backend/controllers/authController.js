/**
 * Authentication Controller.
 * Handles Customer registration and login.
 * Uses bcrypt for password hashing and jsonwebtoken for JWT generation.
 */

const Customer = require('../models/Customer.js')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv')

dotenv.config()

/**
 * REGISTER CUSTOMER
 * POST /api/v1/auth/register
 * Public endpoint.
 */
const register = async function (req, res) {
  try {
    const { name, email, password, phone } = req.body

    // Validation: check required fields
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: name, email, password, phone.',
      })
    }

    // Check for existing customer with same email
    const existingCustomer = await Customer.findOne({ email }).lean()
    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered. Please use a different email.',
      })
    }

    // Hash password using bcrypt with salt round of 10
    const saltRounds = 10
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Create new customer - role is always 'customer', never from public input
    const newCustomer = new Customer({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'customer', // Always 'customer' - ignored any role from client
    })

    await newCustomer.save()

    // Generate JWT token
    const token = jwt.sign(
      { id: newCustomer._id, role: newCustomer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    // Return response (without password hash)
    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully.',
      data: {
        token,
        customer: {
          _id: newCustomer._id,
          name: newCustomer.name,
          email: newCustomer.email,
          phone: newCustomer.phone,
          role: newCustomer.role,
        },
        role: newCustomer.role,
      },
    })
  } catch (error) {
    console.error('Registration error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.',
    })
  }
}

/**
 * LOGIN CUSTOMER
 * POST /api/v1/auth/login
 * Public endpoint.
 */
const login = async function (req, res) {
  try {
    const { email, password } = req.body

    // Validation: check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    // Find customer by email
    // We need to retrieve the password even though select: false is set
    // Use the model method to find with password included
    const customer = await Customer.findOne({ email }).select('+password').lean()

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.',
      })
    }

    // Compare password using bcrypt.compare()
    const isPasswordMatch = await bcrypt.compare(password, customer.password)

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.',
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    // Return response (without password hash)
    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        customer: {
          _id: customer._id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          role: customer.role,
        },
        role: customer.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.',
    })
  }
}

module.exports = { register, login }