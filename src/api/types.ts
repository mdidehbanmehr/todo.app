export type TodoStatus = 'BACKLOG' | 'ACTIVE' | 'DONE';

export const TODO_STATUS = {
  BACKLOG: 'BACKLOG' as TodoStatus,
  ACTIVE: 'ACTIVE' as TodoStatus,
  DONE: 'DONE' as TodoStatus,
};

export type AuthUser = {
  uid: string;
  email: string;
  displayName?: string | null;
};

export type UserProfile = AuthUser;

export type TodoItem = {
  id: string;
  title: string;
  description: string;
  reporter: string;
  assignees: string[];
  status: TodoStatus;
  canManage?: boolean;
};

export type LoginRequest = { email: string; password: string };
export type LoginResponse = {
  user: AuthUser;
  idToken: string;
  refreshToken: string;
  expiresIn: string;
};

export type SignupRequest = {
  email: string;
  password: string;
  displayName?: string;
};

export type SignupResponse = {
  user: AuthUser;
  customToken: string;
};

export type CreateTodoRequest = {
  title: string;
  description: string;
  assignees: string[];
  status?: TodoStatus;
};

export type UpdateTodoRequest = Partial<CreateTodoRequest>;
