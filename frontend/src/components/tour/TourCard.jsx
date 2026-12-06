import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Users, ArrowUpRight, Star } from 'lucide-react';
import { formatVND, formatDate, resolveImageUrl } from '../../utils/format';

export default function TourCard({ tour }) {
  return (
    <Link
      to={`/tours/${tour.id}`}
      className="group bg-white rounded-2xl overflow-hidden border border-[#E4DCCE] hover:border-[#1B4332] transition-all duration-300 flex flex-col hover:shadow-[0_18px_40px_-20px_rgba(20,38,28,0.28)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F2ECE1]">
        <img
          src={resolveImageUrl(tour.thumbnailUrl)}
          alt={tour.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#14261C]/85 text-[#FAF7F2] backdrop-blur-sm flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#C85A32]" />
            {tour.destinationName || 'Việt Nam'}
          </span>
        </div>
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-mono-num font-medium bg-[#FAF7F2]/92 text-[#14261C]">
          {tour.durationDays}N{Math.max(0, tour.durationDays - 1)}Đ
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-[#7B8C82] mb-2">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Khởi hành: {formatDate(tour.startDate)}
          </span>
          <span className="flex items-center gap-1 font-medium text-[#14261C]">
            <Star className="w-3.5 h-3.5 fill-[#C85A32] text-[#C85A32]" />
            {tour.averageRating > 0 ? tour.averageRating.toFixed(1) : 'Mới'}
            {tour.reviewCount > 0 && <span className="text-[#7B8C82] font-normal">({tour.reviewCount})</span>}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold text-[#14261C] group-hover:text-[#1B4332] leading-snug line-clamp-2">
          {tour.title}
        </h3>

        <p className="mt-2 text-sm text-[#4A5D52] line-clamp-2 flex-1">
          {tour.description}
        </p>

        <div className="mt-4 pt-4 border-t border-[#EFE8DC] flex items-end justify-between">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#7B8C82]">Giá người lớn</span>
            <span className="font-mono-num text-lg font-semibold text-[#C85A32]">
              {formatVND(tour.priceAdult)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#4A5D52]">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Tối đa {tour.maxParticipants}
            </span>
            <span className="w-8 h-8 rounded-full bg-[#F2ECE1] group-hover:bg-[#1B4332] group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

