import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { login, signup, listUsers } from './auth';
import { createTodo, deleteTodo, listTodos, updateTodo } from './todos';
import type {
  CreateTodoRequest,
  LoginRequest,
  SignupRequest,
  TodoItem,
  UpdateTodoRequest,
} from './types';
import { clearAuthSession, setAuthSession } from '../utils/auth-storage';
import { exchangeCustomToken } from '../auth/firebase';

const queryKeys = {
  todos: ['todos'] as const,
  users: ['users'] as const,
};

export const useUsersQuery = () =>
  useQuery({
    queryKey: queryKeys.users,
    queryFn: listUsers,
  });

export const useTodosQuery = () =>
  useQuery({
    queryKey: queryKeys.todos,
    queryFn: listTodos,
  });

export const useCreateTodo = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateTodoRequest) => createTodo(body),
    onSuccess: (created) => {
      client.setQueryData<TodoItem[]>(queryKeys.todos, (current) =>
        current ? [...current, created] : [created],
      );
    },
  });
};

export const useUpdateTodo = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateTodoRequest }) =>
      updateTodo(id, body),
    onSuccess: (updated) => {
      client.setQueryData<TodoItem[]>(queryKeys.todos, (current) =>
        current?.map((item) => (item.id === updated.id ? updated : item)) ?? [],
      );
    },
  });
};

export const useDeleteTodo = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTodo(id),
    onSuccess: (_, id) => {
      client.setQueryData<TodoItem[]>(queryKeys.todos, (current) =>
        current?.filter((item) => item.id !== id) ?? [],
      );
    },
  });
};

export const useLoginMutation = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: (body: LoginRequest) => login(body),
    onSuccess: (data) => {
      setAuthSession({
        user: data.user,
        idToken: data.idToken,
        refreshToken: data.refreshToken,
      });
      onSuccess?.();
    },
  });

export const useSignupMutation = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: async (body: SignupRequest) => {
      const data = await signup(body);

      // Some backends return an idToken directly; otherwise fall back to Firebase custom token exchange.
      if ((data as any).idToken) {
        return {
          ...data,
          idToken: (data as any).idToken as string,
          refreshToken: (data as any).refreshToken as string | undefined,
        };
      }

      // Try Firebase custom token exchange when config is present.
      try {
        const firebaseTokens = await exchangeCustomToken(data.customToken);
        return { ...data, ...firebaseTokens };
      } catch {
        // If Firebase is not configured, fall back to logging in with the provided credentials.
        const loginResult = await login({ email: body.email, password: body.password });
        return {
          ...loginResult,
          user: loginResult.user,
        };
      }
    },
    onSuccess: (payload) => {
      setAuthSession({
        user: payload.user,
        idToken: payload.idToken,
        refreshToken: payload.refreshToken,
      });
      onSuccess?.();
    },
  });

export const useLogout = (onLogout?: () => void) => {
  const client = useQueryClient();
  return () => {
    clearAuthSession();
    client.clear();
    onLogout?.();
  };
};

export const queries = queryKeys;
