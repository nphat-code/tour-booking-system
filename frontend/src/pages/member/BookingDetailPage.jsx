import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Users, Phone, Mail, User, CreditCard, XCircle, Star } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import {
  formatVND,
  formatDate,
  resolveImageUrl,
  getErrorMessage,
  BOOKING_STATUS_META,
  PAYMENT_STATUS_META,
  PAYMENT_METHOD_LABELS,
} from '../../utils/format';

export default function BookingDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const load = () => {
    setLoading(true);
    axiosClient
      .get(`/bookings/my/${id}`)
      .then(setBooking)
      .catch((err) => toast.error(getErrorMessage(err, 'Không tìm thấy đơn đặt tour')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn đặt tour này?')) return;
    setCancelling(true);
    try {
      const updated = await axiosClient.put(`/bookings/my/${id}/cancel`);
      setBooking(updated);
      toast.success('Đã hủy đơn đặt tour thành công');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16"><div className="h-96 rounded-3xl bg-[#F2ECE1] animate-pulse" /></div>;
  }

  if (!booking) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center">Không tìm thấy đơn đặt tour.</div>;
  }

  const st = BOOKING_STATUS_META[booking.status] || { label: booking.status, cls: '' };
  const pst = PAYMENT_STATUS_META[booking.paymentStatus] || { label: booking.paymentStatus, cls: '' };
  const canCancel = booking.status === 'PENDING' || booking.status === 'CONFIRMED';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/my-bookings" className="inline-flex items-center gap-2 text-sm text-[#4A5D52] hover:text-[#14261C] mb-6">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách đơn
      </Link>

      <div className="bg-white rounded-3xl border border-[#E4DCCE] overflow-hidden shadow-[0_20px_50px_-30px_rgba(20,38,28,0.28)]">
        {/* Ticket Header */}
        <div className="bg-[#14261C] text-[#FAF7F2] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-[#B68A4A]">Phiếu xác nhận đặt tour</div>
            <div className="font-mono-num text-2xl sm:text-3xl font-semibold mt-1">{booking.bookingCode}</div>
            <div className="text-xs text-[#B7C4BC] mt-1">Ngày đặt: {formatDate(booking.createdAt)}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${st.cls}`}>{st.label}</span>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${pst.cls}`}>{pst.label}</span>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Tour Info */}
          <div className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-[#EFE8DC]">
            <img
              src={resolveImageUrl(booking.tourThumbnailUrl)}
              alt={booking.tourTitle}
              className="w-full sm:w-44 h-32 rounded-2xl object-cover bg-[#F2ECE1]"
            />
            <div className="flex-1">
              <Link to={`/tours/${booking.tourId}`} className="font-display text-2xl font-semibold text-[#14261C] hover:text-[#C85A32]">
                {booking.tourTitle}
              </Link>
              <div className="mt-3 flex flex-wrap gap-5 text-sm text-[#4A5D52]">
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#C85A32]" /> Khởi hành: {formatDate(booking.tourStartDate)}</span>
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-[#1B4332]" /> {booking.numAdults} người lớn{booking.numChildren > 0 ? `, ${booking.numChildren} trẻ em` : ''}</span>
              </div>
            </div>
          </div>

          {/* Contact & Payment Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E4DCCE] space-y-2.5 text-sm">
              <h3 className="font-display text-lg font-semibold text-[#14261C] mb-2">Thông tin liên hệ</h3>
              <div className="flex items-center gap-2 text-[#4A5D52]"><User className="w-4 h-4 text-[#1B4332]" /> {booking.contactName}</div>
              <div className="flex items-center gap-2 text-[#4A5D52]"><Phone className="w-4 h-4 text-[#1B4332]" /> {booking.contactPhone}</div>
              <div className="flex items-center gap-2 text-[#4A5D52]"><Mail className="w-4 h-4 text-[#1B4332]" /> {booking.contactEmail || '—'}</div>
              {booking.specialRequest && (
                <div className="pt-2 border-t border-[#E4DCCE] text-xs text-[#4A5D52]">
                  <strong>Ghi chú:</strong> {booking.specialRequest}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E4DCCE] flex flex-col justify-between text-sm">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-[#14261C] mb-2">Thanh toán</h3>
                <div className="flex items-center gap-2 text-[#4A5D52]">
                  <CreditCard className="w-4 h-4 text-[#C85A32]" />
                  {PAYMENT_METHOD_LABELS[booking.paymentMethod] || booking.paymentMethod}
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-[#E4DCCE] flex items-baseline justify-between">
                <span className="font-semibold text-[#14261C]">Tổng cộng</span>
                <span className="font-mono-num text-2xl font-bold text-[#C85A32]">{formatVND(booking.totalPrice)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              to={`/tours/${booking.tourId}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F2ECE1] text-[#14261C] text-sm font-medium hover:bg-[#E4DCCE] transition-colors"
            >
              <Star className="w-4 h-4 text-[#C85A32]" /> Xem tour & Viết đánh giá
            </Link>

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#FECACA] bg-[#FFF5F5] text-[#991B1B] text-sm font-medium hover:bg-[#FEE2E2] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                {cancelling ? 'Đang hủy...' : 'Hủy đơn đặt tour'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

