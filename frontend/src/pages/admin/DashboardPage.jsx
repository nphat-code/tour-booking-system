import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, CalendarCheck, Users, Clock } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import AdminLayout from '../../components/layout/AdminLayout';
import { formatVND } from '../../utils/format';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axiosClient.get('/bookings/stats'),
      axiosClient.get('/bookings/stats/monthly', { params: { year } }),
    ])
      .then(([s, m]) => {
        setStats(s);
        setMonthly(Array.isArray(m) ? m : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [year]);

  const kpis = [
    {
      label: 'Doanh thu đã xác nhận',
      value: formatVND(stats?.totalRevenue || 0),
      icon: TrendingUp,
      accent: 'text-[#C85A32]',
    },
    {
      label: 'Tổng đơn đặt tour',
      value: stats?.totalBookings || 0,
      icon: CalendarCheck,
      accent: 'text-[#1B4332]',
    },
    {
      label: 'Tổng hành khách',
      value: stats?.totalPassengers || 0,
      icon: Users,
      accent: 'text-[#1B4332]',
    },
    {
      label: 'Đơn chờ xác nhận',
      value: stats?.pendingBookings || 0,
      icon: Clock,
      accent: 'text-[#B68A4A]',
    },
  ];

  return (
    <AdminLayout
      title="Tổng quan kinh doanh"
      subtitle="Thống kê doanh thu, đơn đặt tour và hiệu suất theo thời gian thực"
      actions={
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="px-3.5 py-2 rounded-xl border border-[#E4DCCE] bg-white text-sm font-mono-num outline-none"
        >
          {[2025, 2026, 2027].map((y) => (
            <option key={y} value={y}>Năm {y}</option>
          ))}
        </select>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-32 rounded-2xl bg-[#F2ECE1] animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {kpis.map(({ label, value, icon: Icon, accent }) => (
              <div key={label} className="bg-white rounded-2xl border border-[#E4DCCE] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#7B8C82] font-semibold">{label}</span>
                  <Icon className={`w-5 h-5 ${accent}`} />
                </div>
                <div className={`font-mono-num text-2xl font-bold mt-3 ${accent}`}>{value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Revenue Chart */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E4DCCE] p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#14261C]">Doanh thu theo tháng ({year})</h2>
                  <p className="text-xs text-[#7B8C82] mt-0.5">Tính trên các đơn đã xác nhận & hoàn thành</p>
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE8DC" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#4A5D52', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : v)}
                      tick={{ fill: '#7B8C82', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [formatVND(val), 'Doanh thu']}
                      contentStyle={{
                        backgroundColor: '#14261C',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#FAF7F2',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="revenue" fill="#1B4332" radius={[8, 8, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Status Breakdown + Top Tours */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6">
                <h2 className="font-display text-lg font-semibold text-[#14261C] mb-4">Trạng thái đơn</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#4A5D52]">Chờ xác nhận</span>
                    <span className="font-mono-num font-semibold text-[#92400E]">{stats?.pendingBookings || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A5D52]">Đã xác nhận</span>
                    <span className="font-mono-num font-semibold text-[#166534]">{stats?.confirmedBookings || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A5D52]">Hoàn thành</span>
                    <span className="font-mono-num font-semibold text-[#075985]">{stats?.completedBookings || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A5D52]">Đã hủy</span>
                    <span className="font-mono-num font-semibold text-[#991B1B]">{stats?.cancelledBookings || 0}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E4DCCE] p-6">
                <h2 className="font-display text-lg font-semibold text-[#14261C] mb-4">Top Tour nổi bật</h2>
                {!stats?.topTours?.length ? (
                  <p className="text-xs text-[#7B8C82]">Chưa có dữ liệu đặt tour.</p>
                ) : (
                  <div className="space-y-3.5">
                    {stats.topTours.map((t, i) => (
                      <div key={t.tourId} className="flex items-start justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <div className="font-medium text-[#14261C] truncate">
                            <span className="font-mono-num text-[#C85A32] mr-1.5">0{i + 1}.</span>
                            {t.tourTitle}
                          </div>
                          <div className="text-xs text-[#7B8C82]">{t.bookingCount} đơn đặt</div>
                        </div>
                        <span className="font-mono-num text-xs font-semibold text-[#1B4332] shrink-0">
                          {formatVND(t.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

