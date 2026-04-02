'use client';

import { useEffect, useState } from 'react';
import { inboundApi, warehousesApi, suppliersApi } from '@/lib/api';
import { InboundTransaction, Warehouse, Supplier } from '@/lib/types';
import { Plus, Loader2, Eye, Filter, Building2, Package2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InboundModal } from '../components/inbound-modal';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function InboundPage() {
  const [transactions, setTransactions] = useState<InboundTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<InboundTransaction[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<InboundTransaction | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'history'>('list');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'SUPPLIER' | 'TRANSFER'>('ALL');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('ALL');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('ALL');

  useEffect(() => {
    fetchTransactions();
    fetchFilterData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [transactions, sourceFilter, selectedSupplierId, selectedWarehouseId]);

  const fetchTransactions = async () => {
    try {
      const data = await inboundApi.getAll();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching inbound transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterData = async () => {
    try {
      const [w, s] = await Promise.all([
        warehousesApi.getAll(),
        suppliersApi.getAll(),
      ]);
      setWarehouses(w);
      setSuppliers(s);
    } catch (error) {
      console.error('Error fetching filter data:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    // Filter by source type
    if (sourceFilter !== 'ALL') {
      filtered = filtered.filter((tx) => tx.sourceType === sourceFilter);
    }

    // Filter by specific supplier
    if (sourceFilter === 'SUPPLIER' && selectedSupplierId !== 'ALL') {
      filtered = filtered.filter((tx) => tx.supplierId === selectedSupplierId);
    }

    // Filter by specific source warehouse
    if (sourceFilter === 'TRANSFER' && selectedWarehouseId !== 'ALL') {
      filtered = filtered.filter((tx) => tx.sourceWarehouseId === selectedWarehouseId);
    }

    setFilteredTransactions(filtered);
  };

  // Reset specific filters when source type changes
  const handleSourceFilterChange = (value: 'ALL' | 'SUPPLIER' | 'TRANSFER') => {
    setSourceFilter(value);
    setSelectedSupplierId('ALL');
    setSelectedWarehouseId('ALL');
  };

  const getSourceDisplay = (tx: InboundTransaction) => {
    if (tx.sourceType === 'SUPPLIER') {
      return {
        icon: <Building2 className="w-4 h-4 text-blue-600" />,
        text: tx.supplier?.name || 'N/A',
        badge: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    } else {
      return {
        icon: <Package2 className="w-4 h-4 text-green-600" />,
        text: tx.sourceWarehouse?.name || 'N/A',
        badge: 'bg-green-50 text-green-700 border-green-200',
      };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quản lý nhập kho
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Theo dõi các đợt nhập hàng và lịch sử nhập kho
          </p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tạo phiếu nhập
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab === 'list'
            ? 'border-blue-600 text-blue-600'
            : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
        >
          Danh sách phiếu nhập
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab === 'history'
            ? 'border-blue-600 text-blue-600'
            : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
        >
          Lịch sử nhập kho
        </button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <Filter className="w-5 h-5 text-gray-400" />

            {/* Source Type Filter */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Nguồn nhập:</label>
              <Select value={sourceFilter} onValueChange={(value: any) => handleSourceFilterChange(value)}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả</SelectItem>
                  <SelectItem value="SUPPLIER">Nhà cung cấp</SelectItem>
                  <SelectItem value="TRANSFER">Từ kho khác</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Conditional: Supplier Filter */}
            {sourceFilter === 'SUPPLIER' && (
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">Nhà cung cấp:</label>
                <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Chọn nhà cung cấp" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả nhà cung cấp</SelectItem>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Conditional: Source Warehouse Filter */}
            {sourceFilter === 'TRANSFER' && (
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">Kho nguồn:</label>
                <Select value={selectedWarehouseId} onValueChange={setSelectedWarehouseId}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Chọn kho nguồn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả kho</SelectItem>
                    {warehouses.map((w) => (
                      <SelectItem key={w.id} value={w.id}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="ml-auto text-sm text-gray-600">
              Tổng: <span className="font-semibold">{filteredTransactions.length}</span> phiếu
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content based on active tab */}
      {activeTab === 'list' ? (
        filteredTransactions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-gray-500">
              <p>Chưa có giao dịch nhập kho nào</p>
            </CardContent>
          </Card>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-blue-50 to-blue-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Mã GD
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Ngày
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Kho đích
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Nguồn nhập
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Số lượng SP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Tổng tiền
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Ghi chú
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-900 uppercase">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((tx) => {
                    const source = getSourceDisplay(tx);
                    return (
                      <tr key={tx.id} className="hover:bg-blue-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{tx.id.substring(0, 8)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(tx.transactionDate).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {tx.warehouse?.name || tx.warehouseId.substring(0, 8)}
                        </td>
                        <td className="px-6 py-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${source.badge}`}>
                            {source.icon}
                            <span className="text-sm font-medium">{source.text}</span>
                          </div>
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
                            className="text-blue-600 hover:text-blue-900 flex items-center gap-1 font-medium"
                          >
                            <Eye className="w-4 h-4" />
                            Xem
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="max-w-md mx-auto space-y-4">
              <div className="text-6xl">📋</div>
              <h3 className="text-lg font-semibold text-gray-900">Lịch sử nhập kho</h3>
              <p className="text-gray-600">
                Tính năng timeline lịch sử nhập kho đang được phát triển
              </p>
              <p className="text-sm text-gray-500">
                Sẽ hiển thị dạng timeline với summary theo ngày, tháng
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <InboundModal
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
                Chi tiết phiếu nhập #{selectedTransaction.id.substring(0, 8)}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Kho đích</p>
                  <p className="font-medium text-gray-900">
                    {selectedTransaction.warehouse?.name ||
                      selectedTransaction.warehouseId}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Nguồn nhập</p>
                  <div className="flex items-center gap-2 mt-1">
                    {getSourceDisplay(selectedTransaction).icon}
                    <p className="font-medium text-gray-900">
                      {getSourceDisplay(selectedTransaction).text}
                    </p>
                  </div>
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
