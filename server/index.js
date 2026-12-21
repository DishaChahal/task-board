import express from 'express'
import pg from 'pg'
import crypto from 'node:crypto'

const app = express()
app.use(express.json({ limit: '1mb' }))

// Settings come from environment variables (set in docker-compose.yml)
const PORT = process.env.PORT || 3001
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// Create the tables on start if they don't exist yet
async function setupDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS boards (
      id INTEGER PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
}

// ---------- Passwords and sessions ----------

// Passwords are never stored. We store a salted scrypt hash instead.
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':')
  const attempt = crypto.scryptSync(password, salt, 64)
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, 'hex'))
}

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex')
  await pool.query('INSERT INTO sessions (token, user_id) VALUES ($1, $2)', [token, userId])
  return token
}

// Middleware: only lets the request through if it has a valid login token
async function requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Please log in' })
  try {
    const result = await pool.query(
      `SELECT users.id, users.name, users.email FROM sessions
       JOIN users ON users.id = sessions.user_id WHERE sessions.token = $1`,
      [token]
    )
    if (result.rows.length === 0) return res.status(401).json({ error: 'Please log in again' })
    req.user = result.rows[0]
    req.token = token
    next()
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not check login' })
  }
}

// ---------- Routes ----------

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Sign up
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {}
  if (!name || !email || !email.includes('@') || !password || password.length < 8) {
    return res.status(400).json({ error: 'Enter a name, a valid email and a password of at least 8 characters' })
  }
  try {
    const result = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name.trim(), email.trim().toLowerCase(), hashPassword(password)]
    )
    const user = result.rows[0]
    res.status(201).json({ token: await createSession(user.id), user })
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'That email already has an account' })
    console.error(err)
    res.status(500).json({ error: 'Could not create the account' })
  }
})

// Log in
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Enter your email and password' })
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()])
    const user = result.rows[0]
    if (!user || !checkPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Wrong email or password' })
    }
    res.json({ token: await createSession(user.id), user: { id: user.id, name: user.name, email: user.email } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not log in' })
  }
})

// Who am I?
app.get('/api/auth/me', requireLogin, (req, res) => {
  res.json({ user: req.user })
})

// Log out
app.post('/api/auth/logout', requireLogin, async (req, res) => {
  await pool.query('DELETE FROM sessions WHERE token = $1', [req.token])
  res.json({ loggedOut: true })
})

// Get the logged-in user's board
app.get('/api/board', requireLogin, async (req, res) => {
  try {
    const result = await pool.query('SELECT data FROM boards WHERE id = $1', [req.user.id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No board saved yet' })
    }
    res.json(result.rows[0].data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not load the board' })
  }
})

// Save the logged-in user's board
app.put('/api/board', requireLogin, async (req, res) => {
  const board = req.body
  if (!board || typeof board.title !== 'string' || !Array.isArray(board.lists)) {
    return res.status(400).json({ error: 'A board needs a title and a lists array' })
  }
  try {
    await pool.query(
      `INSERT INTO boards (id, data) VALUES ($1, $2)
       ON CONFLICT (id) DO UPDATE SET data = $2, updated_at = now()`,
      [req.user.id, board]
    )
    res.json({ saved: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not save the board' })
  }
})

setupDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`API running on port ${PORT}`))
  })
  .catch((err) => {
    console.error('Could not connect to the database', err)
    process.exit(1)
  })