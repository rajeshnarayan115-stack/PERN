# PERN Stack Todo Application

A full-stack todo application built with PostgreSQL, Express.js, React, and Node.js. This application provides a comprehensive task management system with advanced features like filtering, searching, bulk operations, and real-time statistics.

## 🚀 Features

### Core Requirements
- ✅ **Create Todo**: Add new tasks with title, description, priority, and due date
- ✅ **Edit Todo**: Update existing tasks with inline editing
- ✅ **Delete Todo**: Remove individual tasks with confirmation
- ✅ **Mark Complete**: Toggle completion status with visual feedback

### Additional Features
- 🔍 **Search & Filter**: Search by title/description, filter by completion status and priority
- 📊 **Statistics Dashboard**: Real-time stats showing total, completed, pending, and high-priority tasks
- 🎯 **Priority Management**: Three priority levels (High, Medium, Low) with color coding
- 📅 **Due Date Tracking**: Set due dates with overdue and due-today indicators
- 🔄 **Bulk Operations**: Select multiple todos for bulk complete/incomplete/delete
- 📱 **Responsive Design**: Mobile-friendly interface that works on all devices
- ⚡ **Real-time Updates**: Instant UI updates with optimistic rendering
- 🛡️ **Input Validation**: Client and server-side validation with error handling
- 🎨 **Modern UI**: Clean, intuitive interface with smooth animations

## 🏗️ Architecture

### Backend (Express.js + PostgreSQL)
- **RESTful API** with comprehensive endpoints
- **PostgreSQL database** with optimized schema and indexes
- **Input validation** using express-validator
- **Error handling** with detailed error responses
- **CORS configuration** for frontend integration
- **Database triggers** for automatic timestamp updates

### Frontend (React + TypeScript)
- **Component-based architecture** with reusable components
- **TypeScript** for type safety and better development experience
- **Custom hooks** for API integration and state management
- **Responsive CSS** with mobile-first design
- **Accessibility features** with proper ARIA labels and keyboard navigation
- **Error boundaries** and loading states for better UX

## 📋 Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd PERN
```

### 2. Database Setup
```bash
# Install PostgreSQL (if not already installed)
# On Ubuntu/Debian:
sudo apt update && sudo apt install postgresql postgresql-contrib

# On macOS with Homebrew:
brew install postgresql

# Start PostgreSQL service
sudo systemctl start postgresql  # Linux
brew services start postgresql   # macOS

# Run the database setup script
cd backend
node scripts/setup-db.js
```

### 3. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your database credentials if needed

# Start the backend server
npm run dev
```

The backend server will start on `http://localhost:12001`

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will start on `http://localhost:12000`

## 🌐 API Endpoints

### Todos
- `GET /api/todos` - Get all todos with optional filtering and sorting
- `GET /api/todos/:id` - Get a specific todo
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Update a todo
- `PATCH /api/todos/:id/toggle` - Toggle todo completion status
- `DELETE /api/todos/:id` - Delete a todo

### Bulk Operations
- `POST /api/todos/bulk/delete` - Delete multiple todos
- `POST /api/todos/bulk/toggle` - Toggle completion status for multiple todos

### Statistics
- `GET /api/stats` - Get todo statistics

### Query Parameters (for GET /api/todos)
- `search` - Search in title and description
- `completed` - Filter by completion status (true/false)
- `priority` - Filter by priority (low/medium/high)
- `sort` - Sort by field (created_at, updated_at, title, due_date, priority)
- `order` - Sort order (ASC/DESC)

## 🎯 Usage Examples

### Creating a Todo
```bash
curl -X POST http://localhost:12001/api/todos \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API docs",
    "priority": "high",
    "due_date": "2025-10-20"
  }'
```

### Searching and Filtering
```bash
# Search for todos containing "project"
curl "http://localhost:12001/api/todos?search=project"

# Get only high priority incomplete todos
curl "http://localhost:12001/api/todos?priority=high&completed=false"

# Get todos sorted by due date
curl "http://localhost:12001/api/todos?sort=due_date&order=ASC"
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todos_app
DB_USER=todos_user
DB_PASSWORD=secure_password
PORT=12001
NODE_ENV=development
```

#### Frontend
The frontend automatically connects to the backend at `http://localhost:12001`. To change this, set the `REACT_APP_API_URL` environment variable.

