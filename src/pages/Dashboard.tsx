import React from 'react';
import { Users, UserCheck, UserMinus, CalendarX } from 'lucide-react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStore } from '../store/StoreContext';
import { LEAVE_TYPES, LeaveRecord } from '../types';
import { cn, calculateSeniority } from '../lib/utils';

export default function DashboardPage() {
  const { employees, leaveRecords, departments, positions } = useStore();

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'Đang làm').length;
  const resignedEmployees = employees.filter(e => e.status === 'Nghỉ việc').length;
  
  const today = new Date().toISOString().split('T')[0];
  const leaveToday = leaveRecords.filter(l => l.date === today).length;

  const kpis = [
    { label: 'Tổng Nhân Viên', value: totalEmployees, sub: `+${employees.filter(e => e.status === 'Đang làm' && calculateSeniority(e.joinDate) < 1).length} mới`, color: 'text-slate-800', valueColor: 'text-slate-800' },
    { label: 'Đang làm việc', value: activeEmployees, sub: `${((activeEmployees / totalEmployees) * 100 || 0).toFixed(1)}%`, color: 'text-emerald-600', valueColor: 'text-emerald-600' },
    { label: 'Nghỉ việc', value: resignedEmployees, sub: `${((resignedEmployees / totalEmployees) * 100 || 0).toFixed(1)}%`, color: 'text-rose-500', valueColor: 'text-rose-500' },
    { label: 'Nghỉ hôm nay', value: leaveToday, sub: `${leaveRecords.filter(l => l.date === today && l.type === 'NP').length} NP, ${leaveRecords.filter(l => l.date === today && l.type === 'NO').length} NO`, color: 'text-amber-500', valueColor: 'text-amber-500' },
  ];

  // Dept stats
  const deptStats = departments.map(dept => {
    const deptEmployees = employees.filter(e => e.departmentId === dept.id);
    return {
      name: dept.name,
      total: deptEmployees.length,
      active: deptEmployees.filter(e => e.status === 'Đang làm').length,
      male: deptEmployees.filter(e => e.gender === 'Nam').length,
      female: deptEmployees.filter(e => e.gender === 'Nữ').length,
    };
  });

  // Leave stats chart data (by type)
  const leaveByType = Object.keys(LEAVE_TYPES).map(type => {
    return {
      name: LEAVE_TYPES[type as keyof typeof LEAVE_TYPES].label,
      count: leaveRecords.filter(l => l.type === type).length,
      color: LEAVE_TYPES[type as keyof typeof LEAVE_TYPES].color.replace('text-', '#').replace('-600', ''), // Rough mapping
    };
  });

  const COLORS = ['#2563EB', '#16A34A', '#EA580C', '#DC2626', '#9333EA', '#94A3B8'];

  return (
    <div className="space-y-6 pb-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div 
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-5"
          >
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{kpi.label}</p>
            <div className="flex items-end gap-2">
              <h2 className={cn("text-3xl font-bold", kpi.valueColor)}>{String(kpi.value).padStart(2, '0')}</h2>
              <span className="text-[10px] text-slate-400 font-bold mb-1 uppercase truncate">{kpi.sub}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Dept Table */}
        <div className="lg:col-span-2 overflow-hidden flex flex-col card !p-0">
          <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm">Phân Loại Theo Bộ Phận</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 uppercase text-[10px] tracking-widest border-b border-slate-100">
                  <th className="px-5 py-3 font-bold text-left">Bộ phận</th>
                  <th className="px-5 py-3 font-bold text-center">Tổng</th>
                  <th className="px-5 py-3 font-bold text-center text-emerald-600">Đang làm</th>
                  <th className="px-5 py-3 font-bold text-center">Nam</th>
                  <th className="px-5 py-3 font-bold text-center">Nữ</th>
                  <th className="px-5 py-3 font-bold text-right">Tình Trạng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-700 font-medium">
                {deptStats.map(stat => (
                  <tr key={stat.name} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4 flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      {stat.name}
                    </td>
                    <td className="px-5 py-4 text-center">{stat.total}</td>
                    <td className="px-5 py-4 text-center text-emerald-600 font-bold">{stat.active}</td>
                    <td className="px-5 py-4 text-center">{stat.male}</td>
                    <td className="px-5 py-4 text-center">{stat.female}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 text-[10px]">
                        {((stat.active / (stat.total || 1)) * 100).toFixed(0)}%
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="bg-blue-500 h-full transition-all" style={{ width: `${(stat.active / (stat.total || 1)) * 100}%` }}></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50/80">
                <tr className="text-[10px] font-black uppercase tracking-widest text-slate-800">
                  <td className="px-5 py-3">TỔNG CỘNG</td>
                  <td className="text-center">{totalEmployees}</td>
                  <td className="text-center text-emerald-600">{activeEmployees}</td>
                  <td className="text-center">{employees.filter(e => e.gender === 'Nam').length}</td>
                  <td className="text-center">{employees.filter(e => e.gender === 'Nữ').length}</td>
                  <td className="text-right">100%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Right side: Today's Leaves Feed */}
        <div className="space-y-6">
          <div className="card !p-0">
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800 text-sm">Nghỉ Hôm Nay</h3>
              <span className="text-[10px] font-bold text-slate-400">{leaveToday} Lượt</span>
            </div>
            <div className="p-4 flex flex-col gap-3">
              {leaveRecords.filter(l => l.date === today).slice(0, 4).map(l => {
                const emp = employees.find(e => e.id === l.employeeId);
                const typeInfo = LEAVE_TYPES[l.type];
                return (
                  <div key={l.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px]", typeInfo.bgColor, typeInfo.color)}>
                        {l.type}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">{emp?.fullName || 'NV'}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Team {employees.find(e => e.id === l.employeeId)?.teamId || '?'} • {l.session}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
              {leaveToday === 0 && <p className="text-center py-4 text-xs text-slate-400 font-bold">Không có bản ghi hôm nay</p>}
              <button className="w-full py-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black text-slate-400 hover:text-primary hover:border-primary transition-all mt-2 uppercase tracking-widest">
                XEM CHI TIẾT
              </button>
            </div>
          </div>

          <div className="bg-blue-600 rounded-2xl p-5 text-white custom-shadow relative overflow-hidden">
            <h4 className="text-[10px] font-black opacity-80 uppercase mb-4 tracking-widest text-blue-100">Cơ cấu Chức vụ</h4>
            <div className="space-y-4">
              {positions.slice(0, 3).map(p => {
                const count = employees.filter(e => e.positionId === p.id).length;
                const pct = (count / (totalEmployees || 1)) * 100;
                return (
                  <div key={p.id}>
                    <div className="flex justify-between items-center text-[10px] font-bold mb-1">
                      <span>{p.name}</span>
                      <span>{count} ({pct.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full h-1 bg-blue-500 rounded-full">
                      <div className="bg-white h-full rounded-full" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
