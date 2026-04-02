'use client';

import { useEffect, useState } from 'react';
import {
  inboundApi,
  warehousesApi,
  suppliersApi,
  productsApi,
} from '@/lib/api';
import { Warehouse, Supplier, Product } from '@/lib/types';
import { Plus, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface InboundModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function InboundModal({ open, onClose, onSuccess }: InboundModalProps) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sourceType, setSourceType] = useState<'SUPPLIER' | 'TRANSFER'>('SUPPLIER');
  const [formData, setFormData] = useState({
    warehouseId: '',
    supplierId: '',
    sourceWarehouseId: '',
    notes: '',
  });
  const [items, setItems] = useState<
    Array<{ productId: string; quantity: number; unitPrice: number }>
  >([{ productId: '', quantity: 1, unitPrice: 0 }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [w, s, p] = await Promise.all([
        warehousesApi.getAll(),
        suppliersApi.getAll(),
        productsApi.getAll(),
      ]);
      setWarehouses(w);
      setSuppliers(s);
      setProducts(p);
    };
    fetchData();
  }, []);

  const addItem = () => {
    setItems([...items, { productId: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    // Auto-fill unit price when product is selected
    if (field === 'productId' && value) {
      const selectedProduct = products.find((p) => p.id === value);
      if (selectedProduct) {
        newItems[index].unitPrice = selectedProduct.price;
      }
    }

    setItems(newItems);
  };

  const totalAmount = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await inboundApi.create({
        warehouseId: formData.warehouseId,
        sourceType,
        supplierId: sourceType === 'SUPPLIER' ? formData.supplierId : undefined,
        sourceWarehouseId: sourceType === 'TRANSFER' ? formData.sourceWarehouseId : undefined,
        notes: formData.notes,
        items,
      });
      onSuccess();
    } catch (error) {
      console.error('Error creating inbound transaction:', error);
      alert('Không thể tạo phiếu nhập kho');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tạo phiếu nhập kho</DialogTitle>
          <DialogDescription>
            Nhập thông tin chi tiết về phiếu nhập hàng vào kho
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Source Type Selection */}
          <div className="space-y-2">
            <Label>Nguồn nhập *</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="SUPPLIER"
                  checked={sourceType === 'SUPPLIER'}
                  onChange={(e) => setSourceType(e.target.value as 'SUPPLIER')}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium">Từ nhà cung cấp</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="TRANSFER"
                  checked={sourceType === 'TRANSFER'}
                  onChange={(e) => setSourceType(e.target.value as 'TRANSFER')}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium">Từ kho khác</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="warehouse">Kho đích *</Label>
              <Select
                value={formData.warehouseId}
                onValueChange={(value) =>
                  setFormData({ ...formData, warehouseId: value })
                }
              >
                <SelectTrigger id="warehouse">
                  <SelectValue placeholder="Chọn kho" />
                </SelectTrigger>
                <SelectContent>
                  {warehouses.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {sourceType === 'SUPPLIER' ? (
              <div className="space-y-2">
                <Label htmlFor="supplier">Nhà cung cấp *</Label>
                <Select
                  value={formData.supplierId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, supplierId: value })
                  }
                >
                  <SelectTrigger id="supplier">
                    <SelectValue placeholder="Chọn nhà cung cấp" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="sourceWarehouse">Kho nguồn *</Label>
                <Select
                  value={formData.sourceWarehouseId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, sourceWarehouseId: value })
                  }
                >
                  <SelectTrigger id="sourceWarehouse">
                    <SelectValue placeholder="Chọn kho nguồn" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses
                      .filter((w) => w.id !== formData.warehouseId)
                      .map((w) => (
                        <SelectItem key={w.id} value={w.id}>
                          {w.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Ghi chú</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={2}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Chi tiết sản phẩm</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
              >
                <Plus className="w-4 h-4 mr-1" />
                Thêm sản phẩm
              </Button>
            </div>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <Select
                    value={item.productId}
                    onValueChange={(value) =>
                      updateItem(index, 'productId', value)
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Chọn sản phẩm" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} - {p.sku}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    required
                    min="1"
                    placeholder="Số lượng"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, 'quantity', parseInt(e.target.value))
                    }
                    className="w-24"
                  />
                  <Input
                    type="number"
                    required
                    min="0"
                    placeholder="Đơn giá"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(index, 'unitPrice', parseFloat(e.target.value))
                    }
                    className="w-32"
                  />
                  {items.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t">
            <div className="text-right text-lg font-bold">
              Tổng tiền: {totalAmount.toLocaleString('vi-VN')} ₫
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {loading ? 'Đang tạo...' : 'Tạo phiếu nhập'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
