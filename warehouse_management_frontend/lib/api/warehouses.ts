import apiClient from './client';
import { Warehouse } from '../types';

export const warehousesApi = {
  getAll: async (): Promise<Warehouse[]> => {
    const response = await apiClient.get('/warehouses');
    return response.data;
  },

  getById: async (id: string): Promise<Warehouse> => {
    const response = await apiClient.get(`/warehouses/${id}`);
    return response.data;
  },

  create: async (
    data: Omit<Warehouse, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Warehouse> => {
    const response = await apiClient.post('/warehouses', data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<Omit<Warehouse, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Warehouse> => {
    const response = await apiClient.patch(`/warehouses/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/warehouses/${id}`);
  },
};
