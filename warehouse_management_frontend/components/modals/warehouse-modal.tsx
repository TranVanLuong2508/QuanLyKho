'use client';

import { useState, useEffect } from 'react';
import { warehousesApi } from '@/lib/api';
import type { Warehouse } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface WarehouseModalProps {
  warehouse: Warehouse | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function WarehouseModal({
  warehouse,
  open,
  onClose,
  onSuccess,
}: WarehouseModalProps) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    address: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });
  const [loading, setLoading] = useState(false);

  // Update form data when warehouse prop changes or modal opens
  useEffect(() => {
    if (open) {
      if (warehouse) {
        // Editing existing warehouse - load data
        setFormData({
          code: warehouse.code,
          name: warehouse.name,
          address: warehouse.address,
          status: warehouse.status,
        });
      } else {
        // Creating new warehouse - reset form
        setFormData({
          code: '',
          name: '',
          address: '',
          status: 'ACTIVE',
        });
      }
    }
  }, [warehouse, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (warehouse) {
        await warehousesApi.update(warehouse.id, formData);
      } else {
        await warehousesApi.create(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Error saving warehouse:', error);
      alert('Không thể lưu kho');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{warehouse ? 'Sửa kho' : 'Thêm kho'}</DialogTitle>
          <DialogDescription>
            {warehouse
              ? 'Cập nhật thông tin kho hàng'
              : 'Nhập thông tin kho hàng mới'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Mã kho *</Label>
            <Input
              id="code"
              required
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Tên kho *</Label>
            <Input
              id="name"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Địa chỉ *</Label>
            <Textarea
              id="address"
              required
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Trạng thái *</Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  status: value as 'ACTIVE' | 'INACTIVE',
                })
              }
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Hoạt động</SelectItem>
                <SelectItem value="INACTIVE">Không hoạt động</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {loading ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
