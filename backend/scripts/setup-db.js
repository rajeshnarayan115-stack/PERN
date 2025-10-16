const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'todos_user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'todos_app',
  password: process.env.DB_PASSWORD || 'todos_password',
  port: process.env.DB_PORT || 5432,
});

const createTables = async () => {
  try {
    // Create todos table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
        due_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create trigger to update updated_at timestamp
    await pool.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await pool.query(`
      DROP TRIGGER IF EXISTS update_todos_updated_at ON todos;
      CREATE TRIGGER update_todos_updated_at
        BEFORE UPDATE ON todos
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);

    // Insert sample data
    await pool.query(`
      INSERT INTO todos (title, description, priority, due_date) VALUES
      ('Welcome to your Todo App', 'This is a sample todo item. You can edit or delete it!', 'medium', CURRENT_DATE + INTERVAL '7 days'),
      ('Learn PERN Stack', 'Master PostgreSQL, Express, React, and Node.js', 'high', CURRENT_DATE + INTERVAL '30 days')
      ON CONFLICT DO NOTHING;
    `);

    console.log('Database setup completed successfully!');
    console.log('Tables created and sample data inserted.');
  } catch (err) {
    console.error('Error setting up database:', err);
  } finally {
    await pool.end();
  }
};

createTables();