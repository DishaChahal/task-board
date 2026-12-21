import express from 'express'
import pg from 'pg'

const app = express()
app.use(express.json({ limit: '1mb' }))

// Settings come from environment variables (set in docker-compose.yml)
const PORT = process.env.PORT || 3001
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// Create the table on start if it doesn't exist yet.
// The whole board (lists, cards, details) is stored as one JSON value.
async function setupDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS boards (
      id INTEGER PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `)
}

// Check the API is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Get the saved board
app.get('/api/board', async (req, res) => {
  try {
    const result = await pool.query('SELECT data FROM boards WHERE id = 1')
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No board saved yet' })
    }
    res.json(result.rows[0].data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not load the board' })
  }
})

// Save the board (create it, or replace the saved one)
app.put('/api/board', async (req, res) => {
  const board = req.body

  // Basic validation: a board needs a title and a list of lists
  if (!board || typeof board.title !== 'string' || !Array.isArray(board.lists)) {
    return res.status(400).json({ error: 'A board needs a title and a lists array' })
  }

  try {
    await pool.query(
      `INSERT INTO boards (id, data) VALUES (1, $1)
       ON CONFLICT (id) DO UPDATE SET data = $1, updated_at = now()`,
      [board]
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
