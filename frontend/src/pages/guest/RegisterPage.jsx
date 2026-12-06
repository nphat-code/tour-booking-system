import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, resolveImageUrl } from '../../utils/format';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Đăng ký tài khoản thành công!');
      navigate('/');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Không thể đăng ký tài khoản'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-[#E4DCCE] overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-[0_24px_60px_-32px_rgba(20,38,28,0.3)]">
        <div className="md:col-span-5 relative hidden md:block bg-[#14261C]">
          <img
            src={resolveImageUrl('/uploads/phuquoc.jpg')}
            alt="Đảo Ngọc Phú Quốc"
            className="w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14261C] via-[#14261C]/30 to-transparent p-8 flex flex-col justify-end text-[#FAF7F2]">
            <span className="text-xs uppercase tracking-[0.2em] text-[#B68A4A]">Thành viên mới</span>
            <h2 className="font-display text-3xl font-semibold mt-2 leading-snug">
              Bắt đầu chuyến đi đầu tiên cùng VietWander.
            </h2>
          </div>
        </div>

        <div className="md:col-span-7 p-8 sm:p-12">
          <h1 className="font-display text-3xl font-semibold text-[#14261C]">Tạo tài khoản</h1>
          <p className="text-sm text-[#4A5D52] mt-1.5">
            Đặt tour nhanh chóng, theo dõi trạng thái đơn và lưu lại nhật ký hành trình.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                Họ và tên
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Nguyễn Văn A"
                className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0901234567"
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                Mật khẩu (tối thiểu 6 ký tự)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#1B4332] text-[#FAF7F2] font-semibold text-sm hover:bg-[#C85A32] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              {loading ? 'Đang đăng ký...' : 'Tạo tài khoản'}
            </button>
          </form>

          <p className="mt-6 text-sm text-[#4A5D52] text-center">
            Đã có tài khoản?{' '}
            <Link to="/login" className="font-semibold text-[#C85A32] hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

