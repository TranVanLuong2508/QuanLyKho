import apiClient from './client';
import { Stock } from '../types';

export const stockApi = {
  getAll: async (): Promise<Stock[]> => {
    const response = await apiClient.get('/stock');
    return response.data;
  },

  getByWarehouse: async (warehouseId: string): Promise<Stock[]> => {
    const response = await apiClient.get('/stock/warehouse', {
      params: { warehouseId },
    });
    return response.data;
  },

  getByProduct: async (productId: string): Promise<Stock[]> => {
    const response = await apiClient.get('/stock/product', {
      params: { productId },
    });
    return response.data;
  },

  getLowStock: async (): Promise<Stock[]> => {
    const response = await apiClient.get('/stock/low-stock');
    return response.data;
  },

  update: async (
    id: string,
    data: { quantity?: number; minThreshold?: number; maxThreshold?: number },
  ): Promise<Stock> => {
    const response = await apiClient.patch(`/stock/${id}`, data);
    return response.data;
  },
};
