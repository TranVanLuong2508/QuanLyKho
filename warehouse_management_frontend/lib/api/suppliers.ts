import apiClient from './client';
import { Supplier } from '../types';

export const suppliersApi = {
  getAll: async (): Promise<Supplier[]> => {
    const response = await apiClient.get('/suppliers');
    return response.data;
  },

  getById: async (id: string): Promise<Supplier> => {
    const response = await apiClient.get(`/suppliers/${id}`);
    return response.data;
  },

  create: async (
    data: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Supplier> => {
    const response = await apiClient.post('/suppliers', data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Supplier> => {
    const response = await apiClient.patch(`/suppliers/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/suppliers/${id}`);
  },
};
