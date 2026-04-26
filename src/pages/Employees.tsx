import React, { useState, useMemo } from 'react';
import { Search, Plus, Filter, Download, Upload, MoreVertical, Edit2, Trash2, User, Phone, MapPin, Calendar, Briefcase, ChevronRight, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../store/StoreContext';
import { Employee, Gender, EmployeeStatus } from '../types';
import { calculateAge, calculateSeniority, formatDate, cn } from '../lib/utils';
import * as XLSX from 'xlsx';

export default function EmployeesPage() {
  const { employees, departments, positions, teams, isAdmin } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ dept: '', team: '', pos: '', status: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = 
        e.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = !filters.dept || e.departmentId === filters.dept;
      const matchesTeam = !filters.team || e.teamId === filters.team;
      const matchesPos = !filters.pos || e.positionId === filters.pos;
      const matchesStatus = !filters.status || e.status === filters.status;
      return matchesSearch && matchesDept && matchesTeam && matchesPos && matchesStatus;
    });
  }, [employees, searchTerm, filters]);

  const handleExport = () => {
    const data = filteredEmployees.map(e => ({
      'ID': e.employeeId,
      'Họ tên': e.fullName,
      'Giới tính': e.gender,
      'Ngày sinh': e.birthDate,
      'Bộ phận': departments.find(d => d.id === e.departmentId)?.name,
      'Team': teams.find(t => t.id === e.teamId)?.name,
      'Chức vụ': positions.find(p => p.id === e.positionId)?.name,
      'Ngày vào': e.joinDate,
      'Tình trạng': e.status,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "NhanVien");
    XLSX.writeFile(wb, `DanhSachNhanVien_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      await deleteDoc(doc(db, 'employees', id));
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Tìm theo tên hoặc mã NV..." 
            className="input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <button 
                onClick={() => { setEditingEmployee(null); setShowForm(true); }}
                className="btn-primary flex items-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Mới</span>
              </button>
              <button 
                onClick={handleExport}
                className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
                title="Xuất Excel"
              >
                <Download className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-none">
        <select 
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 focus:ring-2 focus:ring-primary/20"
          value={filters.dept}
          onChange={(e) => setFilters({...filters, dept: e.target.value})}
        >
          <option value="">Tất cả Bộ phận</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select 
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 focus:ring-2 focus:ring-primary/20"
          value={filters.team}
          onChange={(e) => setFilters({...filters, team: e.target.value})}
        >
          <option value="">Tất cả Team</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select 
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 focus:ring-2 focus:ring-primary/20"
          value={filters.status}
          onChange={(e) => setFilters({...filters, status: e.target.value})}
        >
          <option value="">Tất cả Trạng thái</option>
          <option value="Đang làm">Đang làm</option>
          <option value="Nghỉ việc">Nghỉ việc</option>
          <option value="Tạm nghỉ">Tạm nghỉ</option>
        </select>
      </div>

      {/* Employees Table */}
      <div className="card !p-0 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm">Danh Sách Nhân Sự</h3>
            <span className="text-[10px] font-bold text-slate-400">{filteredEmployees.length} Nhân viên</span>
          </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 uppercase text-[10px] tracking-widest border-b border-slate-100">
                <th className="px-5 py-3 font-bold text-left">Nhân Viên</th>
                <th className="px-5 py-3 font-bold text-left">Chức Vụ / Bộ Phận</th>
                <th className="px-5 py-3 font-bold text-center">Thâm Niên</th>
                <th className="px-5 py-3 font-bold text-center">Trạng Thái</th>
                {isAdmin && <th className="px-5 py-3 font-bold text-right">Thao Tác</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-slate-700 font-medium">
              {filteredEmployees.map(emp => {
                const seniority = calculateSeniority(emp.joinDate);
                const dept = departments.find(d => d.id === emp.departmentId);
                const pos = positions.find(p => p.id === emp.positionId);
                
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">
                          {emp.fullName.split(' ').pop()?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{emp.fullName}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-tighter">MSNV: {emp.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-bold text-slate-700">{pos?.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-tight">{dept?.name}</p>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {seniority.toFixed(1)} năm
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={cn(
                        "status-badge",
                        emp.status === 'Đang làm' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      )}>
                        {emp.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={(evt) => { evt.stopPropagation(); setEditingEmployee(emp); setShowForm(true); }}
                            className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty State */}
      {filteredEmployees.length === 0 && (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
          <User className="w-16 h-16 mb-4" />
          <p className="font-medium text-slate-600">Không tìm thấy nhân viên nào</p>
        </div>
      )}

      {/* Employee Form Modal */}
      <AnimatePresence>
        {showForm && (
          <EmployeeForm 
            employee={editingEmployee} 
            onClose={() => setShowForm(false)} 
            departments={departments}
            positions={positions}
            teams={teams}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function EmployeeForm({ employee, onClose, departments, positions, teams }: { 
  employee: Employee | null; 
  onClose: () => void;
  departments: any[];
  positions: any[];
  teams: any[];
}) {
  const [formData, setFormData] = useState<Partial<Employee>>(
    employee || {
      employeeId: '',
      fullName: '',
      gender: 'Nam',
      birthDate: '',
      departmentId: departments[0]?.id || '',
      teamId: teams[0]?.id || '',
      positionId: positions[0]?.id || '',
      joinDate: new Date().toISOString().split('T')[0],
      status: 'Đang làm',
      note: ''
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        updatedAt: serverTimestamp(),
      };
      
      if (employee) {
        await updateDoc(doc(db, 'employees', employee.id), data);
      } else {
        await addDoc(collection(db, 'employees'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }
      onClose();
    } catch (err) {
      console.error(err);
      alert('Đã xảy ra lỗi khi lưu thông tin');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-auto"
      >
        <h2 className="text-xl font-bold text-slate-800 mb-6">{employee ? 'Sửa Nhân Viên' : 'Thêm Nhân Viên Mới'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Mã Nhân Viên *</label>
              <input 
                required
                className="input"
                value={formData.employeeId}
                onChange={e => setFormData({...formData, employeeId: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Họ và Tên *</label>
              <input 
                required
                className="input"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Giới Tính *</label>
              <select 
                className="input"
                value={formData.gender}
                onChange={e => setFormData({...formData, gender: e.target.value as Gender})}
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ngày Sinh *</label>
              <input 
                required
                type="date"
                className="input"
                value={formData.birthDate}
                onChange={e => setFormData({...formData, birthDate: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Bộ Phận *</label>
              <select 
                className="input"
                value={formData.departmentId}
                onChange={e => setFormData({...formData, departmentId: e.target.value})}
              >
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Team *</label>
              <select 
                className="input"
                value={formData.teamId}
                onChange={e => setFormData({...formData, teamId: e.target.value})}
              >
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Chức Vụ *</label>
              <select 
                className="input"
                value={formData.positionId}
                onChange={e => setFormData({...formData, positionId: e.target.value})}
              >
                {positions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ngày Vào Làm *</label>
              <input 
                required
                type="date"
                className="input"
                value={formData.joinDate}
                onChange={e => setFormData({...formData, joinDate: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tình Trạng *</label>
              <select 
                className="input"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as EmployeeStatus})}
              >
                <option value="Đang làm">Đang làm</option>
                <option value="Nghỉ việc">Nghỉ việc</option>
                <option value="Tạm nghỉ">Tạm nghỉ</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ghi Chú</label>
            <textarea 
              rows={3}
              className="input resize-none"
              value={formData.note}
              onChange={e => setFormData({...formData, note: e.target.value})}
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
            >
              HỦY
            </button>
            <button 
              type="submit"
              className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all"
            >
              LƯU THÀNH CÔNG
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
