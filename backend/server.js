const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 12001;

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || 'todos_user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'todos_app',
  password: process.env.DB_PASSWORD || 'todos_password',
  port: process.env.DB_PORT || 5432,
});

// Middleware
app.use(cors({
  origin: ['http://localhost:12000', 'https://work-1-sghwpnpgtepmlaez.prod-runtime.all-hands.dev'],
  credentials: true
}));
app.use(express.json());

// Validation middleware
const validateTodo = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('due_date')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date')
];

// Error handling middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Get all todos with optional filtering and sorting
app.get('/api/todos', async (req, res) => {
  try {
    const { completed, priority, sort = 'created_at', order = 'DESC', search } = req.query;
    
    let query = 'SELECT * FROM todos WHERE 1=1';
    const params = [];
    let paramCount = 0;

    // Filter by completion status
    if (completed !== undefined) {
      paramCount++;
      query += ` AND completed = $${paramCount}`;
      params.push(completed === 'true');
    }

    // Filter by priority
    if (priority) {
      paramCount++;
      query += ` AND priority = $${paramCount}`;
      params.push(priority);
    }

    // Search in title and description
    if (search) {
      paramCount++;
      query += ` AND (title ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    // Sorting
    const validSortFields = ['id', 'title', 'created_at', 'updated_at', 'due_date', 'priority'];
    const validOrders = ['ASC', 'DESC'];
    
    if (validSortFields.includes(sort) && validOrders.includes(order.toUpperCase())) {
      query += ` ORDER BY ${sort} ${order.toUpperCase()}`;
    } else {
      query += ' ORDER BY created_at DESC';
    }

    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (err) {
    console.error('Error fetching todos:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch todos'
    });
  }
});

// Get a single todo by ID
app.get('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }

    const result = await pool.query('SELECT * FROM todos WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error fetching todo:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch todo'
    });
  }
});

// Create a new todo
app.post('/api/todos', validateTodo, handleValidationErrors, async (req, res) => {
  try {
    const { title, description, priority = 'medium', due_date } = req.body;

    const result = await pool.query(
      'INSERT INTO todos (title, description, priority, due_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, description, priority, due_date]
    );

    res.status(201).json({
      success: true,
      message: 'Todo created successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error creating todo:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to create todo'
    });
  }
});

// Update a todo
app.put('/api/todos/:id', validateTodo, handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, due_date, completed } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }

    // Check if todo exists
    const existingTodo = await pool.query('SELECT * FROM todos WHERE id = $1', [id]);
    if (existingTodo.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    const result = await pool.query(
      'UPDATE todos SET title = $1, description = $2, priority = $3, due_date = $4, completed = $5 WHERE id = $6 RETURNING *',
      [title, description, priority, due_date, completed !== undefined ? completed : false, id]
    );

    res.json({
      success: true,
      message: 'Todo updated successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating todo:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update todo'
    });
  }
});

// Toggle todo completion status
app.patch('/api/todos/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }

    const result = await pool.query(
      'UPDATE todos SET completed = NOT completed WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    res.json({
      success: true,
      message: 'Todo status updated successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error toggling todo:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle todo status'
    });
  }
});

// Delete a todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }

    const result = await pool.query('DELETE FROM todos WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    res.json({
      success: true,
      message: 'Todo deleted successfully',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error deleting todo:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete todo'
    });
  }
});

// Bulk operations
app.post('/api/todos/bulk/delete', async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or empty IDs array'
      });
    }

    const placeholders = ids.map((_, index) => `$${index + 1}`).join(',');
    const result = await pool.query(
      `DELETE FROM todos WHERE id IN (${placeholders}) RETURNING *`,
      ids
    );

    res.json({
      success: true,
      message: `${result.rows.length} todos deleted successfully`,
      data: result.rows
    });
  } catch (err) {
    console.error('Error bulk deleting todos:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete todos'
    });
  }
});

app.post('/api/todos/bulk/toggle', async (req, res) => {
  try {
    const { ids, completed } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or empty IDs array'
      });
    }

    const placeholders = ids.map((_, index) => `$${index + 2}`).join(',');
    const result = await pool.query(
      `UPDATE todos SET completed = $1 WHERE id IN (${placeholders}) RETURNING *`,
      [completed, ...ids]
    );

    res.json({
      success: true,
      message: `${result.rows.length} todos updated successfully`,
      data: result.rows
    });
  } catch (err) {
    console.error('Error bulk updating todos:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update todos'
    });
  }
});

// Statistics endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const totalResult = await pool.query('SELECT COUNT(*) as total FROM todos');
    const completedResult = await pool.query('SELECT COUNT(*) as completed FROM todos WHERE completed = true');
    const pendingResult = await pool.query('SELECT COUNT(*) as pending FROM todos WHERE completed = false');
    const priorityResult = await pool.query(`
      SELECT priority, COUNT(*) as count 
      FROM todos 
      WHERE completed = false 
      GROUP BY priority
    `);

    const stats = {
      total: parseInt(totalResult.rows[0].total),
      completed: parseInt(completedResult.rows[0].completed),
      pending: parseInt(pendingResult.rows[0].pending),
      byPriority: priorityResult.rows.reduce((acc, row) => {
        acc[row.priority] = parseInt(row.count);
        return acc;
      }, { low: 0, medium: 0, high: 0 })
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
  console.log(`API available at http://localhost:${port}/api`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await pool.end();
  process.exit(0);
});