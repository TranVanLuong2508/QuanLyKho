'use client';

import { useEffect, useState } from 'react';
import { outboundApi } from '@/lib/api';
import { productsApi } from '@/lib/api/products';
import { warehousesApi } from '@/lib/api/warehouses';
import { OutboundTransaction, Product, Warehouse } from '@/lib/types';
import { Plus, Loader2, Eye, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { OutboundModal } from '../components/outbound-modal';

export default function OutboundPage() {
  const [transactions, setTransactions] = useState<OutboundTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<OutboundTransaction | null>(null);

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState({
    warehouseId: '',
    destinationType: '',
    productId: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchTransactions();
    fetchWarehouses();
    fetchProducts();
  }, []);

  const fetchTransactions = async (appliedFilters?: any) => {
    try {
      setLoading(true);
      const filterParams: any = {};
      const filtersToUse = appliedFilters || filters;

      if (filtersToUse.warehouseId)
        filterParams.warehouseId = filtersToUse.warehouseId;
      if (filtersToUse.destinationType)
        filterParams.destinationType = filtersToUse.destinationType;
      if (filtersToUse.productId)
        filterParams.productId = filtersToUse.productId;
      if (filtersToUse.startDate)
        filterParams.startDate = filtersToUse.startDate;
      if (filtersToUse.endDate) filterParams.endDate = filtersToUse.endDate;

      const data = await outboundApi.getAll(filterParams);
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching outbound transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const data = await warehousesApi.getAll();
      setWarehouses(data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const data = await productsApi.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleApplyFilters = () => {
    fetchTransactions(filters);
  };

  const handleResetFilters = () => {
    const resetFilters = {
      warehouseId: '',
      destinationType: '',
      productId: '',
      startDate: '',
      endDate: '',
    };
    setFilters(resetFilters);
    fetchTransactions(resetFilters);
  };

  const hasActiveFilters = Object.values(filters).some((value) => value !== '');

  const getDestinationTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      SALE: 'Bán hàng',
      PRODUCTION: 'Sản xuất',
      TRANSFER: 'Chuyển kho',
    };
    return labels[type] || type;
  };

  const getDestinationTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      SALE: 'bg-green-100 text-green-700',
      PRODUCTION: 'bg-blue-100 text-blue-700',
      TRANSFER: 'bg-purple-100 text-purple-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Giao dịch xuất kho
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Quản lý các phiếu xuất hàng khỏi kho
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className={hasActiveFilters ? 'border-blue-500 text-blue-600' : ''}
          >
            <Filter className="w-4 h-4 mr-2" />
            Lọc
            {hasActiveFilters && (
              <span className="ml-2 bg-blue-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                {Object.values(filters).filter((v) => v !== '').length}
              </span>
            )}
          </Button>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo phiếu xuất
          </Button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kho hàng
                </label>
                <select
                  value={filters.warehouseId}
                  onChange={(e) =>
                    setFilters({ ...filters, warehouseId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tất cả kho</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại xuất
                </label>
                <select
                  value={filters.destinationType}
                  onChange={(e) =>
                    setFilters({ ...filters, destinationType: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tất cả loại</option>
                  <option value="SALE">Bán hàng</option>
                  <option value="PRODUCTION">Sản xuất</option>
                  <option value="TRANSFER">Chuyển kho</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sản phẩm
                </label>
                <select
                  value={filters.productId}
                  onChange={(e) =>
                    setFilters({ ...filters, productId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tất cả sản phẩm</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    setFilters({ ...filters, startDate: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    setFilters({ ...filters, endDate: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleResetFilters}>
                <X className="w-4 h-4 mr-2" />
                Xóa bộ lọc
              </Button>
              <Button onClick={handleApplyFilters}>
                <Filter className="w-4 h-4 mr-2" />
                Áp dụng
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {transactions.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            <p>Chưa có giao dịch xuất kho nào</p>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Mã GD
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Ngày
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Kho
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Loại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Số lượng SP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tổng tiền
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Ghi chú
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{tx.id.substring(0, 8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(tx.transactionDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {tx.warehouse?.name || tx.warehouseId.substring(0, 8)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getDestinationTypeBadge(tx.destinationType)}`}
                      >
                        {getDestinationTypeLabel(tx.destinationType)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {tx.items?.length || 0} sản phẩm
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {tx.totalAmount.toLocaleString('vi-VN')} ₫
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {tx.notes || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => setSelectedTransaction(tx)}
                        className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Xem
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OutboundModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => {
          setShowModal(false);
          fetchTransactions();
        }}
      />

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                Chi tiết phiếu xuất #{selectedTransaction.id.substring(0, 8)}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Kho</p>
                  <p className="font-medium text-gray-900">
                    {selectedTransaction.warehouse?.name ||
                      selectedTransaction.warehouseId}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Loại xuất</p>
                  <p className="font-medium text-gray-900">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getDestinationTypeBadge(selectedTransaction.destinationType)}`}
                    >
                      {getDestinationTypeLabel(
                        selectedTransaction.destinationType,
                      )}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Ngày giao dịch</p>
                  <p className="font-medium text-gray-900">
                    {new Date(
                      selectedTransaction.transactionDate,
                    ).toLocaleString('vi-VN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tổng tiền</p>
                  <p className="font-medium text-gray-900">
                    {selectedTransaction.totalAmount.toLocaleString('vi-VN')} ₫
                  </p>
                </div>
              </div>

              {selectedTransaction.notes && (
                <div>
                  <p className="text-sm text-gray-600">Ghi chú</p>
                  <p className="font-medium text-gray-900">
                    {selectedTransaction.notes}
                  </p>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">
                  Danh sách sản phẩm
                </h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                          Sản phẩm
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                          Số lượng
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                          Đơn giá
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                          Thành tiền
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedTransaction.items?.map((item: any) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {item.product?.name || item.productId}
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900">
                            {item.unitPrice.toLocaleString('vi-VN')} ₫
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                            {(item.quantity * item.unitPrice).toLocaleString(
                              'vi-VN',
                            )}{' '}
                            ₫
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end">
              <Button
                variant="outline"
                onClick={() => setSelectedTransaction(null)}
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
