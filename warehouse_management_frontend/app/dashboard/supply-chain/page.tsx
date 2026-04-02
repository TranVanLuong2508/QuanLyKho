'use client';

import { useEffect, useState } from 'react';
import { supplyChainApi, productsApi } from '@/lib/api';
import type { SupplyChainLog } from '@/lib/api/supply-chain';
import {
  TruckIcon,
  ArrowRight,
  Warehouse,
  Package,
  Loader2,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SupplyChainPage() {
  const [logs, setLogs] = useState<SupplyChainLog[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      fetchProductTimeline(selectedProduct);
    } else {
      fetchData();
    }
  }, [selectedProduct]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsData, productsData, statsData] = await Promise.all([
        supplyChainApi.getAll(),
        productsApi.getAll(),
        supplyChainApi.getStatistics(),
      ]);
      setLogs(logsData);
      setProducts(productsData);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching supply chain data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductTimeline = async (productId: string) => {
    try {
      setLoading(true);
      const timeline = await supplyChainApi.getProductTimeline(productId);
      setLogs(timeline);
    } catch (error) {
      console.error('Error fetching product timeline:', error);
    } finally {
      setLoading(false);
    }
  };

  const parseEntity = (entity: string) => {
    const [type, id] = entity.split(':');
    return { type, id };
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'supplier':
        return <TruckIcon className="w-5 h-5 text-blue-500" />;
      case 'warehouse':
        return <Warehouse className="w-5 h-5 text-green-500" />;
      case 'transfer':
        return <Warehouse className="w-5 h-5 text-purple-500" />;
      case 'customer':
        return <Package className="w-5 h-5 text-purple-500" />;
      case 'sale':
        return <Package className="w-5 h-5 text-orange-500" />;
      case 'production':
        return <Package className="w-5 h-5 text-indigo-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getEntityLabel = (type: string) => {
    switch (type) {
      case 'supplier':
        return 'Nhà cung cấp';
      case 'warehouse':
        return 'Kho';
      case 'transfer':
        return 'Chuyển kho';
      case 'customer':
        return 'Khách hàng';
      case 'sale':
        return 'Bán hàng';
      case 'production':
        return 'Sản xuất';
      default:
        return type;
    }
  };

  if (loading && logs.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Chuỗi cung ứng</h1>
        <p className="text-sm text-gray-600 mt-1">
          Theo dõi luồng hàng hóa trong chuỗi cung ứng
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Tổng giao dịch
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.totalTransactions || logs.length}
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg">
                  <TruckIcon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Sản phẩm theo dõi
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.totalProducts || products.length}
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-lg">
                  <Package className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Tổng số lượng
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {logs
                      .reduce((sum, log) => sum + log.quantity, 0)
                      .toLocaleString()}
                  </p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Warehouse className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Product Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Search className="w-5 h-5 text-gray-400" />
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả sản phẩm</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku}) - {product.brand}
                </option>
              ))}
            </select>
            {selectedProduct && (
              <button
                onClick={() => setSelectedProduct('')}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
              >
                Xóa lọc
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Supply Chain Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử luân chuyển</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <TruckIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>Chưa có dữ liệu chuỗi cung ứng</p>
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => {
                const fromEntity = parseEntity(log.fromEntity);
                const toEntity = parseEntity(log.toEntity);

                return (
                  <div
                    key={log.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {/* From Entity */}
                    <div className="flex items-center gap-3 flex-1">
                      {getEntityIcon(fromEntity.type)}
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {getEntityLabel(fromEntity.type)}
                        </p>
                        <p className="text-xs text-gray-600">
                          {fromEntity.type === 'supplier'
                            ? log.supplier?.name ||
                              fromEntity.id.substring(0, 8)
                            : log.fromWarehouse?.name ||
                              fromEntity.id.substring(0, 8)}
                        </p>
                      </div>
                    </div>

                    {/* Arrow */}
                    <ArrowRight className="w-6 h-6 text-gray-400 shrink-0" />

                    {/* To Entity */}
                    <div className="flex items-center gap-3 flex-1">
                      {getEntityIcon(toEntity.type)}
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {getEntityLabel(toEntity.type)}
                        </p>
                        <p className="text-xs text-gray-600">
                          {toEntity.type === 'warehouse'
                            ? log.toWarehouse?.name ||
                              toEntity.id.substring(0, 8)
                            : toEntity.type === 'transfer'
                              ? log.toWarehouse?.name || 'Chuyển kho'
                              : toEntity.id.substring(0, 8)}
                        </p>
                      </div>
                    </div>

                    {/* Product & Quantity */}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {log.product?.name || 'N/A'}
                      </p>
                      <p className="text-xs text-gray-600">
                        SKU: {log.product?.sku || 'N/A'}
                      </p>
                    </div>

                    {/* Quantity */}
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-600">
                        {log.quantity.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-600">đơn vị</p>
                    </div>

                    {/* Timestamp */}
                    <div className="text-right shrink-0 w-32">
                      <p className="text-xs text-gray-600">
                        {new Date(log.timestamp).toLocaleDateString('vi-VN')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(log.timestamp).toLocaleTimeString('vi-VN')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
