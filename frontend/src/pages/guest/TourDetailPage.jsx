import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Clock, ArrowLeft, MessageSquare } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StarRating from '../../components/common/StarRating';
import { formatVND, formatDate, resolveImageUrl, getErrorMessage } from '../../utils/format';

export default function TourDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookedSeats, setBookedSeats] = useState(0);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      axiosClient.get(`/tours/${id}`),
      axiosClient.get(`/tours/${id}/reviews`),
      axiosClient.get(`/bookings/tour/${id}/booked-seats`).catch(() => ({ bookedSeats: 0 })),
    ])
      .then(([tourData, revData, seatsData]) => {
        setTour(tourData);
        setActiveImage(tourData.thumbnailUrl || tourData.images?.[0]?.imageUrl || '');
        setReviews(Array.isArray(revData) ? revData : []);
        setBookedSeats(seatsData?.bookedSeats || 0);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Không tìm thấy tour')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Vui lòng nhập nội dung đánh giá');
      return;
    }
    setSubmittingReview(true);
    try {
      await axiosClient.post(`/tours/${id}/reviews`, { rating, comment });
      toast.success('Cảm ơn bạn đã gửi đánh giá!');
      setComment('');
      setRating(5);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-96 rounded-3xl bg-[#F2ECE1] animate-pulse" />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display text-3xl text-[#14261C]">Không tìm thấy tour</h2>
        <Link to="/tours" className="mt-4 inline-block text-sm text-[#C85A32] underline">
          Quay lại danh sách tour
        </Link>
      </div>
    );
  }

  const gallery = [
    ...(tour.thumbnailUrl ? [{ imageUrl: tour.thumbnailUrl, caption: tour.title }] : []),
    ...(tour.images || []),
  ];
  const remainingSeats = Math.max(0, (tour.maxParticipants || 0) - bookedSeats);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/tours" className="inline-flex items-center gap-2 text-sm text-[#4A5D52] hover:text-[#14261C] mb-6">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách tour
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left column: Gallery + Info + Schedule + Reviews */}
        <div className="lg:col-span-8 space-y-10">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium mb-3">
              <span className="px-3 py-1 rounded-full bg-[#1B4332] text-[#FAF7F2] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" /> {tour.destinationName}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#F2ECE1] text-[#14261C] font-mono-num">
                {tour.durationDays} ngày {Math.max(0, tour.durationDays - 1)} đêm
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#4A5D52]">
                <StarRating value={tour.averageRating || 0} />
                <span className="font-mono-num font-semibold text-[#14261C]">
                  {tour.averageRating > 0 ? tour.averageRating.toFixed(1) : 'Chưa có'}
                </span>
                <span>({tour.reviewCount} đánh giá)</span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261C] leading-tight">
              {tour.title}
            </h1>
          </div>

          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] rounded-3xl overflow-hidden border border-[#E4DCCE] bg-[#F2ECE1]">
              <img
                src={resolveImageUrl(activeImage)}
                alt={tour.title}
                className="w-full h-full object-cover"
              />
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img.imageUrl)}
                    className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      activeImage === img.imageUrl ? 'border-[#C85A32]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={resolveImageUrl(img.imageUrl)} alt={img.caption || ''} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#14261C] mb-3">Tổng quan hành trình</h2>
            <p className="text-[#4A5D52] leading-relaxed whitespace-pre-line">{tour.description}</p>
          </div>

          {/* Day-by-day Schedule */}
          {tour.schedules && tour.schedules.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-[#14261C] mb-6">Lịch trình chi tiết</h2>
              <div className="space-y-6 border-l-2 border-[#E4DCCE] pl-6 ml-3">
                {tour.schedules.map((sch) => (
                  <div key={sch.id || sch.dayNumber} className="relative">
                    <span className="absolute -left-[35px] top-0.5 w-6 h-6 rounded-full bg-[#1B4332] text-[#FAF7F2] text-xs font-mono-num flex items-center justify-center">
                      {sch.dayNumber}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-[#14261C]">
                      Ngày {sch.dayNumber}: {sch.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4A5D52] leading-relaxed whitespace-pre-line">
                      {sch.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#14261C] flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#C85A32]" />
                Đánh giá từ du khách ({reviews.length})
              </h2>
            </div>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="mb-8 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E4DCCE]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-[#14261C]">Viết đánh giá của bạn</span>
                  <StarRating value={rating} onChange={setRating} size="lg" />
                </div>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm của bạn về lịch trình, hướng dẫn viên, dịch vụ..."
                  className="w-full p-3 rounded-xl border border-[#E4DCCE] bg-white text-sm outline-none focus:border-[#1B4332]"
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 rounded-full bg-[#1B4332] text-white text-sm font-medium hover:bg-[#C85A32] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-8 p-4 rounded-xl bg-[#F2ECE1] text-sm text-[#4A5D52] flex items-center justify-between">
                <span>Đăng nhập để chia sẻ đánh giá của bạn về hành trình này.</span>
                <Link to="/login" className="font-semibold text-[#1B4332] hover:text-[#C85A32]">
                  Đăng nhập →
                </Link>
              </div>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-[#7B8C82] text-center py-6">Chưa có đánh giá nào cho tour này.</p>
            ) : (
              <div className="space-y-5 divide-y divide-[#EFE8DC]">
                {reviews.map((rev) => (
                  <div key={rev.id} className="pt-5 first:pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-[#1B4332] text-[#FAF7F2] text-sm font-semibold flex items-center justify-center">
                          {(rev.reviewerName || 'K')[0].toUpperCase()}
                        </span>
                        <div>
                          <div className="text-sm font-semibold text-[#14261C]">{rev.reviewerName}</div>
                          <div className="text-xs text-[#7B8C82]">{formatDate(rev.createdAt)}</div>
                        </div>
                      </div>
                      <StarRating value={rev.rating} />
                    </div>
                    <p className="mt-3 text-sm text-[#4A5D52] leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right sticky booking summary card */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 bg-white rounded-3xl border border-[#E4DCCE] p-6 shadow-[0_20px_45px_-28px_rgba(20,38,28,0.3)] space-y-5">
            <div>
              <span className="text-xs uppercase tracking-[0.18em] text-[#7B8C82]">Giá trọn gói / Người lớn</span>
              <div className="font-mono-num text-3xl font-semibold text-[#C85A32] mt-1">
                {formatVND(tour.priceAdult)}
              </div>
              {tour.priceChild != null && (
                <div className="text-xs text-[#4A5D52] mt-1">
                  Trẻ em: <span className="font-mono-num font-semibold">{formatVND(tour.priceChild)}</span>
                </div>
              )}
            </div>

            <div className="border-y border-[#EFE8DC] py-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#4A5D52] flex items-center gap-2"><Calendar className="w-4 h-4 text-[#1B4332]" /> Khởi hành</span>
                <span className="font-mono-num font-medium text-[#14261C]">{formatDate(tour.startDate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4A5D52] flex items-center gap-2"><Clock className="w-4 h-4 text-[#1B4332]" /> Kết thúc</span>
                <span className="font-mono-num font-medium text-[#14261C]">{formatDate(tour.endDate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4A5D52] flex items-center gap-2"><Users className="w-4 h-4 text-[#1B4332]" /> Chỗ còn trống</span>
                <span className={`font-mono-num font-semibold ${remainingSeats > 0 ? 'text-[#1B4332]' : 'text-[#991B1B]'}`}>
                  {remainingSeats} / {tour.maxParticipants} chỗ
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate(user ? `/booking/${tour.id}` : '/login', { state: { from: `/booking/${tour.id}` } })}
              disabled={remainingSeats === 0 || !tour.isActive}
              className="w-full py-3.5 rounded-xl bg-[#C85A32] text-white font-semibold text-sm hover:bg-[#A94724] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {remainingSeats === 0
                ? 'Đã hết chỗ'
                : user
                ? 'Đặt tour ngay'
                : 'Đăng nhập để đặt tour'}
            </button>

            <p className="text-xs text-[#7B8C82] text-center leading-relaxed">
              Miễn phí hủy đơn trước khi khởi hành khi đơn ở trạng thái chờ xác nhận.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

