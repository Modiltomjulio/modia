
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on("error", (err) => {
  console.error("Database connection error:", err.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function initializeDatabase() {
  await query(`
    CREATE TABLE IF NOT EXISTS students (
      id VARCHAR(100) PRIMARY KEY,
      level VARCHAR(20) NOT NULL DEFAULT 'beginner',
      approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS student_history (
      id BIGSERIAL PRIMARY KEY,
      student_id VARCHAR(100) NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,
      role VARCHAR(20) NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_student_history
    ON student_history(student_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS student_approvals (
      id BIGSERIAL PRIMARY KEY,
      student_id VARCHAR(100) NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      approved_by VARCHAR(100),
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS processed_whatsapp_messages (
      message_id VARCHAR(255) PRIMARY KEY,
      processed_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id BIGSERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      level VARCHAR(20),
      content JSONB NOT NULL DEFAULT '{}'::jsonb,
      published BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id BIGSERIAL PRIMARY KEY,
      lesson_id BIGINT REFERENCES lessons(id) ON DELETE SET NULL,
      title VARCHAR(255) NOT NULL,
      level VARCHAR(20),
      content JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id BIGSERIAL PRIMARY KEY,
      student_id VARCHAR(100)
        REFERENCES students(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      result JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- INTELLIGENT STUDENT MEMORY

    CREATE TABLE IF NOT EXISTS student_memory (
      id BIGSERIAL PRIMARY KEY,

      student_id VARCHAR(100) NOT NULL
        REFERENCES students(id) ON DELETE CASCADE,

      category VARCHAR(50) NOT NULL,

      memory_key VARCHAR(100) NOT NULL,

      memory_value TEXT NOT NULL,

      confirmed BOOLEAN NOT NULL DEFAULT FALSE,

      created_at TIMESTAMPTZ DEFAULT NOW(),

      updated_at TIMESTAMPTZ DEFAULT NOW(),

      UNIQUE(student_id, memory_key)
    );

    CREATE INDEX IF NOT EXISTS idx_student_memory
    ON student_memory(student_id, category);

  `);

  console.log("Mod(IA) database tables ready.");
}

async function testConnection() {
  const result = await query("SELECT NOW()");
  console.log(
    "Neon PostgreSQL connected:",
    result.rows[0].now
  );
}

module.exports = {
  pool,
  query,
  testConnection,
  initializeDatabase
};
