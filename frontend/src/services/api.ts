import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:12001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTodoData {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  due_date?: string;
}

export interface UpdateTodoData extends CreateTodoData {
  completed?: boolean;
}

export interface TodoFilters {
  completed?: boolean;
  priority?: string;
  search?: string;
  sort?: string;
  order?: 'ASC' | 'DESC';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
  errors?: any[];
}

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  byPriority: {
    low: number;
    medium: number;
    high: number;
  };
}

class TodoAPI {
  async getTodos(filters?: TodoFilters): Promise<Todo[]> {
    try {
      const params = new URLSearchParams();
      
      if (filters?.completed !== undefined) {
        params.append('completed', filters.completed.toString());
      }
      if (filters?.priority) {
        params.append('priority', filters.priority);
      }
      if (filters?.search) {
        params.append('search', filters.search);
      }
      if (filters?.sort) {
        params.append('sort', filters.sort);
      }
      if (filters?.order) {
        params.append('order', filters.order);
      }

      const response = await api.get<ApiResponse<Todo[]>>(`/todos?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching todos:', error);
      throw error;
    }
  }

  async getTodo(id: number): Promise<Todo> {
    try {
      const response = await api.get<ApiResponse<Todo>>(`/todos/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching todo:', error);
      throw error;
    }
  }

  async createTodo(todoData: CreateTodoData): Promise<Todo> {
    try {
      const response = await api.post<ApiResponse<Todo>>('/todos', todoData);
      return response.data.data;
    } catch (error) {
      console.error('Error creating todo:', error);
      throw error;
    }
  }

  async updateTodo(id: number, todoData: UpdateTodoData): Promise<Todo> {
    try {
      const response = await api.put<ApiResponse<Todo>>(`/todos/${id}`, todoData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating todo:', error);
      throw error;
    }
  }

  async toggleTodo(id: number): Promise<Todo> {
    try {
      const response = await api.patch<ApiResponse<Todo>>(`/todos/${id}/toggle`);
      return response.data.data;
    } catch (error) {
      console.error('Error toggling todo:', error);
      throw error;
    }
  }

  async deleteTodo(id: number): Promise<void> {
    try {
      await api.delete(`/todos/${id}`);
    } catch (error) {
      console.error('Error deleting todo:', error);
      throw error;
    }
  }

  async bulkDeleteTodos(ids: number[]): Promise<void> {
    try {
      await api.post('/todos/bulk/delete', { ids });
    } catch (error) {
      console.error('Error bulk deleting todos:', error);
      throw error;
    }
  }

  async bulkToggleTodos(ids: number[], completed: boolean): Promise<void> {
    try {
      await api.post('/todos/bulk/toggle', { ids, completed });
    } catch (error) {
      console.error('Error bulk toggling todos:', error);
      throw error;
    }
  }

  async getStats(): Promise<TodoStats> {
    try {
      const response = await api.get<ApiResponse<TodoStats>>('/stats');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  }
}

export const todoAPI = new TodoAPI();