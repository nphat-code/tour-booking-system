import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, resolveImageUrl } from '../../utils/format';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success(`Chào mừng trở lại, ${u.fullName}!`);
      navigate(u.role === 'ADMIN' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Email hoặc mật khẩu không chính xác'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-[#E4DCCE] overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-[0_24px_60px_-32px_rgba(20,38,28,0.3)]">
        <div className="md:col-span-5 relative hidden md:block bg-[#14261C]">
          <img
            src={resolveImageUrl('/uploads/hoian.jpg')}
            alt="Phố cổ Hội An"
            className="w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14261C] via-[#14261C]/30 to-transparent p-8 flex flex-col justify-end text-[#FAF7F2]">
            <span className="text-xs uppercase tracking-[0.2em] text-[#B68A4A]">VietWander</span>
            <h2 className="font-display text-3xl font-semibold mt-2 leading-snug">
              Mở khóa hành trình dành riêng cho bạn.
            </h2>
          </div>
        </div>

        <div className="md:col-span-7 p-8 sm:p-12">
          <h1 className="font-display text-3xl font-semibold text-[#14261C]">Đăng nhập</h1>
          <p className="text-sm text-[#4A5D52] mt-1.5">
            Quản lý đơn đặt tour, xem lịch sử hành trình và gửi đánh giá của bạn.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#1B4332] text-[#FAF7F2] font-semibold text-sm hover:bg-[#C85A32] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <div className="mt-6 p-4 rounded-xl bg-[#F2ECE1] text-xs text-[#4A5D52] space-y-1">
            <div className="font-semibold text-[#14261C]">Tài khoản demo nhanh:</div>
            <div>Admin: <span className="font-mono-num">admin@tourapp.com</span> / <span className="font-mono-num">admin123</span></div>
            <div>Member: <span className="font-mono-num">minh.nguyen@vietwander.vn</span> / <span className="font-mono-num">123456</span></div>
          </div>

          <p className="mt-6 text-sm text-[#4A5D52] text-center">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="font-semibold text-[#C85A32] hover:underline">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

