import React from 'react';
import { Todo } from '../services/api';
import TodoItem from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: number) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: number) => void;
  loading?: boolean;
  selectedTodos?: number[];
  onSelectTodo?: (id: number, selected: boolean) => void;
}

const TodoList: React.FC<TodoListProps> = ({
  todos,
  onToggle,
  onEdit,
  onDelete,
  loading = false,
  selectedTodos = [],
  onSelectTodo
}) => {
  if (loading) {
    return (
      <div className="loading">
        <div>Loading todos...</div>
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <h3>No todos found</h3>
        <p>Create your first todo to get started!</p>
      </div>
    );
  }

  return (
    <div className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          isSelected={selectedTodos.includes(todo.id)}
          onSelect={onSelectTodo}
        />
      ))}
    </div>
  );
};

export default TodoList;