import apiClient from './client';

export interface SupplyChainLog {
    id: string;
    productId: string;
    fromEntity: string;
    toEntity: string;
    quantity: number;
    timestamp: string;
    product?: {
        id: string;
        name: string;
        sku: string;
        brand: string;
    };
    supplier?: {
        id: string;
        name: string;
        code: string;
    };
}

export const supplyChainApi = {
    getAll: async (productId?: string): Promise<SupplyChainLog[]> => {
        const params = productId ? `?productId=${productId}` : '';
        const response = await apiClient.get(`/supply-chain${params}`);
        return response.data;
    },

    getProductTimeline: async (productId: string): Promise<SupplyChainLog[]> => {
        const response = await apiClient.get(
            `/supply-chain/product/${productId}/timeline`,
        );
        return response.data;
    },

    getStatistics: async (): Promise<any> => {
        const response = await apiClient.get('/supply-chain/statistics');
        return response.data;
    },
};
