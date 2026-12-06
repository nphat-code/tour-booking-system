import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  Map,
  MapPin,
  CalendarCheck,
  Users,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/tours', label: 'Quản lý Tour', icon: Map },
  { to: '/admin/destinations', label: 'Điểm đến', icon: MapPin },
  { to: '/admin/bookings', label: 'Đơn đặt tour', icon: CalendarCheck },
  { to: '/admin/users', label: 'Người dùng', icon: Users },
];

export default function AdminLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-[#FAF7F2]">
      <aside className="w-64 shrink-0 bg-[#14261C] text-[#E4DCCE] flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="px-6 py-6 border-b border-[#1F3A2B]">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#C85A32] text-white flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </span>
              <div>
                <div className="font-display text-lg font-semibold text-[#FAF7F2] leading-tight">VietWander</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#B68A4A]">Admin Console</div>
              </div>
            </Link>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#C85A32] text-white'
                      : 'text-[#B7C4BC] hover:bg-[#1B4332] hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#1F3A2B] space-y-2">
          <div className="px-3 py-2 text-xs text-[#7B8C82]">
            Đăng nhập: <span className="text-[#FAF7F2] font-medium block truncate">{user?.fullName || user?.email}</span>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-[#B7C4BC] hover:bg-[#1B4332] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Về trang khách hàng
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-[#FCA5A5] hover:bg-[#2A1B1B] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Đăng xuất
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="bg-[#FAF7F2]/90 backdrop-blur border-b border-[#E4DCCE] px-8 py-5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#14261C]">{title}</h1>
            {subtitle && <p className="text-sm text-[#4A5D52] mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}

