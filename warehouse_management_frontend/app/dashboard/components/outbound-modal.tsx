'use client';

import { useEffect, useState } from 'react';
import { outboundApi, warehousesApi, productsApi } from '@/lib/api';
import { Warehouse, Product } from '@/lib/types';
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

interface OutboundModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function OutboundModal({
  open,
  onClose,
  onSuccess,
}: OutboundModalProps) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    warehouseId: '',
    destinationType: 'SALE' as 'SALE' | 'PRODUCTION' | 'TRANSFER',
    destinationId: '',
    notes: '',
  });
  const [items, setItems] = useState<
    Array<{ productId: string; quantity: number; unitPrice: number }>
  >([{ productId: '', quantity: 1, unitPrice: 0 }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [w, p] = await Promise.all([
        warehousesApi.getAll(),
        productsApi.getAll(),
      ]);
      setWarehouses(w);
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
      await outboundApi.create({
        ...formData,
        items,
      });
      onSuccess();
    } catch (error) {
      console.error('Error creating outbound transaction:', error);
      alert('Không thể tạo phiếu xuất kho');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tạo phiếu xuất kho</DialogTitle>
          <DialogDescription>
            Nhập thông tin chi tiết về phiếu xuất hàng khỏi kho
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="warehouse">Kho *</Label>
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
            <div className="space-y-2">
              <Label htmlFor="destinationType">Loại xuất kho *</Label>
              <Select
                value={formData.destinationType}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    destinationType: value as any,
                  })
                }
              >
                <SelectTrigger id="destinationType">
                  <SelectValue placeholder="Chọn loại xuất" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SALE">Bán hàng</SelectItem>
                  <SelectItem value="PRODUCTION">Sản xuất</SelectItem>
                  <SelectItem value="TRANSFER">Chuyển kho</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="destinationId">Mã đích đến</Label>
              <Input
                id="destinationId"
                type="text"
                value={formData.destinationId}
                onChange={(e) =>
                  setFormData({ ...formData, destinationId: e.target.value })
                }
                placeholder="CUSTOMER-001"
              />
            </div>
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
              {loading ? 'Đang tạo...' : 'Tạo phiếu xuất'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
