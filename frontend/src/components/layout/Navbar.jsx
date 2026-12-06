import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Menu, X, User, CalendarCheck, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors pb-0.5 ${
      isActive
        ? 'text-[#1B4332] border-b-2 border-[#C85A32]'
        : 'text-[#4A5D52] hover:text-[#14261C]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#E4DCCE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-full bg-[#1B4332] text-[#FAF7F2] flex items-center justify-center group-hover:bg-[#C85A32] transition-colors">
            <Compass className="w-5 h-5" />
          </span>
          <div className="leading-none">
            <span className="font-display text-xl font-semibold text-[#14261C] tracking-tight">
              VietWander
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-[#7B8C82] mt-0.5">
              Curated Journeys
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>Trang chủ</NavLink>
          <NavLink to="/tours" className={navLinkClass}>Khám phá Tour</NavLink>
          {user && (
            <>
              <NavLink to="/my-bookings" className={navLinkClass}>Đơn của tôi</NavLink>
              <NavLink to="/profile" className={navLinkClass}>Hồ sơ</NavLink>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>Quản trị</NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!user ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-[#14261C] hover:text-[#C85A32] transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium rounded-full bg-[#1B4332] text-[#FAF7F2] hover:bg-[#122E22] transition-colors"
              >
                Đăng ký
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <NotificationBell />
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F2ECE1] border border-[#E4DCCE] hover:border-[#1B4332] transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-[#1B4332] text-[#FAF7F2] text-xs font-semibold flex items-center justify-center">
                  {(user.fullName || user.email || 'U')[0].toUpperCase()}
                </span>
                <span className="text-sm font-medium text-[#14261C] max-w-[130px] truncate">
                  {user.fullName || user.email}
                </span>
                {user.role === 'ADMIN' && (
                  <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-[#C85A32] text-white">
                    Admin
                  </span>
                )}
              </Link>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2 rounded-full text-[#4A5D52] hover:text-[#C85A32] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-[#14261C] hover:bg-[#F2ECE1] cursor-pointer"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#E4DCCE] bg-[#FAF7F2] px-4 py-4 flex flex-col gap-3">
          <Link to="/" onClick={() => setOpen(false)} className="text-sm font-medium py-1">Trang chủ</Link>
          <Link to="/tours" onClick={() => setOpen(false)} className="text-sm font-medium py-1">Khám phá Tour</Link>
          {user && (
            <>
              <Link to="/my-bookings" onClick={() => setOpen(false)} className="text-sm font-medium py-1 flex items-center gap-2">
                <CalendarCheck className="w-4 h-4" /> Đơn của tôi
              </Link>
              <Link to="/profile" onClick={() => setOpen(false)} className="text-sm font-medium py-1 flex items-center gap-2">
                <User className="w-4 h-4" /> Hồ sơ cá nhân
              </Link>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" onClick={() => setOpen(false)} className="text-sm font-medium py-1 text-[#C85A32] flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" /> Trang Quản trị
            </Link>
          )}
          <div className="pt-2 border-t border-[#E4DCCE] flex gap-2">
            {!user ? (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center py-2 rounded-lg border border-[#1B4332] text-sm font-medium">
                  Đăng nhập
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center py-2 rounded-lg bg-[#1B4332] text-[#FAF7F2] text-sm font-medium">
                  Đăng ký
                </Link>
              </>
            ) : (
              <button onClick={handleLogout} className="w-full py-2 rounded-lg bg-[#F2ECE1] text-[#991B1B] text-sm font-medium cursor-pointer">
                Đăng xuất ({user.fullName})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

