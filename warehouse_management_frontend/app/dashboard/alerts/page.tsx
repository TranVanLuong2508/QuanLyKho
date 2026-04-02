'use client';

import { useEffect, useState } from 'react';
import { alertsApi } from '@/lib/api';
import type { Alert } from '@/lib/api/alerts';
import {
    AlertTriangle,
    CheckCircle2,
    Filter,
    Loader2,
    Package,
    Warehouse,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('active');

    useEffect(() => {
        fetchAlerts();
    }, [filter]);

    const fetchAlerts = async () => {
        try {
            setLoading(true);
            const isResolved =
                filter === 'all' ? undefined : filter === 'resolved';
            const data = await alertsApi.getAll({ isResolved });
            setAlerts(data);
        } catch (error) {
            console.error('Error fetching alerts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleResolve = async (id: string) => {
        try {
            await alertsApi.resolve(id);
            await fetchAlerts();
        } catch (error) {
            console.error('Error resolving alert:', error);
            alert('Không thể giải quyết cảnh báo');
        }
    };

    const getAlertIcon = (type: string) => {
        return type === 'LOW_STOCK' ? (
            <AlertTriangle className="w-5 h-5 text-orange-500" />
        ) : (
            <Package className="w-5 h-5 text-red-500" />
        );
    };

    const getAlertMessage = (alert: Alert) => {
        if (!alert.stock) return 'Không có thông tin chi tiết';

        const { product, warehouse, quantity, minThreshold, maxThreshold } =
            alert.stock;

        if (alert.alertType === 'LOW_STOCK') {
            return `Sản phẩm "${product.name}" tại kho "${warehouse.name}" đang thấp hơn ngưỡng tối thiểu (${quantity}/${minThreshold})`;
        } else {
            return `Sản phẩm "${product.name}" tại kho "${warehouse.name}" đang vượt ngưỡng tối đa (${quantity}/${maxThreshold})`;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        );
    }

    const activeAlerts = alerts.filter((a) => !a.isResolved);
    const resolvedAlerts = alerts.filter((a) => a.isResolved);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Cảnh báo tồn kho</h1>
                <p className="text-sm text-gray-600 mt-1">
                    Theo dõi và quản lý cảnh báo tồn kho thấp/cao
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">
                                    Cảnh báo hoạt động
                                </p>
                                <p className="text-3xl font-bold text-orange-600">
                                    {activeAlerts.length}
                                </p>
                            </div>
                            <div className="bg-orange-100 p-3 rounded-lg">
                                <AlertTriangle className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">
                                    Đã giải quyết
                                </p>
                                <p className="text-3xl font-bold text-green-600">
                                    {resolvedAlerts.length}
                                </p>
                            </div>
                            <div className="bg-green-100 p-3 rounded-lg">
                                <CheckCircle2 className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">
                                    Tổng cảnh báo
                                </p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {alerts.length}
                                </p>
                            </div>
                            <div className="bg-blue-100 p-3 rounded-lg">
                                <Filter className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 border-b border-gray-200">
                <button
                    onClick={() => setFilter('active')}
                    className={`px-4 py-2 font-medium border-b-2 transition-colors ${filter === 'active'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                >
                    Hoạt động ({activeAlerts.length})
                </button>
                <button
                    onClick={() => setFilter('resolved')}
                    className={`px-4 py-2 font-medium border-b-2 transition-colors ${filter === 'resolved'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                >
                    Đã giải quyết ({resolvedAlerts.length})
                </button>
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 font-medium border-b-2 transition-colors ${filter === 'all'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                >
                    Tất cả ({alerts.length})
                </button>
            </div>

            {/* Alerts List */}
            <div className="space-y-4">
                {alerts.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 text-center text-gray-500">
                            <Filter className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                            <p>Không có cảnh báo nào</p>
                        </CardContent>
                    </Card>
                ) : (
                    alerts.map((alert) => (
                        <Card
                            key={alert.id}
                            className={
                                alert.isResolved ? 'opacity-60' : 'border-l-4 border-l-orange-500'
                            }
                        >
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                        {getAlertIcon(alert.alertType)}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${alert.alertType === 'LOW_STOCK'
                                                            ? 'bg-orange-100 text-orange-700'
                                                            : 'bg-red-100 text-red-700'
                                                        }`}
                                                >
                                                    {alert.alertType === 'LOW_STOCK'
                                                        ? 'Tồn kho thấp'
                                                        : 'Tồn kho cao'}
                                                </span>
                                                {alert.isResolved && (
                                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                        Đã giải quyết
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-900 mb-2">
                                                {getAlertMessage(alert)}
                                            </p>
                                            {alert.stock && (
                                                <div className="flex items-center gap-4 text-xs text-gray-600">
                                                    <span className="flex items-center gap-1">
                                                        <Package className="w-3 h-3" />
                                                        SKU: {alert.stock.product.sku}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Warehouse className="w-3 h-3" />
                                                        {alert.stock.warehouse.code}
                                                    </span>
                                                </div>
                                            )}
                                            <p className="text-xs text-gray-500 mt-2">
                                                Tạo lúc:{' '}
                                                {new Date(alert.createdAt).toLocaleString('vi-VN')}
                                                {alert.resolvedAt && (
                                                    <>
                                                        {' • '}
                                                        Giải quyết lúc:{' '}
                                                        {new Date(alert.resolvedAt).toLocaleString('vi-VN')}
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    {!alert.isResolved && (
                                        <Button
                                            onClick={() => handleResolve(alert.id)}
                                            variant="outline"
                                            size="sm"
                                            className="shrink-0"
                                        >
                                            <CheckCircle2 className="w-4 h-4 mr-2" />
                                            Giải quyết
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
