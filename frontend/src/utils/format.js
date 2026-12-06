export const API_ORIGIN = 'http://localhost:8080';

export function resolveImageUrl(url) {
  if (!url) return `${API_ORIGIN}/uploads/halong.jpg`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatVND(amount) {
  if (amount === null || amount === undefined) return '0 ₫';
  return new Intl.NumberFormat('vi-VN').format(Number(amount)) + ' ₫';
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function getErrorMessage(err, fallback = 'Đã xảy ra lỗi, vui lòng thử lại') {
  return err?.response?.data?.message || err?.message || fallback;
}

export const BOOKING_STATUS_META = {
  PENDING: { label: 'Chờ xác nhận', cls: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]' },
  CONFIRMED: { label: 'Đã xác nhận', cls: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]' },
  COMPLETED: { label: 'Hoàn thành', cls: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]' },
};

export const PAYMENT_STATUS_META = {
  UNPAID: { label: 'Chưa thanh toán', cls: 'bg-[#F2ECE1] text-[#4A5D52] border-[#E4DCCE]' },
  PAID: { label: 'Đã thanh toán', cls: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]' },
  REFUNDED: { label: 'Đã hoàn tiền', cls: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]' },
};

export const PAYMENT_METHOD_LABELS = {
  CASH: 'Tiền mặt tại văn phòng',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng',
  MOMO: 'Ví điện tử MoMo',
};

