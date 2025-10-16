import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import { todoAPI, Todo, CreateTodoData, UpdateTodoData, TodoFilters, TodoStats } from './services/api';
import Header from './components/Header';
import TodoForm from './components/TodoForm';
import TodoFiltersComponent from './components/TodoFilters';
import TodoList from './components/TodoList';
import BulkActions from './components/BulkActions';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<TodoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [selectedTodos, setSelectedTodos] = useState<number[]>([]);
  const [filters, setFilters] = useState<TodoFilters>({
    search: '',
    completed: undefined,
    priority: undefined,
    sort: 'created_at',
    order: 'DESC'
  });

  // Fetch todos with current filters
  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedTodos = await todoAPI.getTodos(filters);
      setTodos(fetchedTodos);
    } catch (err) {
      setError('Failed to fetch todos. Please try again.');
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const fetchedStats = await todoAPI.getStats();
      setStats(fetchedStats);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchTodos();
    fetchStats();
  }, [fetchTodos, fetchStats]);

  // Auto-clear messages
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Handle creating a new todo
  const handleCreateTodo = async (data: CreateTodoData) => {
    try {
      await todoAPI.createTodo(data);
      setSuccess('Todo created successfully!');
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to create todo. Please try again.');
      console.error('Error creating todo:', err);
    }
  };

  // Handle updating a todo
  const handleUpdateTodo = async (data: UpdateTodoData) => {
    if (!editingTodo) return;
    
    try {
      await todoAPI.updateTodo(editingTodo.id, data);
      setSuccess('Todo updated successfully!');
      setEditingTodo(null);
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to update todo. Please try again.');
      console.error('Error updating todo:', err);
    }
  };

  // Handle toggling todo completion
  const handleToggleTodo = async (id: number) => {
    try {
      await todoAPI.toggleTodo(id);
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to update todo. Please try again.');
      console.error('Error toggling todo:', err);
    }
  };

  // Handle deleting a todo
  const handleDeleteTodo = async (id: number) => {
    try {
      await todoAPI.deleteTodo(id);
      setSuccess('Todo deleted successfully!');
      setSelectedTodos(prev => prev.filter(todoId => todoId !== id));
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to delete todo. Please try again.');
      console.error('Error deleting todo:', err);
    }
  };

  // Handle editing a todo
  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
  };

  // Handle canceling edit
  const handleCancelEdit = () => {
    setEditingTodo(null);
  };

  // Handle filter changes
  const handleFiltersChange = (newFilters: TodoFilters) => {
    setFilters(newFilters);
    setSelectedTodos([]); // Clear selections when filters change
  };

  // Handle selecting/deselecting todos
  const handleSelectTodo = (id: number, selected: boolean) => {
    setSelectedTodos(prev => 
      selected 
        ? [...prev, id]
        : prev.filter(todoId => todoId !== id)
    );
  };

  // Handle selecting all todos
  const handleSelectAll = () => {
    setSelectedTodos(todos.map(todo => todo.id));
  };

  // Handle deselecting all todos
  const handleDeselectAll = () => {
    setSelectedTodos([]);
  };

  // Handle bulk complete
  const handleBulkComplete = async () => {
    if (selectedTodos.length === 0) return;
    
    try {
      await todoAPI.bulkToggleTodos(selectedTodos, true);
      setSuccess(`${selectedTodos.length} todos marked as complete!`);
      setSelectedTodos([]);
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to update todos. Please try again.');
      console.error('Error bulk completing todos:', err);
    }
  };

  // Handle bulk incomplete
  const handleBulkIncomplete = async () => {
    if (selectedTodos.length === 0) return;
    
    try {
      await todoAPI.bulkToggleTodos(selectedTodos, false);
      setSuccess(`${selectedTodos.length} todos marked as incomplete!`);
      setSelectedTodos([]);
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to update todos. Please try again.');
      console.error('Error bulk updating todos:', err);
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedTodos.length === 0) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedTodos.length} selected todos? This action cannot be undone.`
    );
    
    if (!confirmed) return;
    
    try {
      await todoAPI.bulkDeleteTodos(selectedTodos);
      setSuccess(`${selectedTodos.length} todos deleted successfully!`);
      setSelectedTodos([]);
      await fetchTodos();
      await fetchStats();
    } catch (err) {
      setError('Failed to delete todos. Please try again.');
      console.error('Error bulk deleting todos:', err);
    }
  };

  return (
    <div className="App">
      <Header stats={stats} />
      
      <main className="main-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <TodoForm
          onSubmit={editingTodo ? handleUpdateTodo : handleCreateTodo}
          onCancel={editingTodo ? handleCancelEdit : undefined}
          initialData={editingTodo || undefined}
          isEditing={!!editingTodo}
        />

        <TodoFiltersComponent
          filters={filters}
          onFiltersChange={handleFiltersChange}
          totalCount={stats?.total || 0}
        />

        <BulkActions
          selectedTodos={selectedTodos}
          totalTodos={todos.length}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
          onBulkComplete={handleBulkComplete}
          onBulkIncomplete={handleBulkIncomplete}
          onBulkDelete={handleBulkDelete}
        />

        <TodoList
          todos={todos}
          onToggle={handleToggleTodo}
          onEdit={handleEditTodo}
          onDelete={handleDeleteTodo}
          loading={loading}
          selectedTodos={selectedTodos}
          onSelectTodo={handleSelectTodo}
        />
      </main>
    </div>
  );
}

export default App;