## 🏛️ Database Schema

```sql
CREATE TABLE todos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_todos_completed ON todos(completed);
CREATE INDEX idx_todos_priority ON todos(priority);
CREATE INDEX idx_todos_due_date ON todos(due_date);
CREATE INDEX idx_todos_created_at ON todos(created_at);

-- Trigger for automatic updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_todos_updated_at 
    BEFORE UPDATE ON todos 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Create a new todo with all fields
- [ ] Edit an existing todo
- [ ] Mark todos as complete/incomplete
- [ ] Delete individual todos
- [ ] Search for todos by title/description
- [ ] Filter by completion status and priority
- [ ] Sort by different fields
- [ ] Use bulk operations (select all, bulk complete, bulk delete)
- [ ] Test responsive design on mobile devices
- [ ] Test form validation (empty title, past due dates)
- [ ] Test error handling (network errors, server errors)

### API Testing
```bash
# Test creating a todo
curl -X POST http://localhost:12001/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Todo", "priority": "high"}'

# Test getting todos
curl http://localhost:12001/api/todos

# Test statistics
curl http://localhost:12001/api/stats
```

## 🎨 Design Decisions & Trade-offs

### Architecture Choices

1. **Separate Frontend/Backend**: Chose a decoupled architecture for better scalability and maintainability
2. **PostgreSQL**: Selected for ACID compliance, complex queries, and excellent performance with indexes
3. **TypeScript**: Used for type safety and better developer experience
4. **Component-based React**: Modular components for reusability and maintainability

### Performance Optimizations

1. **Database Indexes**: Added indexes on frequently queried columns (completed, priority, due_date)
2. **Efficient Queries**: Used parameterized queries and proper WHERE clauses
3. **Bulk Operations**: Implemented bulk operations to reduce API calls
4. **Optimistic Updates**: UI updates immediately for better perceived performance

### Security Considerations

1. **Input Validation**: Both client and server-side validation
2. **SQL Injection Prevention**: Used parameterized queries
3. **CORS Configuration**: Properly configured for development
4. **Error Handling**: Sanitized error messages to prevent information leakage

### UX/UI Decisions

1. **Mobile-First Design**: Responsive layout that works on all devices
2. **Visual Feedback**: Loading states, success/error messages, and animations
3. **Accessibility**: Proper ARIA labels, keyboard navigation, and focus management
4. **Intuitive Interface**: Clear visual hierarchy and familiar interaction patterns

## 🚀 Production Deployment Considerations

### Backend
- Use environment variables for all configuration
- Implement proper logging (Winston, Morgan)
- Add rate limiting and security headers
- Use connection pooling for database
- Implement proper error monitoring (Sentry)
- Add API documentation (Swagger)

### Frontend
- Build optimized production bundle (`npm run build`)
- Implement proper error boundaries
- Add service worker for offline functionality
- Optimize images and assets
- Implement proper SEO meta tags

### Database
- Use connection pooling
- Implement database migrations
- Set up regular backups
- Monitor query performance
- Use read replicas for scaling

### Infrastructure
- Use reverse proxy (Nginx)
- Implement SSL/TLS certificates
- Set up monitoring and alerting
- Use container orchestration (Docker + Kubernetes)
- Implement CI/CD pipeline

## 🐛 Known Issues & Limitations

1. **Real-time Updates**: Currently requires manual refresh for multi-user scenarios
2. **File Attachments**: No support for file attachments to todos
3. **User Authentication**: No user system implemented (single-user application)
4. **Offline Support**: No offline functionality
5. **Data Export**: No export functionality for todos

## 🔮 Future Enhancements

1. **User Authentication**: Multi-user support with authentication
2. **Real-time Collaboration**: WebSocket integration for real-time updates
3. **File Attachments**: Support for attaching files to todos
4. **Categories/Tags**: Organize todos with categories or tags
5. **Notifications**: Email/push notifications for due dates
6. **Data Export**: Export todos to CSV/JSON
7. **Recurring Tasks**: Support for recurring todos
8. **Time Tracking**: Track time spent on tasks
9. **Collaboration**: Share todos with other users
10. **Mobile App**: Native mobile applications

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section above
2. Search existing issues in the repository
3. Create a new issue with detailed information about the problem

---

**Built with ❤️ using the PERN stack**