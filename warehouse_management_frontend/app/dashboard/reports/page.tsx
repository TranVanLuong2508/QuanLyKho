'use client';

import { useEffect, useState } from 'react';
import { reportsApi } from '@/lib/api';
import {
  exportToExcel,
  exportToCSV,
  exportToPDF,
  formatReportData,
} from '@/lib/export-utils';
import {
  BarChart3,
  TrendingUp,
  Package,
  Warehouse,
  Calendar,
  Loader2,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  FileDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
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

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'trends'
  >('overview');
  const [loading, setLoading] = useState(true);
  const [stockByWarehouse, setStockByWarehouse] = useState<any[]>([]);
  const [stockByCategory, setStockByCategory] = useState<any[]>([]);
  const [fastMoving, setFastMoving] = useState<any[]>([]);
  const [slowMoving, setSlowMoving] = useState<any[]>([]);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [stockTrend, setStockTrend] = useState<any>(null);
  const [trendMonths, setTrendMonths] = useState(6);
  const [loadingTrend, setLoadingTrend] = useState(false);

  useEffect(() => {
    fetchReportData();
  }, []);

  useEffect(() => {
    if (activeTab === 'trends' && !stockTrend) {
      fetchStockTrend();
    }
  }, [activeTab]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showExportMenu &&
        !(event.target as Element).closest('.export-menu-container')
      ) {
        setShowExportMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showExportMenu]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [warehouse, category, fast, slow] = await Promise.all([
        reportsApi.getStockByWarehouse(),
        reportsApi.getStockByCategory(),
        reportsApi.getFastMovingProducts(10),
        reportsApi.getSlowMovingProducts(10),
      ]);
      setStockByWarehouse(warehouse);
      setStockByCategory(category);
      setFastMoving(fast);
      setSlowMoving(slow);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStockTrend = async () => {
    try {
      setLoadingTrend(true);
      const trend = await reportsApi.getStockTrend(trendMonths);
      setStockTrend(trend);
    } catch (error) {
      console.error('Error fetching stock trend:', error);
    } finally {
      setLoadingTrend(false);
    }
  };

  const handleMonthsChange = (months: number) => {
    setTrendMonths(months);
    setStockTrend(null);
    reportsApi.getStockTrend(months).then(setStockTrend);
  };

  const handleExportExcel = () => {
    try {
      if (activeTab === 'overview') {
        exportToExcel(
          [
            {
              sheetName: 'Tồn Kho Theo Kho',
              data: formatReportData.stockByWarehouse(stockByWarehouse),
            },
            {
              sheetName: 'Tồn Kho Theo Danh Mục',
              data: formatReportData.stockByCategory(stockByCategory),
            },
          ],
          'Bao_Cao_Tong_Quan',
        );
      } else if (activeTab === 'products') {
        exportToExcel(
          [
            {
              sheetName: 'Sản Phẩm Bán Chạy',
              data: formatReportData.fastMovingProducts(fastMoving),
            },
            {
              sheetName: 'Sản Phẩm Chậm Luân Chuyển',
              data: formatReportData.slowMovingProducts(slowMoving),
            },
          ],
          'Bao_Cao_San_Pham',
        );
      } else if (activeTab === 'trends' && stockTrend) {
        exportToExcel(
          [
            {
              sheetName: 'Xu Hướng Tồn Kho',
              data: formatReportData.stockTrend(stockTrend),
            },
          ],
          'Bao_Cao_Xu_Huong',
        );
      }
      setShowExportMenu(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Xuất báo cáo thất bại!');
    }
  };

  const handleExportCSV = () => {
    try {
      if (activeTab === 'overview') {
        // Export first sheet only for CSV
        exportToCSV(
          formatReportData.stockByWarehouse(stockByWarehouse),
          'Bao_Cao_Ton_Kho_Theo_Kho',
        );
      } else if (activeTab === 'products') {
        exportToCSV(
          formatReportData.fastMovingProducts(fastMoving),
          'Bao_Cao_San_Pham_Ban_Chay',
        );
      } else if (activeTab === 'trends' && stockTrend) {
        exportToCSV(
          formatReportData.stockTrend(stockTrend),
          'Bao_Cao_Xu_Huong',
        );
      }
      setShowExportMenu(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Xuất báo cáo thất bại!');
    }
  };

  const handleExportPDF = () => {
    try {
      if (activeTab === 'overview') {
        exportToPDF(
          [
            {
              sheetName: 'Tồn Kho Theo Kho',
              data: formatReportData.stockByWarehouse(stockByWarehouse),
            },
            {
              sheetName: 'Tồn Kho Theo Danh Mục',
              data: formatReportData.stockByCategory(stockByCategory),
            },
          ],
          'Bao_Cao_Tong_Quan',
          'Báo Cáo Tổng Quan Tồn Kho',
        );
      } else if (activeTab === 'products') {
        exportToPDF(
          [
            {
              sheetName: 'Sản Phẩm Bán Chạy',
              data: formatReportData.fastMovingProducts(fastMoving),
            },
            {
              sheetName: 'Sản Phẩm Chậm Luân Chuyển',
              data: formatReportData.slowMovingProducts(slowMoving),
            },
          ],
          'Bao_Cao_San_Pham',
          'Báo Cáo Phân Tích Sản Phẩm',
        );
      } else if (activeTab === 'trends' && stockTrend) {
        exportToPDF(
          [
            {
              sheetName: 'Xu Hướng Tồn Kho',
              data: formatReportData.stockTrend(stockTrend),
            },
          ],
          'Bao_Cao_Xu_Huong',
          'Báo Cáo Phân Tích Xu Hướng',
        );
      }
      setShowExportMenu(false);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Xuất báo cáo thất bại!');
    }
  };

  const COLORS = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4',
    '#84cc16',
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Báo cáo & Phân tích
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Thống kê và phân tích dữ liệu kho hàng
          </p>
        </div>
        <div className="relative export-menu-container">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={activeTab === 'trends' && !stockTrend}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Download className="w-4 h-4" />
            Xuất báo cáo
            <ChevronDown className="w-4 h-4" />
          </button>
          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-10">
              <button
                onClick={handleExportExcel}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors text-left border-b border-gray-100"
              >
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Xuất Excel
                  </p>
                  <p className="text-xs text-gray-500">.xlsx file</p>
                </div>
              </button>
              <button
                onClick={handleExportPDF}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors text-left border-b border-gray-100"
              >
                <FileDown className="w-4 h-4 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Xuất PDF</p>
                  <p className="text-xs text-gray-500">.pdf file</p>
                </div>
              </button>
              <button
                onClick={handleExportCSV}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors text-left"
              >
                <FileText className="w-4 h-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Xuất CSV</p>
                  <p className="text-xs text-gray-500">.csv file</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <BarChart3 className="w-4 h-4 inline mr-2" />
          Tổng quan tồn kho
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'products'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Package className="w-4 h-4 inline mr-2" />
          Phân tích sản phẩm
        </button>
        <button
          onClick={() => setActiveTab('trends')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'trends'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <TrendingUp className="w-4 h-4 inline mr-2" />
          Xu hướng
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stock by Warehouse */}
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
                  <Bar
                    dataKey="totalQuantity"
                    fill="#3b82f6"
                    name="Tổng số lượng"
                  />
                  <Bar
                    dataKey="totalProducts"
                    fill="#10b981"
                    name="Số sản phẩm"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Stock by Category */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Tồn kho theo danh mục
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stockByCategory}
                      dataKey="quantity"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={(entry) => entry.name}
                    >
                      {stockByCategory.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {stockByCategory.map((cat, index) => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded"
                          style={{
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                        <span className="font-medium text-gray-900">
                          {cat.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {cat.quantity.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-600">
                          {cat.products} sản phẩm
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Fast Moving Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <TrendingUp className="w-5 h-5" />
                Top sản phẩm bán chạy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {fastMoving.map((item, index) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between p-4 bg-green-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.product.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {item.product.brand} - {item.product.category}
                        </p>
                        <p className="text-xs text-gray-500">
                          SKU: {item.product.sku}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">
                        {item.totalSold.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">Đã bán</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Slow Moving Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <Package className="w-5 h-5" />
                Sản phẩm chậm luân chuyển
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {slowMoving.map((item, index) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between p-4 bg-orange-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.product.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {item.product.brand} - {item.product.category}
                        </p>
                        <p className="text-xs text-gray-500">
                          SKU: {item.product.sku}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        Tồn:{' '}
                        <span className="font-bold">{item.totalStock}</span>
                      </p>
                      <p className="text-sm text-gray-600">
                        Bán: <span className="font-bold">{item.totalSold}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Trends Tab */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          {/* Filter Options */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700">
                    Khoảng thời gian:
                  </label>
                  <div className="flex gap-2">
                    {[3, 6, 12].map((months) => (
                      <button
                        key={months}
                        onClick={() => handleMonthsChange(months)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          trendMonths === months
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {months} tháng
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {loadingTrend ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : stockTrend ? (
            <>
              {/* Analysis Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">
                        TB Nhập/Tháng
                      </p>
                      <p className="text-2xl font-bold text-blue-600">
                        {stockTrend.analysis?.avgInbound?.toLocaleString(
                          'vi-VN',
                        ) || 0}{' '}
                        ₫
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">
                        TB Xuất/Tháng
                      </p>
                      <p className="text-2xl font-bold text-green-600">
                        {stockTrend.analysis?.avgOutbound?.toLocaleString(
                          'vi-VN',
                        ) || 0}{' '}
                        ₫
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">
                        Giá Trị Tồn Kho
                      </p>
                      <p className="text-2xl font-bold text-purple-600">
                        {stockTrend.analysis?.totalStockValue?.toLocaleString(
                          'vi-VN',
                        ) || 0}{' '}
                        ₫
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">
                        Tỷ Lệ Luân Chuyển
                      </p>
                      <p className="text-2xl font-bold text-orange-600">
                        {stockTrend.analysis?.turnoverRate || 0}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Trend Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Biểu Đồ Xu Hướng Nhập - Xuất
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={stockTrend.trends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) =>
                          `${(value / 1000000).toFixed(1)}M`
                        }
                      />
                      <Tooltip
                        formatter={(value: any) =>
                          `${value.toLocaleString('vi-VN')} ₫`
                        }
                        labelStyle={{ color: '#000' }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="inboundAmount"
                        name="Nhập hàng"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="outboundAmount"
                        name="Xuất hàng"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Transaction Count Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Số Lượng Giao Dịch
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={stockTrend.trends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip labelStyle={{ color: '#000' }} />
                      <Legend />
                      <Bar
                        dataKey="inboundCount"
                        name="Số lần nhập"
                        fill="#3b82f6"
                      />
                      <Bar
                        dataKey="outboundCount"
                        name="Số lần xuất"
                        fill="#10b981"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Recommendations */}
              {stockTrend.recommendations &&
                stockTrend.recommendations.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Đề Xuất Kế Hoạch
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {stockTrend.recommendations.map(
                          (rec: string, index: number) => (
                            <div
                              key={index}
                              className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg"
                            >
                              <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                              <p className="text-sm text-gray-800">{rec}</p>
                            </div>
                          ),
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>Không có dữ liệu xu hướng</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
