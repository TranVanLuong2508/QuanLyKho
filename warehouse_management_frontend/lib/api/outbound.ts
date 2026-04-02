import apiClient from './client';
import { OutboundTransaction } from '../types';

export const outboundApi = {
  getAll: async (filters?: {
    warehouseId?: string;
    destinationType?: 'SALE' | 'PRODUCTION' | 'TRANSFER';
    productId?: string;
    startDate?: string;
    endDate?: string;
    createdById?: string;
  }): Promise<OutboundTransaction[]> => {
    const response = await apiClient.get('/outbound', {
      params: filters,
    });
    return response.data;
  },

  getById: async (id: string): Promise<OutboundTransaction> => {
    const response = await apiClient.get(`/outbound/${id}`);
    return response.data;
  },

  create: async (data: {
    warehouseId: string;
    destinationType: 'SALE' | 'PRODUCTION' | 'TRANSFER';
    destinationId?: string;
    notes?: string;
    items: Array<{
      productId: string;
      quantity: number;
      unitPrice: number;
    }>;
  }): Promise<OutboundTransaction> => {
    const response = await apiClient.post('/outbound', data);
    return response.data;
  },

  getByWarehouse: async (
    warehouseId: string,
  ): Promise<OutboundTransaction[]> => {
    const response = await apiClient.get('/outbound', {
      params: { warehouseId },
    });
    return response.data;
  },

  getByDateRange: async (
    startDate: string,
    endDate: string,
  ): Promise<OutboundTransaction[]> => {
    const response = await apiClient.get('/outbound', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getByDestinationType: async (
    destinationType: 'SALE' | 'PRODUCTION' | 'TRANSFER',
  ): Promise<OutboundTransaction[]> => {
    const response = await apiClient.get('/outbound', {
      params: { destinationType },
    });
    return response.data;
  },
};
