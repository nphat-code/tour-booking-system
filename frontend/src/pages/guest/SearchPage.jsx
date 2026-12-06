import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import TourCard from '../../components/tour/TourCard';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [tours, setTours] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [destinationId, setDestinationId] = useState(searchParams.get('destinationId') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState('createdAt:desc');
  const [page, setPage] = useState(0);

  useEffect(() => {
    axiosClient.get('/destinations').then((d) => setDestinations(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const fetchTours = (pageNum = page) => {
    setLoading(true);
    const [sortBy, sortDir] = sort.split(':');
    const params = { page: pageNum, size: 9, sortBy, sortDir };
    if (keyword.trim()) params.keyword = keyword.trim();
    if (destinationId) params.destinationId = destinationId;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    axiosClient
      .get('/tours', { params })
      .then((res) => {
        setTours(res?.content || []);
        setTotalPages(res?.totalPages || 0);
        setTotalElements(res?.totalElements || 0);
      })
      .catch(() => setTours([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTours(page);
  }, [destinationId, sort, page]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (keyword.trim()) next.set('keyword', keyword.trim());
    if (destinationId) next.set('destinationId', destinationId);
    if (minPrice) next.set('minPrice', minPrice);
    if (maxPrice) next.set('maxPrice', maxPrice);
    setSearchParams(next);
    setPage(0);
    fetchTours(0);
  };

  const handleReset = () => {
    setKeyword('');
    setDestinationId('');
    setMinPrice('');
    setMaxPrice('');
    setSort('createdAt:desc');
    setPage(0);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#E4DCCE] pb-6 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Danh mục hành trình</span>
          <h1 className="font-display text-4xl font-semibold text-[#14261C] mt-1">Khám phá tất cả Tour</h1>
        </div>
        <div className="text-sm text-[#4A5D52]">
          Tìm thấy <span className="font-mono-num font-semibold text-[#14261C]">{totalElements}</span> hành trình phù hợp
        </div>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E4DCCE] p-5 mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-[#4A5D52] mb-1.5">Từ khóa</label>
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2]">
            <Search className="w-4 h-4 text-[#7B8C82]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tên tour, địa điểm..."
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#4A5D52] mb-1.5">Điểm đến</label>
          <select
            value={destinationId}
            onChange={(e) => { setDestinationId(e.target.value); setPage(0); }}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none"
          >
            <option value="">Tất cả</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#4A5D52] mb-1.5">Giá từ (VNĐ)</label>
          <input
            type="number"
            min="0"
            step="500000"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none font-mono-num"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#4A5D52] mb-1.5">Giá đến (VNĐ)</label>
          <input
            type="number"
            min="0"
            step="500000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="20000000"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none font-mono-num"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#4A5D52] mb-1.5">Sắp xếp</label>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(0); }}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none"
          >
            <option value="createdAt:desc">Mới nhất</option>
            <option value="priceAdult:asc">Giá tăng dần</option>
            <option value="priceAdult:desc">Giá giảm dần</option>
            <option value="startDate:asc">Khởi hành sớm</option>
          </select>
        </div>

        <div className="md:col-span-1 flex gap-2">
          <button
            type="submit"
            title="Lọc"
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#1B4332] text-white text-sm font-medium hover:bg-[#C85A32] transition-colors flex items-center justify-center cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Đặt lại"
            className="py-2.5 px-3 rounded-xl border border-[#E4DCCE] text-[#4A5D52] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 rounded-2xl bg-[#F2ECE1] animate-pulse" />
          ))}
        </div>
      ) : tours.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-[#E4DCCE]">
          <p className="font-display text-2xl text-[#14261C]">Không tìm thấy tour phù hợp</p>
          <p className="text-sm text-[#4A5D52] mt-2">Hãy thử thay đổi bộ lọc điểm đến hoặc khoảng giá.</p>
          <button
            onClick={handleReset}
            className="mt-5 px-5 py-2.5 rounded-full bg-[#1B4332] text-white text-sm font-medium cursor-pointer"
          >
            Xem tất cả tour
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tours.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPage(idx)}
                  className={`w-10 h-10 rounded-full text-sm font-mono-num font-medium transition-colors cursor-pointer ${
                    page === idx
                      ? 'bg-[#1B4332] text-white'
                      : 'bg-white border border-[#E4DCCE] text-[#14261C] hover:border-[#1B4332]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

