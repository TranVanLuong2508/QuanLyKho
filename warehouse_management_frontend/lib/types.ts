export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface User {
    id: string;
    email: string;
    name: string;
    role: 'WAREHOUSE_STAFF' | 'WAREHOUSE_MANAGER' | 'BUSINESS_MANAGER';
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}

export interface Warehouse {
    id: string;
    code: string;
    name: string;
    address: string;
    status: 'ACTIVE' | 'INACTIVE';
    createdAt: string;
    updatedAt: string;
}

export interface Product {
    id: string;
    sku: string;
    name: string;
    brand: string;
    size: string;
    color: string;
    category: string;
    unit: string;
    price: number;
    description?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Supplier {
    id: string;
    code: string;
    name: string;
    contactPerson: string;
    phone: string;
    email?: string;
    address: string;
    type?: 'SUPPLIER' | 'DISTRIBUTOR' | 'SHIPPING_PARTNER';
    createdAt: string;
    updatedAt: string;
}

export interface Stock {
    id: string;
    warehouseId: string;
    productId: string;
    quantity: number;
    minThreshold: number;
    maxThreshold: number;
    updatedAt: string;
    warehouse: Warehouse;
    product: Product;
    alerts?: StockAlert[];
}

export interface StockAlert {
    id: string;
    stockId: string;
    alertType: 'LOW_STOCK' | 'HIGH_STOCK';
    isResolved: boolean;
    createdAt: string;
    resolvedAt?: string;
}

export interface InboundItem {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    product?: Product;
}

export interface InboundTransaction {
    id: string;
    warehouseId: string;

    // Source type: from supplier or from another warehouse
    sourceType: 'SUPPLIER' | 'TRANSFER';

    // For supplier source
    supplierId?: string;
    supplier?: Supplier;

    // For transfer source (from another warehouse)
    sourceWarehouseId?: string;
    sourceWarehouse?: Warehouse;

    transactionDate: string;
    totalAmount: number;
    notes?: string;
    items?: InboundItem[];
    warehouse?: Warehouse;
    createdBy?: User;
}

export interface OutboundItem {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    product?: Product;
}

export interface OutboundTransaction {
    id: string;
    warehouseId: string;
    destinationType: 'SALE' | 'PRODUCTION' | 'TRANSFER';
    destinationId?: string;
    transactionDate: string;
    totalAmount: number;
    notes?: string;
    items?: OutboundItem[];
    warehouse?: Warehouse;
    createdBy?: User;
}
