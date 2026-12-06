import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#14261C] text-[#E4DCCE] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#C85A32] text-white flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </span>
            <span className="font-display text-2xl font-semibold text-[#FAF7F2]">VietWander</span>
          </div>
          <p className="mt-4 text-sm text-[#B7C4BC] leading-relaxed max-w-md">
            Nền tảng đặt tour du lịch Việt Nam theo kiến trúc Microservices (Spring Boot + PostgreSQL + React).
            Mỗi hành trình được tuyển chọn kỹ lưỡng từ biển đảo miền Trung đến cao nguyên đá phía Bắc.
          </p>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-xs uppercase tracking-[0.18em] text-[#B68A4A] font-semibold mb-4">Khám phá</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/" className="hover:text-white transition-colors">Trang chủ</Link></li>
            <li><Link to="/tours" className="hover:text-white transition-colors">Tất cả Tour du lịch</Link></li>
            <li><Link to="/my-bookings" className="hover:text-white transition-colors">Lịch sử đặt tour</Link></li>
            <li><Link to="/profile" className="hover:text-white transition-colors">Tài khoản của tôi</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="text-xs uppercase tracking-[0.18em] text-[#B68A4A] font-semibold mb-4">Liên hệ</h4>
          <ul className="space-y-2.5 text-sm text-[#B7C4BC]">
            <li className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-[#C85A32]" /> 280 An Dương Vương, Quận 5, TP. Hồ Chí Minh</li>
            <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-[#C85A32]" /> 1900 6868 (08:00 – 21:00)</li>
            <li className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#C85A32]" /> hello@vietwander.vn</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#1F3A2B] py-5 text-center text-xs text-[#7B8C82]">
        © {new Date().getFullYear()} VietWander — Đồ án J2EE Microservices (Spring Cloud Gateway · User · Tour · Booking)
      </div>
    </footer>
  );
}

