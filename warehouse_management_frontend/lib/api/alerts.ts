import apiClient from './client';

export interface Alert {
    id: string;
    stockId: string;
    alertType: 'LOW_STOCK' | 'HIGH_STOCK';
    isResolved: boolean;
    createdAt: string;
    resolvedAt: string | null;
    stock?: {
        id: string;
        quantity: number;
        minThreshold: number;
        maxThreshold: number;
        warehouse: {
            id: string;
            name: string;
            code: string;
        };
        product: {
            id: string;
            name: string;
            sku: string;
            brand: string;
        };
    };
}

export const alertsApi = {
    getAll: async (params?: {
        isResolved?: boolean;
        alertType?: string;
    }): Promise<Alert[]> => {
        const queryParams = new URLSearchParams();
        if (params?.isResolved !== undefined) {
            queryParams.append('isResolved', String(params.isResolved));
        }
        if (params?.alertType) {
            queryParams.append('alertType', params.alertType);
        }
        const response = await apiClient.get(
            `/alerts${queryParams.toString() ? `?${queryParams.toString()}` : ''}`,
        );
        return response.data;
    },

    resolve: async (id: string): Promise<Alert> => {
        const response = await apiClient.patch(`/alerts/${id}/resolve`);
        return response.data;
    },

    getActiveCount: async (): Promise<{ count: number }> => {
        const response = await apiClient.get('/alerts/count/active');
        return response.data;
    },
};
