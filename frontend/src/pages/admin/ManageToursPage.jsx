import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import AdminLayout from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import { formatVND, formatDate, resolveImageUrl, getErrorMessage } from '../../utils/format';

const EMPTY_FORM = {
  title: '',
  description: '',
  destinationId: '',
  durationDays: 3,
  maxParticipants: 20,
  priceAdult: 3500000,
  priceChild: 2500000,
  thumbnailUrl: '',
  startDate: '',
  endDate: '',
  isActive: true,
  schedules: [{ dayNumber: 1, title: '', description: '' }],
};

export default function ManageToursPage() {
  const toast = useToast();
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      axiosClient.get('/tours', { params: { page: 0, size: 50, includeInactive: true } }),
      axiosClient.get('/destinations'),
    ])
      .then(([tPage, dests]) => {
        setTours(tPage?.content || []);
        setDestinations(Array.isArray(dests) ? dests : []);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, destinationId: destinations[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = async (id) => {
    try {
      const detail = await axiosClient.get(`/tours/${id}`);
      setEditingId(id);
      setForm({
        title: detail.title || '',
        description: detail.description || '',
        destinationId: detail.destinationId || '',
        durationDays: detail.durationDays || 1,
        maxParticipants: detail.maxParticipants || 20,
        priceAdult: detail.priceAdult || 0,
        priceChild: detail.priceChild || 0,
        thumbnailUrl: detail.thumbnailUrl || '',
        startDate: detail.startDate || '',
        endDate: detail.endDate || '',
        isActive: detail.isActive ?? true,
        schedules:
          detail.schedules?.length > 0
            ? detail.schedules
            : [{ dayNumber: 1, title: '', description: '' }],
      });
      setModalOpen(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await axiosClient.post('/tours/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, thumbnailUrl: res.url }));
      toast.success('Đã tải ảnh lên thành công');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Không thể tải ảnh lên'));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        destinationId: Number(form.destinationId),
        durationDays: Number(form.durationDays),
        maxParticipants: Number(form.maxParticipants),
        priceAdult: Number(form.priceAdult),
        priceChild: Number(form.priceChild),
        schedules: form.schedules.filter((s) => s.title.trim() || s.description.trim()),
      };
      if (editingId) {
        await axiosClient.put(`/tours/${editingId}`, payload);
        toast.success('Đã cập nhật tour');
      } else {
        await axiosClient.post('/tours', payload);
        toast.success('Đã tạo tour mới');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Xóa tour "${title}"?`)) return;
    try {
      await axiosClient.delete(`/tours/${id}`);
      toast.success('Đã xóa tour');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const updateSchedule = (idx, field, val) => {
    const next = [...form.schedules];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, schedules: next });
  };

  return (
    <AdminLayout
      title="Quản lý Tour du lịch"
      subtitle="Thêm mới, cập nhật lịch trình, giá bán và hình ảnh tour"
      actions={
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-medium hover:bg-[#C85A32] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Thêm tour mới
        </button>
      }
    >
      <div className="bg-white rounded-2xl border border-[#E4DCCE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F2ECE1] text-[#4A5D52] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Tour</th>
                <th className="px-5 py-3.5">Điểm đến</th>
                <th className="px-5 py-3.5">Khởi hành</th>
                <th className="px-5 py-3.5">Giá người lớn</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-[#7B8C82]">Đang tải...</td></tr>
              ) : tours.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-[#7B8C82]">Chưa có tour nào.</td></tr>
              ) : (
                tours.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAF7F2]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(t.thumbnailUrl)}
                          alt=""
                          className="w-14 h-10 rounded-lg object-cover bg-[#F2ECE1] shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-[#14261C] line-clamp-1">{t.title}</div>
                          <div className="text-xs text-[#7B8C82] font-mono-num">
                            {t.durationDays}N{Math.max(0, t.durationDays - 1)}Đ · Tối đa {t.maxParticipants} khách
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#4A5D52]">{t.destinationName}</td>
                    <td className="px-5 py-3.5 font-mono-num text-xs text-[#4A5D52]">{formatDate(t.startDate)}</td>
                    <td className="px-5 py-3.5 font-mono-num font-semibold text-[#C85A32]">{formatVND(t.priceAdult)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        t.isActive
                          ? 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]'
                          : 'bg-[#F2ECE1] text-[#7B8C82] border-[#E4DCCE]'
                      }`}>
                        {t.isActive ? 'Đang mở' : 'Tạm ẩn'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEdit(t.id)}
                        className="p-2 rounded-lg text-[#1B4332] hover:bg-[#F2ECE1] cursor-pointer"
                        title="Chỉnh sửa"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id, t.title)}
                        className="p-2 rounded-lg text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14261C]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#E4DCCE] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE8DC]">
              <h2 className="font-display text-2xl font-semibold text-[#14261C]">
                {editingId ? 'Cập nhật Tour' : 'Tạo Tour mới'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F2ECE1] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Tên tour *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Điểm đến *</label>
                  <select
                    required
                    value={form.destinationId}
                    onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                  >
                    <option value="">-- Chọn --</option>
                    {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Số ngày *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.durationDays}
                    onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Số khách tối đa *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.maxParticipants}
                    onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Giá người lớn (VNĐ) *</label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={form.priceAdult}
                    onChange={(e) => setForm({ ...form, priceAdult: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Giá trẻ em (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.priceChild}
                    onChange={(e) => setForm({ ...form, priceChild: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Ngày khởi hành *</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Ngày kết thúc *</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] font-mono-num outline-none"
                  />
                </div>
              </div>

              {/* Thumbnail URL or Upload */}
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Ảnh đại diện (URL hoặc Upload file)</label>
                <div className="flex gap-2">
                  <input
                    value={form.thumbnailUrl}
                    onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                    placeholder="https://... hoặc tải ảnh từ máy"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                  />
                  <label className="px-4 py-2.5 rounded-xl bg-[#F2ECE1] border border-[#E4DCCE] text-xs font-semibold text-[#14261C] hover:bg-[#E4DCCE] inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4 text-[#C85A32]" />
                    {uploading ? 'Đang tải...' : 'Upload'}
                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                  </label>
                </div>
                {form.thumbnailUrl && (
                  <img
                    src={resolveImageUrl(form.thumbnailUrl)}
                    alt="Preview"
                    className="mt-2 h-28 w-44 object-cover rounded-xl border border-[#E4DCCE]"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Mô tả chi tiết</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                />
              </div>

              {/* Schedules */}
              <div className="pt-2 border-t border-[#EFE8DC]">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase text-[#4A5D52]">Lịch trình từng ngày</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        schedules: [
                          ...form.schedules,
                          { dayNumber: form.schedules.length + 1, title: '', description: '' },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-[#C85A32] hover:underline cursor-pointer"
                  >
                    + Thêm ngày
                  </button>
                </div>
                <div className="space-y-2.5">
                  {form.schedules.map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E4DCCE] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono-num font-semibold text-[#1B4332]">Ngày {idx + 1}</span>
                        {form.schedules.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                schedules: form.schedules.filter((_, i) => i !== idx).map((item, i) => ({ ...item, dayNumber: i + 1 })),
                              })
                            }
                            className="text-xs text-[#991B1B] cursor-pointer"
                          >
                            Xóa
                          </button>
                        )}
                      </div>
                      <input
                        placeholder="Tiêu đề ngày (VD: Đón sân bay - Tham quan Bà Nà Hills)"
                        value={s.title}
                        onChange={(e) => updateSchedule(idx, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E4DCCE] bg-white text-xs outline-none"
                      />
                      <textarea
                        rows={2}
                        placeholder="Chi tiết hoạt động trong ngày..."
                        value={s.description}
                        onChange={(e) => updateSchedule(idx, 'description', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E4DCCE] bg-white text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-[#14261C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#1B4332]"
                />
                Hiển thị và mở bán tour này
              </label>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#E4DCCE] text-sm font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#C85A32] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Đang lưu...' : editingId ? 'Lưu cập nhật' : 'Tạo tour'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

