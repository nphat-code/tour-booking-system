import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Users, CreditCard, Wallet, Banknote, ShieldCheck } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatVND, formatDate, resolveImageUrl, getErrorMessage } from '../../utils/format';

const PAYMENT_OPTIONS = [
  { id: 'CASH', label: 'Tiền mặt tại văn phòng', desc: 'Thanh toán trực tiếp trước ngày khởi hành', icon: Banknote },
  { id: 'BANK_TRANSFER', label: 'Chuyển khoản ngân hàng', desc: 'Vietcombank · STK 0071001234567 · VietWander', icon: CreditCard },
  { id: 'MOMO', label: 'Ví điện tử MoMo', desc: 'Quét mã QR hoặc chuyển khoản ví 0901234567', icon: Wallet },
];

export default function BookingPage() {
  const { tourId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [bookedSeats, setBookedSeats] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    numAdults: 1,
    numChildren: 0,
    contactName: user?.fullName || '',
    contactPhone: user?.phone || '',
    contactEmail: user?.email || '',
    specialRequest: '',
    paymentMethod: 'BANK_TRANSFER',
  });

  useEffect(() => {
    Promise.all([
      axiosClient.get(`/tours/${tourId}`),
      axiosClient.get(`/bookings/tour/${tourId}/booked-seats`).catch(() => ({ bookedSeats: 0 })),
    ])
      .then(([t, s]) => {
        setTour(t);
        setBookedSeats(s?.bookedSeats || 0);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Không tải được thông tin tour')))
      .finally(() => setLoading(false));
  }, [tourId]);

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-16"><div className="h-80 rounded-3xl bg-[#F2ECE1] animate-pulse" /></div>;
  }

  if (!tour) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center">Không tìm thấy tour.</div>;
  }

  const remainingSeats = Math.max(0, (tour.maxParticipants || 0) - bookedSeats);
  const totalGuests = Number(form.numAdults) + Number(form.numChildren);
  const totalPrice =
    Number(form.numAdults) * Number(tour.priceAdult || 0) +
    Number(form.numChildren) * Number(tour.priceChild || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (totalGuests > remainingSeats) {
      toast.error(`Tour chỉ còn ${remainingSeats} chỗ trống`);
      return;
    }
    setSubmitting(true);
    try {
      const booking = await axiosClient.post('/bookings', {
        tourId: Number(tourId),
        numAdults: Number(form.numAdults),
        numChildren: Number(form.numChildren),
        contactName: form.contactName,
        contactPhone: form.contactPhone,
        contactEmail: form.contactEmail,
        specialRequest: form.specialRequest,
        paymentMethod: form.paymentMethod,
      });
      toast.success(`Đặt tour thành công! Mã đơn: ${booking.bookingCode}`);
      navigate(`/my-bookings/${booking.id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Không thể hoàn tất đặt tour'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to={`/tours/${tourId}`} className="inline-flex items-center gap-2 text-sm text-[#4A5D52] hover:text-[#14261C] mb-6">
        <ArrowLeft className="w-4 h-4" /> Quay lại chi tiết tour
      </Link>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261C] mb-8">Hoàn tất đặt hành trình</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Passengers */}
          <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6">
            <h2 className="font-display text-xl font-semibold text-[#14261C] mb-4">1. Số lượng hành khách</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                  Người lớn ({formatVND(tour.priceAdult)})
                </label>
                <input
                  type="number"
                  min={1}
                  max={remainingSeats || 1}
                  required
                  value={form.numAdults}
                  onChange={(e) => setForm({ ...form, numAdults: Math.max(1, Number(e.target.value)) })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                  Trẻ em ({formatVND(tour.priceChild || 0)})
                </label>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, remainingSeats - form.numAdults)}
                  value={form.numChildren}
                  onChange={(e) => setForm({ ...form, numChildren: Math.max(0, Number(e.target.value)) })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#4A5D52]">
              Đang chọn <strong className="font-mono-num">{totalGuests}</strong> khách · Còn lại{' '}
              <strong className="font-mono-num text-[#1B4332]">{remainingSeats}</strong> chỗ trống.
            </p>
          </div>

          {/* Contact */}
          <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#14261C]">2. Thông tin liên hệ</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Số điện thoại *</label>
                <input
                  type="tel"
                  required
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Email nhận xác nhận</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Yêu cầu đặc biệt</label>
              <textarea
                rows={3}
                value={form.specialRequest}
                onChange={(e) => setForm({ ...form, specialRequest: e.target.value })}
                placeholder="VD: Ăn chay, ghế gần cửa sổ, đón tại sân bay..."
                className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#14261C] mb-2">3. Phương thức thanh toán</h2>
            {PAYMENT_OPTIONS.map(({ id, label, desc, icon: Icon }) => {
              const selected = form.paymentMethod === id;
              return (
                <label
                  key={id}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                    selected ? 'border-[#1B4332] bg-[#FAF7F2]' : 'border-[#E4DCCE] hover:bg-[#FAF7F2]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={selected}
                    onChange={() => setForm({ ...form, paymentMethod: id })}
                    className="mt-1 accent-[#1B4332]"
                  />
                  <Icon className={`w-5 h-5 mt-0.5 ${selected ? 'text-[#C85A32]' : 'text-[#7B8C82]'}`} />
                  <div>
                    <div className="text-sm font-semibold text-[#14261C]">{label}</div>
                    <div className="text-xs text-[#4A5D52] mt-0.5">{desc}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white rounded-3xl border border-[#E4DCCE] overflow-hidden shadow-[0_20px_45px_-28px_rgba(20,38,28,0.28)]">
            <div className="aspect-[16/9] bg-[#F2ECE1]">
              <img src={resolveImageUrl(tour.thumbnailUrl)} alt={tour.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#14261C] leading-snug">{tour.title}</h3>
              <div className="text-xs text-[#4A5D52] flex flex-wrap gap-4">
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#C85A32]" /> {formatDate(tour.startDate)}</span>
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#1B4332]" /> {totalGuests} khách</span>
              </div>

              <div className="border-y border-[#EFE8DC] py-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#4A5D52]">Người lớn × {form.numAdults}</span>
                  <span className="font-mono-num">{formatVND(form.numAdults * (tour.priceAdult || 0))}</span>
                </div>
                {form.numChildren > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#4A5D52]">Trẻ em × {form.numChildren}</span>
                    <span className="font-mono-num">{formatVND(form.numChildren * (tour.priceChild || 0))}</span>
                  </div>
                )}
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#14261C]">Tổng thanh toán</span>
                <span className="font-mono-num text-2xl font-bold text-[#C85A32]">{formatVND(totalPrice)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting || remainingSeats === 0}
                className="w-full py-3.5 rounded-xl bg-[#C85A32] text-white font-semibold text-sm hover:bg-[#A94724] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Đang xử lý đơn...' : 'Xác nhận đặt tour'}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-[#7B8C82]">
                <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
                Hệ thống tự động kiểm tra chỗ trống & xuất mã đơn ngay lập tức
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

