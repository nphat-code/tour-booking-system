import React, { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, getErrorMessage } from '../../utils/format';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axiosClient
      .get('/users/me')
      .then((me) => {
        updateUser(me);
        setForm({ fullName: me.fullName || '', phone: me.phone || '', avatarUrl: me.avatarUrl || '' });
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await axiosClient.put('/users/me', form);
      updateUser(updated);
      toast.success('Đã cập nhật thông tin cá nhân');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#E4DCCE] pb-6 mb-8">
        <span className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Tài khoản</span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261C] mt-1">Hồ sơ cá nhân</h1>
      </div>

      <div className="bg-white rounded-3xl border border-[#E4DCCE] p-6 sm:p-8">
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-[#EFE8DC]">
          <div className="w-16 h-16 rounded-full bg-[#1B4332] text-[#FAF7F2] flex items-center justify-center text-2xl font-display font-semibold overflow-hidden">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              (user?.fullName || user?.email || 'U')[0].toUpperCase()
            )}
          </div>
          <div>
            <div className="font-display text-xl font-semibold text-[#14261C]">{user?.fullName}</div>
            <div className="text-sm text-[#4A5D52]">{user?.email}</div>
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-[#F2ECE1] text-[#1B4332] font-mono-num font-semibold">
                {user?.role}
              </span>
              <span className="text-[#7B8C82]">Tham gia: {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Họ và tên</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Số điện thoại</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">Ảnh đại diện (URL)</label>
            <input
              type="url"
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="https://..."
              className="w-full px-4 py-3 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] text-sm outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1B4332] text-[#FAF7F2] text-sm font-semibold hover:bg-[#C85A32] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  );
}

