import React, { useEffect, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import AdminLayout from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, getErrorMessage } from '../../utils/format';

export default function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    axiosClient
      .get('/users')
      .then((res) => setUsers(Array.isArray(res) ? res : []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (u) => {
    try {
      await axiosClient.put(`/users/${u.id}/status`);
      toast.success(u.isActive ? `Đã khóa tài khoản ${u.email}` : `Đã mở khóa tài khoản ${u.email}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout
      title="Quản lý Người dùng"
      subtitle="Danh sách thành viên, quản trị viên và trạng thái tài khoản"
    >
      <div className="bg-white rounded-2xl border border-[#E4DCCE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F2ECE1] text-[#4A5D52] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Họ tên & Email</th>
                <th className="px-5 py-3.5">Số điện thoại</th>
                <th className="px-5 py-3.5">Vai trò</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5">Ngày tạo</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-[#7B8C82]">Đang tải...</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF7F2]">
                    <td className="px-5 py-3.5 font-mono-num text-xs text-[#7B8C82]">#{u.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#14261C]">{u.fullName}</div>
                      <div className="text-xs text-[#4A5D52]">{u.email}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono-num text-xs text-[#4A5D52]">{u.phone || '—'}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded text-xs font-mono-num font-semibold ${
                        u.role === 'ADMIN' ? 'bg-[#C85A32] text-white' : 'bg-[#F2ECE1] text-[#1B4332]'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        u.isActive
                          ? 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]'
                          : 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]'
                      }`}>
                        {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono-num text-xs text-[#7B8C82]">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      {u.id !== currentUser?.id && (
                        <button
                          onClick={() => toggleStatus(u)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                            u.isActive
                              ? 'bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]'
                              : 'bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]'
                          }`}
                        >
                          {u.isActive ? <><Lock className="w-3.5 h-3.5" /> Khóa</> : <><Unlock className="w-3.5 h-3.5" /> Mở khóa</>}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

