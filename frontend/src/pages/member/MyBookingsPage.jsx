import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, ArrowRight, Compass } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import {
  formatVND,
  formatDate,
  resolveImageUrl,
  BOOKING_STATUS_META,
  PAYMENT_STATUS_META,
} from '../../utils/format';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get('/bookings/my')
      .then((res) => setBookings(Array.isArray(res) ? res : []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#E4DCCE] pb-6 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Nhật ký chuyến đi</span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261C] mt-1">Đơn đặt tour của tôi</h1>
        </div>
        <Link
          to="/tours"
          className="px-4 py-2 rounded-full bg-[#1B4332] text-[#FAF7F2] text-sm font-medium hover:bg-[#C85A32] transition-colors"
        >
          + Đặt thêm tour mới
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-36 rounded-2xl bg-[#F2ECE1] animate-pulse" />)}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-[#E4DCCE]">
          <Compass className="w-10 h-10 text-[#C85A32] mx-auto" />
          <h3 className="font-display text-2xl text-[#14261C] mt-4">Bạn chưa có đơn đặt tour nào</h3>
          <p className="text-sm text-[#4A5D52] mt-2">Hãy khám phá các hành trình hấp dẫn và đặt chuyến đi đầu tiên!</p>
          <Link
            to="/tours"
            className="mt-6 inline-block px-6 py-2.5 rounded-full bg-[#1B4332] text-white text-sm font-medium"
          >
            Khám phá tour ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const st = BOOKING_STATUS_META[b.status] || { label: b.status, cls: '' };
            const pst = PAYMENT_STATUS_META[b.paymentStatus] || { label: b.paymentStatus, cls: '' };
            return (
              <Link
                key={b.id}
                to={`/my-bookings/${b.id}`}
                className="group bg-white rounded-2xl border border-[#E4DCCE] hover:border-[#1B4332] p-4 sm:p-5 flex flex-col sm:flex-row gap-5 transition-all"
              >
                <div className="w-full sm:w-44 h-32 rounded-xl overflow-hidden bg-[#F2ECE1] shrink-0">
                  <img
                    src={resolveImageUrl(b.tourThumbnailUrl)}
                    alt={b.tourTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-mono-num text-xs font-semibold text-[#1B4332] bg-[#F2ECE1] px-2.5 py-0.5 rounded">
                        {b.bookingCode}
                      </span>
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${st.cls}`}>{st.label}</span>
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${pst.cls}`}>{pst.label}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#14261C] group-hover:text-[#1B4332] truncate">
                      {b.tourTitle}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#4A5D52]">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#C85A32]" /> Khởi hành: {formatDate(b.tourStartDate)}</span>
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {b.numAdults} người lớn{b.numChildren > 0 ? `, ${b.numChildren} trẻ em` : ''}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-[#EFE8DC] flex items-center justify-between">
                    <span className="font-mono-num text-lg font-semibold text-[#C85A32]">{formatVND(b.totalPrice)}</span>
                    <span className="text-xs font-semibold text-[#1B4332] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Xem chi tiết <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

