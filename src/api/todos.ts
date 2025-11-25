import { apiClient } from './client';
import type {
  CreateTodoRequest,
  TodoItem,
  TodoStatus,
  UpdateTodoRequest,
} from './types';

export const listTodos = async () => {
  const { data } = await apiClient.get<TodoItem[]>('/todos');
  return data;
};

export const createTodo = async (body: CreateTodoRequest) => {
  const { data } = await apiClient.post<TodoItem>('/todos', body);
  return data;
};

export const updateTodo = async (id: string, body: UpdateTodoRequest) => {
  const { data } = await apiClient.patch<TodoItem>(`/todos/${id}`, body);
  return data;
};

export const deleteTodo = async (id: string) => {
  await apiClient.delete(`/todos/${id}`);
};

export const statusLabels: Record<TodoStatus, string> = {
  BACKLOG: 'Backlog',
  ACTIVE: 'Active',
  DONE: 'Done',
};
