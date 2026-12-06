import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, ArrowRight, ShieldCheck, Compass, Sparkles } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import TourCard from '../../components/tour/TourCard';
import { resolveImageUrl } from '../../utils/format';

export default function HomePage() {
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [selectedDest, setSelectedDest] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      axiosClient.get('/tours', { params: { page: 0, size: 6 } }),
      axiosClient.get('/destinations'),
    ])
      .then(([tourPage, dests]) => {
        setTours(tourPage?.content || []);
        setDestinations(Array.isArray(dests) ? dests : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (selectedDest) params.set('destinationId', selectedDest);
    navigate(`/tours?${params.toString()}`);
  };

  return (
    <div>
      {/* Editorial Asymmetric Hero */}
      <section className="paper-grain border-b border-[#E4DCCE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2ECE1] border border-[#E4DCCE] text-xs font-medium text-[#1B4332]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32]" />
              Ấn phẩm hành trình 2026 · Việt Nam
            </div>

            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#14261C] leading-[1.08]">
              Đi chậm lại để{' '}
              <span className="italic font-normal text-[#C85A32]">cảm trọn</span>{' '}
              từng miền đất Việt.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#4A5D52] max-w-xl leading-relaxed">
              Từ cung đèo đá xám Hà Giang, phố cổ Hội An rực đèn lồng đến làn nước ngọc Phú Quốc —
              mọi lịch trình đều minh bạch giá, rõ số chỗ trống và xác nhận tức thì.
            </p>

            {/* Compact Editorial Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 bg-white p-2 rounded-2xl border border-[#E4DCCE] shadow-[0_14px_34px_-18px_rgba(20,38,28,0.22)] flex flex-col sm:flex-row gap-2"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search className="w-4 h-4 text-[#7B8C82] shrink-0" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm tên tour, địa danh (Đà Nẵng, Phú Quốc...)"
                  className="w-full text-sm bg-transparent outline-none text-[#14261C] placeholder:text-[#7B8C82]"
                />
              </div>

              <div className="sm:border-l border-[#E4DCCE] flex items-center gap-2 px-3 py-2 sm:w-48">
                <MapPin className="w-4 h-4 text-[#C85A32] shrink-0" />
                <select
                  value={selectedDest}
                  onChange={(e) => setSelectedDest(e.target.value)}
                  className="w-full text-sm bg-transparent outline-none text-[#14261C] cursor-pointer"
                >
                  <option value="">Tất cả điểm đến</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#1B4332] text-[#FAF7F2] text-sm font-semibold hover:bg-[#C85A32] transition-colors cursor-pointer shrink-0"
              >
                Tìm hành trình
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-8 text-sm">
              <div>
                <div className="font-mono-num text-2xl font-semibold text-[#14261C]">{tours.length}+</div>
                <div className="text-xs text-[#7B8C82] uppercase tracking-wider mt-0.5">Tour đang mở bán</div>
              </div>
              <div className="h-8 w-px bg-[#E4DCCE]" />
              <div>
                <div className="font-mono-num text-2xl font-semibold text-[#14261C]">{destinations.length}+</div>
                <div className="text-xs text-[#7B8C82] uppercase tracking-wider mt-0.5">Điểm đến tuyển chọn</div>
              </div>
              <div className="h-8 w-px bg-[#E4DCCE]" />
              <div>
                <div className="font-mono-num text-2xl font-semibold text-[#14261C]">100%</div>
                <div className="text-xs text-[#7B8C82] uppercase tracking-wider mt-0.5">Giá công khai</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative animate-fade-up">
            <div className="relative rounded-[28px] overflow-hidden border border-[#E4DCCE] aspect-[4/3] bg-[#F2ECE1] shadow-[0_24px_55px_-28px_rgba(20,38,28,0.45)]">
              <img
                src={resolveImageUrl('/uploads/halong.jpg')}
                alt="Vịnh Hạ Long & thiên nhiên Việt Nam"
                className="w-full h-full object-cover object-center block"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14261C]/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-[#FAF7F2]">
                <div className="text-[11px] font-mono-num uppercase tracking-[0.2em] text-[#F2ECE1]/80">
                  20.9101° N, 107.1839° E
                </div>
                <div className="font-display text-2xl font-medium mt-1">
                  Trải nghiệm bản địa chuẩn mực
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Destinations Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Điểm đến nổi bật</span>
            <h2 className="font-display text-3xl font-semibold text-[#14261C] mt-1">
              Bạn muốn đặt chân tới đâu?
            </h2>
          </div>
          <Link
            to="/tours"
            className="text-sm font-medium text-[#1B4332] hover:text-[#C85A32] inline-flex items-center gap-1.5"
          >
            Xem tất cả tour <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {destinations.slice(0, 4).map((dest) => (
            <Link
              key={dest.id}
              to={`/tours?destinationId=${dest.id}`}
              className="group block relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#E4DCCE] bg-[#F2ECE1]"
            >
              <img
                src={resolveImageUrl(dest.imageUrl)}
                alt={dest.name}
                className="w-full h-full object-cover object-center block group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14261C]/80 via-[#14261C]/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="font-display text-xl font-semibold">{dest.name}</div>
                <div className="text-xs text-[#E4DCCE] mt-0.5 line-clamp-1">{dest.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Tours */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Tuyển chọn tuần này</span>
            <h2 className="font-display text-3xl font-semibold text-[#14261C] mt-1">
              Các hành trình được yêu thích
            </h2>
          </div>
          <Link
            to="/tours"
            className="px-4 py-2 rounded-full border border-[#1B4332] text-sm font-medium text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-colors"
          >
            Khám phá toàn bộ
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-[#F2ECE1] animate-pulse" />
            ))}
          </div>
        ) : tours.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#E4DCCE] text-[#4A5D52]">
            Chưa có tour nào được mở bán.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Promise Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-[#F2ECE1] border border-[#E4DCCE] rounded-3xl p-8 lg:p-12 grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-[#DFD5C5]">
          <div className="pt-2 md:pt-0 md:pr-6">
            <Compass className="w-6 h-6 text-[#C85A32]" />
            <h3 className="font-display text-xl font-semibold text-[#14261C] mt-3">Lịch trình minh bạch</h3>
            <p className="text-sm text-[#4A5D52] mt-2 leading-relaxed">
              Chi tiết từng ngày, điểm tham quan, giá người lớn và trẻ em hiển thị rõ ràng trước khi đặt.
            </p>
          </div>
          <div className="pt-6 md:pt-0 md:px-6">
            <ShieldCheck className="w-6 h-6 text-[#1B4332]" />
            <h3 className="font-display text-xl font-semibold text-[#14261C] mt-3">Kiểm tra chỗ theo thời gian thực</h3>
            <p className="text-sm text-[#4A5D52] mt-2 leading-relaxed">
              Hệ thống tự động đối chiếu số chỗ trống với Tour Service trước khi xuất mã đặt tour.
            </p>
          </div>
          <div className="pt-6 md:pt-0 md:pl-6">
            <Sparkles className="w-6 h-6 text-[#B68A4A]" />
            <h3 className="font-display text-xl font-semibold text-[#14261C] mt-3">Đánh giá từ khách thực</h3>
            <p className="text-sm text-[#4A5D52] mt-2 leading-relaxed">
              Mọi nhận xét và điểm sao đều gắn với tài khoản thành viên đã đăng nhập, khách quan và tin cậy.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

