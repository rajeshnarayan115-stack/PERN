import React from 'react';
import { format, isBefore, startOfDay } from 'date-fns';
import { Edit, Trash2, Calendar, Clock } from 'lucide-react';
import { Todo } from '../services/api';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: number) => void;
  isSelected?: boolean;
  onSelect?: (id: number, selected: boolean) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onEdit,
  onDelete,
  isSelected = false,
  onSelect
}) => {
  const handleToggle = () => {
    onToggle(todo.id);
  };

  const handleEdit = () => {
    onEdit(todo);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      onDelete(todo.id);
    }
  };

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSelect) {
      onSelect(todo.id, e.target.checked);
    }
  };

  const formatDueDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'MMM dd, yyyy');
    } catch {
      return 'Invalid date';
    }
  };

  const isDueToday = (dateString: string) => {
    try {
      const dueDate = startOfDay(new Date(dateString));
      const today = startOfDay(new Date());
      return dueDate.getTime() === today.getTime();
    } catch {
      return false;
    }
  };

  const isOverdue = (dateString: string) => {
    try {
      const dueDate = startOfDay(new Date(dateString));
      const today = startOfDay(new Date());
      return isBefore(dueDate, today);
    } catch {
      return false;
    }
  };

  const getDueDateClass = (dateString: string) => {
    if (isOverdue(dateString)) return 'due-date overdue';
    if (isDueToday(dateString)) return 'due-date today';
    return 'due-date';
  };

  const getPriorityClass = (priority: string) => {
    return `priority-badge priority-${priority}`;
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <div className="todo-content">
        {onSelect && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleSelect}
            className="todo-select-checkbox"
          />
        )}
        
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          className="todo-checkbox"
          aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        />
        
        <div className="todo-details">
          <h3 className={`todo-title ${todo.completed ? 'completed' : ''}`}>
            {todo.title}
          </h3>
          
          {todo.description && (
            <p className="todo-description">{todo.description}</p>
          )}
          
          <div className="todo-meta">
            <span className={getPriorityClass(todo.priority)}>
              {todo.priority}
            </span>
            
            {todo.due_date && (
              <span className={getDueDateClass(todo.due_date)}>
                <Calendar size={14} />
                {formatDueDate(todo.due_date)}
                {isOverdue(todo.due_date) && !todo.completed && ' (Overdue)'}
                {isDueToday(todo.due_date) && !todo.completed && ' (Due Today)'}
              </span>
            )}
            
            <span className="created-date">
              <Clock size={14} />
              Created {format(new Date(todo.created_at), 'MMM dd, yyyy')}
            </span>
          </div>
        </div>
        
        <div className="todo-actions">
          <button
            onClick={handleEdit}
            className="btn btn-sm btn-secondary"
            aria-label={`Edit "${todo.title}"`}
          >
            <Edit size={16} />
            Edit
          </button>
          
          <button
            onClick={handleDelete}
            className="btn btn-sm btn-danger"
            aria-label={`Delete "${todo.title}"`}
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoItem;