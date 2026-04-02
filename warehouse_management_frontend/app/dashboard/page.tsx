'use client';

import { useEffect, useState } from 'react';
import apiClient from '../../lib/api/client';
import { reportsApi } from '@/lib/api';
import {
  Package,
  Warehouse,
  TruckIcon,
  Bell,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface DashboardStats {
  totalProducts: number;
  totalWarehouses: number;
  totalSuppliers: number;
  totalStock: number;
  activeAlerts: number;
  inboundToday: number;
  outboundToday: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [stockByWarehouse, setStockByWarehouse] = useState<any[]>([]);
  const [stockByCategory, setStockByCategory] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsData, warehouseData, categoryData] = await Promise.all([
        apiClient.get('/reports/dashboard'),
        reportsApi.getStockByWarehouse(),
        reportsApi.getStockByCategory(),
      ]);
      setStats(statsData.data);
      setStockByWarehouse(warehouseData);
      setStockByCategory(categoryData);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Tổng sản phẩm',
      value: stats?.totalProducts || 0,
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      title: 'Tổng kho',
      value: stats?.totalWarehouses || 0,
      icon: Warehouse,
      color: 'bg-green-500',
    },
    {
      title: 'Nhà cung cấp',
      value: stats?.totalSuppliers || 0,
      icon: TruckIcon,
      color: 'bg-purple-500',
    },
    {
      title: 'Tổng tồn kho',
      value: stats?.totalStock || 0,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
    {
      title: 'Cảnh báo',
      value: stats?.activeAlerts || 0,
      icon: Bell,
      color: 'bg-red-500',
    },
    {
      title: 'Nhập hôm nay',
      value: stats?.inboundToday || 0,
      icon: ArrowDownToLine,
      color: 'bg-cyan-500',
    },
    {
      title: 'Xuất hôm nay',
      value: stats?.outboundToday || 0,
      icon: ArrowUpFromLine,
      color: 'bg-indigo-500',
    },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-600 mt-1">Tổng quan hệ thống quản lý kho</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {card.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`${card.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock by Warehouse Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Warehouse className="w-5 h-5" />
              Tồn kho theo kho
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stockByWarehouse}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="warehouse.name"
                  tick={{ fontSize: 12 }}
                  angle={-15}
                  textAnchor="end"
                  height={60}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalQuantity" fill="#3b82f6" name="Số lượng" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stock by Category Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Tồn kho theo danh mục
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stockByCategory}
                  dataKey="quantity"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={(entry) => entry.name}
                >
                  {stockByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* System Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin hệ thống</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Hệ thống</p>
              <p className="text-base font-semibold text-gray-900">
                Quản lý Kho & Chuỗi Cung Ứng
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Phiên bản</p>
              <p className="text-base font-semibold text-gray-900">1.0.0</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Trạng thái</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <p className="text-base font-semibold text-green-600">Hoạt động</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
