'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Warehouse,
    Package,
    Users,
    TruckIcon,
    ArrowDownToLine,
    ArrowUpFromLine,
    BarChart3,
    Bell,
    GitBranch,
    Sparkles
} from 'lucide-react';

const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Kho hàng', href: '/dashboard/warehouses', icon: Warehouse },
    { name: 'Sản phẩm (Giày)', href: '/dashboard/products', icon: Package },
    { name: 'Nhà cung cấp', href: '/dashboard/suppliers', icon: TruckIcon },
    { name: 'Nhập kho', href: '/dashboard/inbound', icon: ArrowDownToLine },
    { name: 'Xuất kho', href: '/dashboard/outbound', icon: ArrowUpFromLine },
    { name: 'Tồn kho', href: '/dashboard/stock', icon: BarChart3 },
    { name: 'Báo cáo', href: '/dashboard/reports', icon: Sparkles },
    { name: 'Cảnh báo', href: '/dashboard/alerts', icon: Bell },
    { name: 'Chuỗi cung ứng', href: '/dashboard/supply-chain', icon: GitBranch },
    { name: 'Người dùng', href: '/dashboard/users', icon: Users, adminOnly: true },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="w-64 bg-gradient-to-b from-blue-600 to-blue-700 flex flex-col shadow-xl">
            {/* Logo Section */}
            <div className="p-6 border-b border-blue-500/30">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white">
                            Warehouse MS
                        </h1>
                        <p className="text-xs text-blue-100">Quản lý kho</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-1">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${isActive
                                        ? 'bg-white text-blue-600 shadow-md'
                                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                                        }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-blue-500/30">
                <div className="text-xs text-blue-200 text-center">
                    © 2026 Warehouse MS
                </div>
            </div>
        </div>
    );
}
