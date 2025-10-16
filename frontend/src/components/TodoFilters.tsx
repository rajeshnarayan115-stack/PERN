import React from 'react';
import { Search, Filter, SortAsc, SortDesc } from 'lucide-react';
import { TodoFilters as FilterType } from '../services/api';

interface TodoFiltersProps {
  filters: FilterType;
  onFiltersChange: (filters: FilterType) => void;
  totalCount: number;
}

const TodoFilters: React.FC<TodoFiltersProps> = ({
  filters,
  onFiltersChange,
  totalCount
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, search: e.target.value });
  };

  const handleCompletedFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFiltersChange({
      ...filters,
      completed: value === 'all' ? undefined : value === 'true'
    });
  };

  const handlePriorityFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFiltersChange({
      ...filters,
      priority: value === 'all' ? undefined : value
    });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFiltersChange({ ...filters, sort: e.target.value });
  };

  const handleOrderToggle = () => {
    onFiltersChange({
      ...filters,
      order: filters.order === 'ASC' ? 'DESC' : 'ASC'
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      search: '',
      completed: undefined,
      priority: undefined,
      sort: 'created_at',
      order: 'DESC'
    });
  };

  const hasActiveFilters = 
    filters.search || 
    filters.completed !== undefined || 
    filters.priority ||
    filters.sort !== 'created_at' ||
    filters.order !== 'DESC';

  return (
    <div className="controls">
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search todos..."
            value={filters.search || ''}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
      </div>

      <select
        value={filters.completed === undefined ? 'all' : filters.completed.toString()}
        onChange={handleCompletedFilterChange}
        className="filter-select"
      >
        <option value="all">All Todos ({totalCount})</option>
        <option value="false">Active</option>
        <option value="true">Completed</option>
      </select>

      <select
        value={filters.priority || 'all'}
        onChange={handlePriorityFilterChange}
        className="filter-select"
      >
        <option value="all">All Priorities</option>
        <option value="high">High Priority</option>
        <option value="medium">Medium Priority</option>
        <option value="low">Low Priority</option>
      </select>

      <div className="sort-controls">
        <select
          value={filters.sort || 'created_at'}
          onChange={handleSortChange}
          className="filter-select"
        >
          <option value="created_at">Sort by Created</option>
          <option value="updated_at">Sort by Updated</option>
          <option value="title">Sort by Title</option>
          <option value="due_date">Sort by Due Date</option>
          <option value="priority">Sort by Priority</option>
        </select>

        <button
          onClick={handleOrderToggle}
          className="btn btn-secondary"
          title={`Sort ${filters.order === 'ASC' ? 'Descending' : 'Ascending'}`}
        >
          {filters.order === 'ASC' ? <SortAsc size={16} /> : <SortDesc size={16} />}
        </button>
      </div>

      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="btn btn-secondary"
        >
          <Filter size={16} />
          Clear Filters
        </button>
      )}
    </div>
  );
};

export default TodoFilters;