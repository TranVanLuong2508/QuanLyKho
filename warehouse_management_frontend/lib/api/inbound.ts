import apiClient from './client';
import { InboundTransaction } from '../types';

export const inboundApi = {
  getAll: async (): Promise<InboundTransaction[]> => {
    const response = await apiClient.get('/inbound');
    return response.data;
  },

  getById: async (id: string): Promise<InboundTransaction> => {
    const response = await apiClient.get(`/inbound/${id}`);
    return response.data;
  },

  create: async (data: {
    warehouseId: string;
    sourceType: 'SUPPLIER' | 'TRANSFER';
    supplierId?: string;
    sourceWarehouseId?: string;
    notes?: string;
    items: Array<{
      productId: string;
      quantity: number;
      unitPrice: number;
    }>;
  }): Promise<InboundTransaction> => {
    const response = await apiClient.post('/inbound', data);
    return response.data;
  },

  getByWarehouse: async (
    warehouseId: string,
  ): Promise<InboundTransaction[]> => {
    const response = await apiClient.get(`/inbound/warehouse/${warehouseId}`);
    return response.data;
  },

  getByDateRange: async (
    startDate: string,
    endDate: string,
  ): Promise<InboundTransaction[]> => {
    const response = await apiClient.get('/inbound/date-range', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getBySourceType: async (
    sourceType: 'SUPPLIER' | 'TRANSFER',
  ): Promise<InboundTransaction[]> => {
    const response = await apiClient.get('/inbound/source-type', {
      params: { sourceType },
    });
    return response.data;
  },

  getHistory: async (filters?: {
    sourceType?: 'SUPPLIER' | 'TRANSFER';
    warehouseId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<InboundTransaction[]> => {
    const response = await apiClient.get('/inbound/history', {
      params: filters,
    });
    return response.data;
  },
};
