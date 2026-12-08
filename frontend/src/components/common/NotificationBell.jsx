import React, { useEffect, useState, useRef } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { formatDate } from '../../utils/format';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const fetchNotifications = () => {
    axiosClient
      .get('/notifications/my')
      .then((res) => {
        setItems(res?.items || []);
        setUnreadCount(res?.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchNotifications, 500);
    return () => clearTimeout(t);
  }, [location.pathname]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) fetchNotifications();
  };

  const handleRead = async (n) => {
    if (!n.isRead) {
      await axiosClient.put(`/notifications/${n.id}/read`).catch(() => {});
      fetchNotifications();
    }
    setOpen(false);
    navigate('/my-bookings');
  };

  const handleReadAll = async () => {
    await axiosClient.put('/notifications/read-all').catch(() => {});
    fetchNotifications();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleToggle}
        title="Thông báo"
        className="relative p-2 rounded-full text-[#4A5D52] hover:text-[#14261C] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C85A32] text-white text-[10px] font-mono-num font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#E4DCCE] shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF7F2]">
            <span className="text-sm font-semibold text-[#14261C]">Thông báo ({unreadCount} mới)</span>
            {unreadCount > 0 && (
              <button
                onClick={handleReadAll}
                className="text-xs font-medium text-[#1B4332] hover:text-[#C85A32] inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Đọc tất cả
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#EFE8DC]">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#7B8C82]">Chưa có thông báo nào.</div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleRead(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-[#FAF7F2] transition-colors cursor-pointer ${
                    n.isRead ? 'opacity-70' : 'bg-[#FFFBF5]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[#14261C]">{n.title}</span>
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#C85A32] mt-1 shrink-0" />}
                  </div>
                  <p className="text-xs text-[#4A5D52] mt-1 leading-relaxed">{n.message}</p>
                  <div className="text-[10px] font-mono-num text-[#7B8C82] mt-1.5">{formatDate(n.createdAt)}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

