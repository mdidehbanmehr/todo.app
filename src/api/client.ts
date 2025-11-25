import axios, { type AxiosRequestHeaders } from 'axios';
import { env } from '../env';
import { getIdToken } from '../utils/auth-storage';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
});

apiClient.interceptors.request.use((config) => {
  const token = getIdToken();
  if (token) {
    config.headers = {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`,
    } as AxiosRequestHeaders;
  }
  return config;
});
