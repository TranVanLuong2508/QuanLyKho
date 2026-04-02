'use client';

import { useEffect, useState } from 'react';
import { warehousesApi } from '@/lib/api';
import type { Warehouse } from '@/lib/types';
import { Plus, Edit, MapPin, Trash2, Package } from 'lucide-react';
import { WarehouseModal } from '@/components/modals/warehouse-modal';
import { WarehouseStockModal } from '../components/warehouse-stock-modal';

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(
    null,
  );
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(
    null,
  );

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      const data = await warehousesApi.getAll();
      setWarehouses(data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa kho này?')) {
      try {
        await warehousesApi.delete(id);
        await fetchWarehouses();
      } catch (error) {
        console.error('Error deleting warehouse:', error);
        alert('Không thể xóa kho');
      }
    }
  };

  const handleViewStock = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setShowStockModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý kho hàng</h1>
        <button
          onClick={() => {
            setEditingWarehouse(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Thêm kho
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses.map((warehouse) => (
          <div
            key={warehouse.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {warehouse.name}
                </h3>
                <p className="text-sm text-gray-500">{warehouse.code}</p>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${warehouse.status === 'ACTIVE'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-gray-50 text-gray-700'
                  }`}
              >
                {warehouse.status === 'ACTIVE'
                  ? 'Hoạt động'
                  : 'Không hoạt động'}
              </span>
            </div>

            <div className="flex items-start gap-2 text-sm text-gray-600 mb-4">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{warehouse.address}</span>
            </div>

            <div className="pt-4 border-t border-gray-200 flex gap-2">
              <button
                onClick={() => handleViewStock(warehouse)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-sm"
              >
                <Package className="w-4 h-4" />
                Xem tồn kho
              </button>
              <button
                onClick={() => {
                  setEditingWarehouse(warehouse);
                  setShowModal(true);
                }}
                className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(warehouse.id)}
                className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {warehouses.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Chưa có kho hàng nào
        </div>
      )}

      <WarehouseModal
        open={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingWarehouse(null);
        }}
        warehouse={editingWarehouse}
        onSuccess={() => {
          setShowModal(false);
          setEditingWarehouse(null);
          fetchWarehouses();
        }}
      />

      {selectedWarehouse && (
        <WarehouseStockModal
          open={showStockModal}
          onClose={() => {
            setShowStockModal(false);
            setSelectedWarehouse(null);
          }}
          warehouseId={selectedWarehouse.id}
          warehouseName={selectedWarehouse.name}
        />
      )}
    </div>
  );
}
