import api from './api';
import { UserData } from '../context/AuthContext';

export interface AdminUserPayload {
  name: string;
  email: string;
  password?: string;
  role: 'ADMIN' | 'MECHANIC' | 'CLIENT';
}

export const authService = {
  login: async (email: string, password: string): Promise<UserData> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (name: string, email: string, password: string): Promise<UserData> => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  getUsers: async (): Promise<UserData[]> => {
    const response = await api.get('/auth/users');
    return response.data;
  },

  adminGetUsers: async (requesterId: number): Promise<UserData[]> => {
    const response = await api.get(`/admin/users?requesterId=${requesterId}`);
    return response.data;
  },

  adminCreateUser: async (requesterId: number, payload: AdminUserPayload): Promise<UserData> => {
    const response = await api.post(`/admin/users?requesterId=${requesterId}`, payload);
    return response.data;
  },

  adminUpdateUser: async (
    requesterId: number,
    userId: number,
    payload: AdminUserPayload
  ): Promise<UserData> => {
    const response = await api.put(`/admin/users/${userId}?requesterId=${requesterId}`, payload);
    return response.data;
  },

  adminDeleteUser: async (requesterId: number, userId: number): Promise<void> => {
    await api.delete(`/admin/users/${userId}?requesterId=${requesterId}`);
  },
};
