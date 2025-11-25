import { apiClient } from './client';
import type {
  LoginRequest,
  LoginResponse,
  SignupRequest,
  SignupResponse,
  UserProfile,
} from './types';

export const login = async (body: LoginRequest) => {
  const { data } = await apiClient.post<LoginResponse>('/users/login', body);
  return data;
};

export const signup = async (body: SignupRequest) => {
  const { data } = await apiClient.post<SignupResponse>('/users/signup', body);
  return data;
};

export const listUsers = async () => {
  const { data } = await apiClient.get<UserProfile[]>('/users');
  return data;
};
