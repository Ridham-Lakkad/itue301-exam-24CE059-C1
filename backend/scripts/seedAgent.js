/** Create or refresh the local SwiftParcel agent login. */
const path = require('path')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const Customer = require('../models/Customer.js')

dotenv.config({ path: path.resolve(__dirname, '..', '.env') })

const AGENT_EMAIL = (process.env.AGENT_LOGIN_EMAIL || '')
  .trim()
  .toLowerCase()
const AGENT_PASSWORD = process.env.AGENT_LOGIN_PASSWORD || ''
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel'

async function seedAgent() {
  try {
    if (!AGENT_EMAIL || !AGENT_PASSWORD) {
      throw new Error('Set AGENT_LOGIN_EMAIL and AGENT_LOGIN_PASSWORD in backend/.env before seeding.')
    }
    if (AGENT_PASSWORD.length < 12) {
      throw new Error('Agent password must be at least 12 characters.')
    }

    await mongoose.connect(MONGODB_URI)
    let agent = await Customer.findOne({ email: AGENT_EMAIL }).select('+password')

    if (agent && agent.role !== 'agent') {
      throw new Error('The configured agent email belongs to a non-agent account; no account was changed.')
    }

    if (!agent) {
      agent = new Customer({
        name: 'SwiftParcel Agent',
        email: AGENT_EMAIL,
        phone: '9999999999',
        role: 'agent',
      })
    }

    agent.password = await bcrypt.hash(AGENT_PASSWORD, 10)
    agent.role = 'agent'
    await agent.save()
    console.log(`Agent account ready: ${AGENT_EMAIL}`)
  } catch (error) {
    console.error(`Agent seeding failed: ${error.message}`)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedAgent()
