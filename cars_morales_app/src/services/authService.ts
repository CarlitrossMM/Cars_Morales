import api from './api';
import { UserData } from '../context/AuthContext';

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
};
