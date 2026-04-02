'use client';

import { useAuth } from '@/context/auth-context';
import { LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function Header() {
    const { user, logout } = useAuth();

    const getRoleName = (role: string) => {
        switch (role) {
            case 'BUSINESS_MANAGER':
                return 'Quản lý doanh nghiệp';
            case 'WAREHOUSE_MANAGER':
                return 'Quản lý kho';
            case 'WAREHOUSE_STAFF':
                return 'Nhân viên kho';
            default:
                return role;
        }
    };

    return (
        <header className="bg-white border-b border-blue-100 px-6 py-4 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Chào mừng, <span className="text-blue-600">{user?.name}</span>
                    </h2>
                    <Badge variant="secondary" className="mt-1 bg-blue-50 text-blue-700 border-blue-200">
                        {user?.role && getRoleName(user.role)}
                    </Badge>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg border border-blue-100">
                        <User className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-gray-700">{user?.email}</span>
                    </div>

                    <Button
                        onClick={logout}
                        variant="outline"
                        size="sm"
                        className="gap-2 border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                    >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                    </Button>
                </div>
            </div>
        </header>
    );
}
