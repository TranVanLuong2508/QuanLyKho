import apiClient from './client';

export interface StockReport {
  warehouse: string;
  totalProducts: number;
  totalQuantity: number;
  lowStockItems: number;
}

export interface TransactionReport {
  period: string;
  inbound: {
    count: number;
    totalAmount: number;
  };
  outbound: {
    count: number;
    totalAmount: number;
  };
}

export const reportsApi = {
  getStockReport: async (warehouseId?: string): Promise<StockReport[]> => {
    const response = await apiClient.get('/reports/stock', {
      params: warehouseId ? { warehouseId } : undefined,
    });
    return response.data;
  },

  getTransactionReport: async (
    startDate: string,
    endDate: string,
    warehouseId?: string,
  ): Promise<TransactionReport> => {
    const response = await apiClient.get('/reports/transactions', {
      params: { startDate, endDate, warehouseId },
    });
    return response.data;
  },

  getInventoryValue: async (
    warehouseId?: string,
  ): Promise<{ totalValue: number; items: any[] }> => {
    const response = await apiClient.get('/reports/inventory-value', {
      params: warehouseId ? { warehouseId } : undefined,
    });
    return response.data;
  },

  getStockByWarehouse: async (): Promise<any[]> => {
    const response = await apiClient.get('/reports/stock-by-warehouse');
    return response.data;
  },

  getStockByCategory: async (): Promise<any[]> => {
    const response = await apiClient.get('/reports/stock-by-category');
    return response.data;
  },

  getFastMovingProducts: async (limit: number = 10): Promise<any[]> => {
    const response = await apiClient.get('/reports/fast-moving-products', {
      params: { limit },
    });
    return response.data;
  },

  getSlowMovingProducts: async (limit: number = 10): Promise<any[]> => {
    const response = await apiClient.get('/reports/slow-moving-products', {
      params: { limit },
    });
    return response.data;
  },

  // Báo cáo nhập-xuất-tồn theo thời gian
  getInventoryMovement: async (
    startDate: string,
    endDate: string,
    warehouseId?: string,
  ): Promise<any> => {
    const response = await apiClient.get('/reports/inventory-movement', {
      params: { startDate, endDate, warehouseId },
    });
    return response.data;
  },

  // Báo cáo tồn kho chi tiết theo kho và nhóm hàng
  getDetailedStock: async (
    warehouseId?: string,
    category?: string,
  ): Promise<any> => {
    const response = await apiClient.get('/reports/detailed-stock', {
      params: { warehouseId, category },
    });
    return response.data;
  },

  // Phân tích xu hướng tồn kho
  getStockTrend: async (months: number = 6): Promise<any> => {
    const response = await apiClient.get('/reports/stock-trend', {
      params: { months },
    });
    return response.data;
  },

  // Hàng bán chạy chi tiết
  getFastMovingDetailed: async (
    limit: number = 10,
    startDate?: string,
    endDate?: string,
  ): Promise<any[]> => {
    const response = await apiClient.get('/reports/fast-moving-detailed', {
      params: { limit, startDate, endDate },
    });
    return response.data;
  },

  // Hàng chậm luân chuyển chi tiết
  getSlowMovingDetailed: async (
    limit: number = 10,
    daysThreshold: number = 90,
  ): Promise<any[]> => {
    const response = await apiClient.get('/reports/slow-moving-detailed', {
      params: { limit, daysThreshold },
    });
    return response.data;
  },
};
