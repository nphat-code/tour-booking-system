import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import AdminLayout from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import {
  formatVND,
  formatDate,
  getErrorMessage,
  BOOKING_STATUS_META,
  PAYMENT_STATUS_META,
} from '../../utils/format';

const FILTERS = [
  { key: '', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ xác nhận' },
  { key: 'CONFIRMED', label: 'Đã xác nhận' },
  { key: 'COMPLETED', label: 'Hoàn thành' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

export default function ManageBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    axiosClient
      .get('/bookings', { params: filter ? { status: filter } : {} })
      .then((res) => setBookings(Array.isArray(res) ? res : []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const updateBooking = async (id, payload, msg) => {
    try {
      await axiosClient.put(`/bookings/${id}/status`, payload);
      toast.success(msg);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout
      title="Quản lý Đơn đặt tour"
      subtitle="Duyệt đơn, xác nhận thanh toán và theo dõi trạng thái hành trình"
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              filter === f.key
                ? 'bg-[#1B4332] text-white'
                : 'bg-white border border-[#E4DCCE] text-[#4A5D52] hover:border-[#1B4332]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E4DCCE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F2ECE1] text-[#4A5D52] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Mã đơn</th>
                <th className="px-4 py-3.5">Tour & Ngày đi</th>
                <th className="px-4 py-3.5">Khách hàng</th>
                <th className="px-4 py-3.5">Tổng tiền</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Cập nhật nhanh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-[#7B8C82]">Đang tải...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-[#7B8C82]">Không có đơn đặt tour nào.</td></tr>
              ) : (
                bookings.map((b) => {
                  const st = BOOKING_STATUS_META[b.status] || { label: b.status, cls: '' };
                  const pst = PAYMENT_STATUS_META[b.paymentStatus] || { label: b.paymentStatus, cls: '' };
                  return (
                    <tr key={b.id} className="hover:bg-[#FAF7F2]">
                      <td className="px-4 py-3.5 font-mono-num text-xs font-semibold text-[#1B4332]">
                        {b.bookingCode}
                        <div className="text-[11px] font-normal text-[#7B8C82]">{formatDate(b.createdAt)}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#14261C] max-w-xs truncate">{b.tourTitle}</div>
                        <div className="text-xs text-[#7B8C82]">
                          Khởi hành: {formatDate(b.tourStartDate)} · {b.numAdults + b.numChildren} khách
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#14261C]">{b.contactName}</div>
                        <div className="text-xs text-[#7B8C82]">{b.contactPhone}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono-num font-semibold text-[#C85A32]">
                        {formatVND(b.totalPrice)}
                      </td>
                      <td className="px-4 py-3.5 space-y-1">
                        <div>
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${st.cls}`}>{st.label}</span>
                        </div>
                        <div>
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${pst.cls}`}>{pst.label}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        {b.status === 'PENDING' && (
                          <button
                            onClick={() => updateBooking(b.id, { status: 'CONFIRMED' }, 'Đã duyệt đơn')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1B4332] text-white text-xs font-medium hover:bg-[#122E22] cursor-pointer"
                          >
                            Duyệt
                          </button>
                        )}
                        {b.paymentStatus === 'UNPAID' && b.status !== 'CANCELLED' && (
                          <button
                            onClick={() => updateBooking(b.id, { paymentStatus: 'PAID' }, 'Đã xác nhận thanh toán')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F2ECE1] text-[#14261C] text-xs font-medium hover:bg-[#E4DCCE] cursor-pointer"
                          >
                            Đã thu tiền
                          </button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button
                            onClick={() => updateBooking(b.id, { status: 'COMPLETED', paymentStatus: 'PAID' }, 'Đã hoàn thành tour')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#075985] text-white text-xs font-medium cursor-pointer"
                          >
                            Hoàn thành
                          </button>
                        )}
                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                          <button
                            onClick={() => updateBooking(b.id, { status: 'CANCELLED' }, 'Đã hủy đơn')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FEE2E2] text-[#991B1B] text-xs font-medium cursor-pointer"
                          >
                            Hủy
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

