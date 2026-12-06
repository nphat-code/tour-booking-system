import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import AdminLayout from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import { resolveImageUrl, getErrorMessage } from '../../utils/format';

export default function ManageDestinationsPage() {
  const toast = useToast();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', imageUrl: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    axiosClient
      .get('/destinations')
      .then((res) => setDestinations(Array.isArray(res) ? res : []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', description: '', imageUrl: '' });
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditingId(d.id);
    setForm({ name: d.name || '', description: d.description || '', imageUrl: d.imageUrl || '' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await axiosClient.put(`/destinations/${editingId}`, form);
        toast.success('Đã cập nhật điểm đến');
      } else {
        await axiosClient.post('/destinations', form);
        toast.success('Đã thêm điểm đến mới');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Xóa điểm đến "${d.name}"?`)) return;
    try {
      await axiosClient.delete(`/destinations/${d.id}`);
      toast.success('Đã xóa điểm đến');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout
      title="Quản lý Điểm đến"
      subtitle="Danh mục địa danh du lịch hiển thị trên trang chủ và bộ lọc"
      actions={
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-medium hover:bg-[#C85A32] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Thêm điểm đến
        </button>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-60 rounded-2xl bg-[#F2ECE1] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {destinations.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-[#E4DCCE] overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-[#F2ECE1] relative">
                <img src={resolveImageUrl(d.imageUrl)} alt={d.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-mono-num font-semibold bg-[#14261C]/85 text-[#FAF7F2]">
                  {d.tourCount} tour
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#14261C]">{d.name}</h3>
                  <p className="text-sm text-[#4A5D52] mt-1.5 line-clamp-2">{d.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EFE8DC] flex justify-end gap-2">
                  <button
                    onClick={() => openEdit(d)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1B4332] hover:bg-[#F2ECE1] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(d)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14261C]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E4DCCE] max-w-lg w-full p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE8DC]">
              <h2 className="font-display text-2xl font-semibold text-[#14261C]">
                {editingId ? 'Sửa điểm đến' : 'Thêm điểm đến mới'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F2ECE1] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Tên điểm đến *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">URL hình ảnh</label>
                <input
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Mô tả</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DCCE] bg-[#FAF7F2] outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#E4DCCE] cursor-pointer">
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#1B4332] text-white font-semibold hover:bg-[#C85A32] cursor-pointer"
                >
                  {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

