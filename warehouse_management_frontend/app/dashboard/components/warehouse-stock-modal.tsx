'use client';

import { useEffect, useState } from 'react';
import { stockApi } from '@/lib/api';
import { Stock } from '@/lib/types';
import { Loader2, X, Package, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface WarehouseStockModalProps {
    open: boolean;
    onClose: () => void;
    warehouseId: string;
    warehouseName: string;
}

export function WarehouseStockModal({
    open,
    onClose,
    warehouseId,
    warehouseName,
}: WarehouseStockModalProps) {
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && warehouseId) {
            fetchStocks();
        }
    }, [open, warehouseId]);

    const fetchStocks = async () => {
        setLoading(true);
        try {
            const response = await stockApi.getAll();
            // Filter by warehouse
            const warehouseStocks = response.filter(
                (s) => s.warehouseId === warehouseId,
            );
            setStocks(warehouseStocks);
        } catch (error) {
            console.error('Error fetching warehouse stocks:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStockStatus = (stock: Stock) => {
        if (stock.quantity < stock.minThreshold) {
            return { label: 'Thấp', color: 'text-yellow-600 bg-yellow-50' };
        } else if (stock.quantity > stock.maxThreshold) {
            return { label: 'Cao', color: 'text-red-600 bg-red-50' };
        }
        return { label: 'Bình thường', color: 'text-green-600 bg-green-50' };
    };

    const totalValue = stocks.reduce(
        (sum, s) => sum + s.quantity * (s.product?.price || 0),
        0,
    );

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[98vw] h-[98vh] max-w-none overflow-hidden flex flex-col p-6">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Package className="w-6 h-6" />
                        Tồn kho tại {warehouseName}
                    </DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto">
                        {/* Summary Stats */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                                <p className="text-sm text-blue-700 font-medium">
                                    Tổng sản phẩm
                                </p>
                                <p className="text-2xl font-bold text-blue-900">
                                    {stocks.length}
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
                                <p className="text-sm text-green-700 font-medium">
                                    Tổng số lượng
                                </p>
                                <p className="text-2xl font-bold text-green-900">
                                    {stocks.reduce((sum, s) => sum + s.quantity, 0)}
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
                                <p className="text-sm text-purple-700 font-medium">
                                    Giá trị tồn kho
                                </p>
                                <p className="text-2xl font-bold text-purple-900">
                                    {(totalValue / 1000000).toFixed(1)}M ₫
                                </p>
                            </div>
                        </div>

                        {/* Stock Table */}
                        {stocks.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p>Chưa có sản phẩm tồn kho tại kho này</p>
                            </div>
                        ) : (
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                {/* Horizontal scroll wrapper */}
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    Sản phẩm
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    SKU
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    Số lượng
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    Ngưỡng
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    Đơn giá
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    Giá trị
                                                </th>
                                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                                    Trạng thái
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {stocks.map((stock) => {
                                                const status = getStockStatus(stock);
                                                const value = stock.quantity * (stock.product?.price || 0);

                                                return (
                                                    <tr key={stock.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="min-w-[200px]">
                                                                <p className="font-medium text-gray-900">
                                                                    {stock.product?.name || '-'}
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    {stock.product?.brand} - {stock.product?.category}
                                                                </p>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                            {stock.product?.sku || '-'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                                                            <span className="font-semibold text-gray-900">
                                                                {stock.quantity}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                                                            <div className="text-xs">
                                                                <div>Min: {stock.minThreshold}</div>
                                                                <div>Max: {stock.maxThreshold}</div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                                                            {stock.product?.price.toLocaleString('vi-VN')} ₫
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                                                            {value.toLocaleString('vi-VN')} ₫
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                                            <span
                                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color}`}
                                                            >
                                                                {(stock.quantity < stock.minThreshold ||
                                                                    stock.quantity > stock.maxThreshold) && (
                                                                        <AlertTriangle className="w-3 h-3" />
                                                                    )}
                                                                {status.label}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex justify-end pt-4 border-t mt-4">
                    <Button variant="outline" onClick={onClose}>
                        <X className="w-4 h-4 mr-2" />
                        Đóng
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
