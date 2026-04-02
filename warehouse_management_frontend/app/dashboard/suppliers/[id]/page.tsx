'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { suppliersApi, inboundApi } from '@/lib/api';
import { Supplier, InboundTransaction } from '@/lib/types';
import {
    ArrowLeft,
    TruckIcon,
    MapPin,
    Phone,
    Mail,
    Calendar,
    Package,
    Warehouse,
    Filter,
    X,
    Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export default function SupplierDetailPage() {
    const params = useParams();
    const router = useRouter();
    const supplierId = params.id as string;

    const [supplier, setSupplier] = useState<Supplier | null>(null);
    const [transactions, setTransactions] = useState<InboundTransaction[]>([]);
    const [filteredTransactions, setFilteredTransactions] = useState<
        InboundTransaction[]
    >([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        warehouseId: '',
        productSku: '',
    });

    useEffect(() => {
        if (supplierId) {
            fetchData();
        }
    }, [supplierId]);

    useEffect(() => {
        applyFilters();
    }, [transactions, filters]);

    const fetchData = async () => {
        try {
            const [supplierData, allTransactions] = await Promise.all([
                suppliersApi.getById(supplierId),
                inboundApi.getAll(),
            ]);

            setSupplier(supplierData);
            // Filter transactions for this supplier
            const supplierTransactions = allTransactions.filter(
                (t) => t.supplierId === supplierId,
            );
            setTransactions(supplierTransactions);
        } catch (error) {
            console.error('Error fetching supplier details:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...transactions];

        // Filter by date range
        if (filters.startDate) {
            filtered = filtered.filter(
                (t) =>
                    new Date(t.transactionDate) >= new Date(filters.startDate + 'T00:00:00'),
            );
        }
        if (filters.endDate) {
            filtered = filtered.filter(
                (t) =>
                    new Date(t.transactionDate) <= new Date(filters.endDate + 'T23:59:59'),
            );
        }

        // Filter by warehouse (destination)
        if (filters.warehouseId) {
            filtered = filtered.filter((t) => t.warehouseId === filters.warehouseId);
        }

        // Filter by product SKU
        if (filters.productSku) {
            filtered = filtered.filter((t) =>
                t.items?.some((item) =>
                    item.product?.sku
                        ?.toLowerCase()
                        .includes(filters.productSku.toLowerCase()),
                ),
            );
        }

        setFilteredTransactions(filtered);
    };

    const clearFilters = () => {
        setFilters({
            startDate: '',
            endDate: '',
            warehouseId: '',
            productSku: '',
        });
    };

    const uniqueWarehouses = Array.from(
        new Set(transactions.map((t) => t.warehouse).filter(Boolean)),
    );

    const totalProducts = transactions.reduce(
        (sum, t) => sum + (t.items?.length || 0),
        0,
    );
    const totalValue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        );
    }

    if (!supplier) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">Không tìm thấy nhà cung cấp</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <TruckIcon className="w-6 h-6" />
                            {supplier.name}
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">Mã: {supplier.code}</p>
                    </div>
                </div>
                <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${supplier.type === 'SUPPLIER'
                        ? 'bg-blue-50 text-blue-700'
                        : supplier.type === 'DISTRIBUTOR'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-orange-50 text-orange-700'
                        }`}
                >
                    {supplier.type === 'SUPPLIER'
                        ? 'Nhà cung cấp'
                        : supplier.type === 'DISTRIBUTOR'
                            ? 'Nhà phân phối'
                            : 'Đối tác vận chuyển'}
                </span>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Package className="w-8 h-8 text-blue-600" />
                            <div>
                                <p className="text-sm text-gray-600">Tổng giao dịch</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {transactions.length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Package className="w-8 h-8 text-green-600" />
                            <div>
                                <p className="text-sm text-gray-600">Tổng sản phẩm</p>
                                <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Warehouse className="w-8 h-8 text-purple-600" />
                            <div>
                                <p className="text-sm text-gray-600">Số kho cung cấp</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {uniqueWarehouses.length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <TruckIcon className="w-8 h-8 text-orange-600" />
                            <div>
                                <p className="text-sm text-gray-600">Tổng giá trị</p>
                                <p className="text-xl font-bold text-gray-900">
                                    {(totalValue / 1000000).toFixed(1)}M ₫
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Contact Info */}
            <Card>
                <CardHeader>
                    <CardTitle>Thông tin liên hệ</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 text-gray-700">
                            <Phone className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500">Số điện thoại</p>
                                <p className="font-medium">{supplier.phone || '-'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <Mail className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500">Email</p>
                                <p className="font-medium">{supplier.email || '-'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <MapPin className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500">Địa chỉ</p>
                                <p className="font-medium">{supplier.address || '-'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <TruckIcon className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500">Người liên hệ</p>
                                <p className="font-medium">{supplier.contactPerson || '-'}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="w-5 h-5" />
                            Lọc giao dịch
                        </CardTitle>
                        <Button variant="outline" size="sm" onClick={clearFilters}>
                            <X className="w-4 h-4 mr-2" />
                            Xóa bộ lọc
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate">Từ ngày</Label>
                            <Input
                                id="startDate"
                                type="date"
                                value={filters.startDate}
                                onChange={(e) =>
                                    setFilters({ ...filters, startDate: e.target.value })
                                }
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="endDate">Đến ngày</Label>
                            <Input
                                id="endDate"
                                type="date"
                                value={filters.endDate}
                                onChange={(e) =>
                                    setFilters({ ...filters, endDate: e.target.value })
                                }
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="warehouse">Kho đích đến</Label>
                            <Select
                                value={filters.warehouseId}
                                onValueChange={(value) =>
                                    setFilters({ ...filters, warehouseId: value === 'all' ? '' : value })
                                }
                            >
                                <SelectTrigger id="warehouse">
                                    <SelectValue placeholder="Tất cả kho" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tất cả kho</SelectItem>
                                    {uniqueWarehouses.map((warehouse) => (
                                        <SelectItem key={warehouse!.id} value={warehouse!.id}>
                                            {warehouse!.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="productSku">Mã sản phẩm (SKU)</Label>
                            <Input
                                id="productSku"
                                placeholder="Tìm theo SKU..."
                                value={filters.productSku}
                                onChange={(e) =>
                                    setFilters({ ...filters, productSku: e.target.value })
                                }
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Transactions Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Lịch sử cung cấp ({filteredTransactions.length} giao dịch)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredTransactions.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>Không tìm thấy giao dịch nào</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                            Ngày
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                            Mã GD
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                            Kho đích
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                            Sản phẩm
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                            SL
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">
                                            Tổng tiền
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredTransactions.map((transaction) => (
                                        <tr key={transaction.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    {new Date(
                                                        transaction.transactionDate,
                                                    ).toLocaleDateString('vi-VN')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                                                {transaction.id.substring(0, 8)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Warehouse className="w-4 h-4 text-blue-600" />
                                                    <span className="font-medium text-gray-900">
                                                        {transaction.warehouse?.name || '-'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <div className="space-y-1">
                                                    {transaction.items?.slice(0, 2).map((item, idx) => (
                                                        <div key={idx} className="text-gray-700">
                                                            • {item.product?.name} ({item.product?.sku})
                                                        </div>
                                                    ))}
                                                    {(transaction.items?.length || 0) > 2 && (
                                                        <div className="text-xs text-gray-500">
                                                            +{(transaction.items?.length || 0) - 2} sản phẩm khác
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                                                {transaction.items?.reduce(
                                                    (sum, item) => sum + item.quantity,
                                                    0,
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                                                {transaction.totalAmount.toLocaleString('vi-VN')} ₫
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
