import React, { useState, useMemo } from 'react';
import { Calendar, Plus, Search, CalendarDays, User, ChevronLeft, ChevronRight, X, Clock, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, deleteDoc, doc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../store/StoreContext';
import { LeaveRecord, LeaveType, LeaveSession, LEAVE_TYPES } from '../types';
import { formatDate, cn } from '../lib/utils';

export default function LeavePage() {
  const { leaveRecords, employees, isAdmin } = useStore();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showForm, setShowForm] = useState(false);

  const leavesToday = useMemo(() => {
    return leaveRecords.filter(l => l.date === selectedDate);
  }, [leaveRecords, selectedDate]);

  const leavesGrouped = useMemo(() => {
    const groups: Record<string, LeaveRecord[]> = {};
    leavesToday.forEach(l => {
      if (!groups[l.type]) groups[l.type] = [];
      groups[l.type].push(l);
    });
    return groups;
  }, [leavesToday]);

  const handleDelete = async (id: string) => {
    if (confirm('Xóa đơn nghỉ này?')) {
      await deleteDoc(doc(db, 'leaveRecords', id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Date Picker Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button 
              onClick={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() - 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="px-3 flex items-center gap-2 font-bold text-slate-700 min-w-[140px] justify-center">
              <CalendarDays className="w-4 h-4 text-primary" />
              {selectedDate === new Date().toISOString().split('T')[0] ? 'Hôm nay' : formatDate(selectedDate)}
            </div>
            <button 
              onClick={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() + 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
          <input 
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input !py-1.5 !px-3 w-40 text-sm hidden sm:block"
          />
        </div>

        {isAdmin && (
          <button 
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Nghỉ</span>
          </button>
        )}
      </div>

      {/* Summary Chips */}
      <div className="flex flex-wrap gap-2">
        <div className="px-4 py-2 bg-slate-800 text-white rounded-full text-xs font-bold flex items-center gap-2">
          Tổng nghỉ: {leavesToday.length}
        </div>
        {Object.entries(leavesGrouped).map(([type, items]) => (
          <div 
            key={type} 
            className={cn(
              "px-4 py-2 rounded-full text-xs font-bold border flex items-center gap-2",
              LEAVE_TYPES[type as LeaveType].bgColor,
              LEAVE_TYPES[type as LeaveType].color,
              "border-current/20"
            )}
          >
            {LEAVE_TYPES[type as LeaveType].label}: {(items as LeaveRecord[]).length}
          </div>
        ))}
      </div>

      {/* Leave Cards */}
      <div className="space-y-4">
        {leavesToday.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center opacity-30">
            <Calendar className="w-16 h-16 mb-4" />
            <p className="font-medium text-slate-600">Không có bản ghi nghỉ phép</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leavesToday.map((l) => {
              const emp = employees.find(e => e.id === l.employeeId);
              return (
                <motion.div 
                  key={l.id}
                  layoutId={l.id}
                  className="card flex items-center gap-4 relative"
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex flex-col items-center justify-center font-black text-lg shadow-sm border border-current/10 shrink-0",
                    LEAVE_TYPES[l.type].bgColor,
                    LEAVE_TYPES[l.type].color
                  )}>
                    {l.type}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-800 truncate">{emp ? emp.fullName : 'NV Không tồn tại'}</h4>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {l.session}
                      </span>
                      {l.reason && (
                        <span className="truncate border-l border-slate-200 pl-3">
                          {l.reason}
                        </span>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <button 
                      onClick={() => handleDelete(l.id)}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <LeaveForm 
            onClose={() => setShowForm(false)} 
            employees={employees.filter(e => e.status === 'Đang làm')}
            selectedDate={selectedDate}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function LeaveForm({ onClose, employees, selectedDate }: { 
  onClose: () => void;
  employees: any[];
  selectedDate: string;
}) {
  const [formData, setFormData] = useState<Partial<LeaveRecord>>({
    employeeId: '',
    date: selectedDate,
    session: 'Cả ngày',
    type: 'NP',
    reason: ''
  });
  const [searchEmp, setSearchEmp] = useState('');

  const filteredEmps = useMemo(() => {
    if (!searchEmp) return employees.slice(0, 5);
    return employees.filter(e => 
      e.fullName.toLowerCase().includes(searchEmp.toLowerCase()) || 
      e.employeeId.includes(searchEmp)
    );
  }, [employees, searchEmp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) return alert('Vui lòng chọn nhân viên');
    try {
      await addDoc(collection(db, 'leaveRecords'), {
        ...formData,
        createdAt: serverTimestamp(),
      });
      onClose();
    } catch (err) {
      alert('Lỗi khi thêm đơn nghỉ');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Đơn Nghỉ Mới</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Chọn Nhân Viên *</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Tìm tên hoặc mã..."
                className="input mb-2"
                value={searchEmp}
                onChange={e => setSearchEmp(e.target.value)}
              />
              <div className="space-y-1 max-h-32 overflow-auto bg-slate-50 p-2 rounded-lg border border-slate-100">
                {filteredEmps.map(e => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => {
                      setFormData({...formData, employeeId: e.id});
                      setSearchEmp(e.fullName);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                      formData.employeeId === e.id ? "bg-primary text-white" : "hover:bg-slate-100 text-slate-700"
                    )}
                  >
                    <div className="font-bold">{e.fullName}</div>
                    <div className={cn("text-[10px]", formData.employeeId === e.id ? "text-white/70" : "text-slate-400")}>ID: {e.employeeId}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ngày Nghỉ *</label>
              <input 
                type="date" 
                className="input" 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Buổi *</label>
              <select 
                className="input"
                value={formData.session}
                onChange={e => setFormData({...formData, session: e.target.value as LeaveSession})}
              >
                <option value="Cả ngày">Cả ngày</option>
                <option value="Sáng">Sáng</option>
                <option value="Chiều">Chiều</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Loại Nghỉ *</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(LEAVE_TYPES) as LeaveType[]).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({...formData, type})}
                  className={cn(
                    "py-2 rounded-lg border text-xs font-bold transition-all",
                    formData.type === type 
                      ? `${LEAVE_TYPES[type].bgColor} ${LEAVE_TYPES[type].color} border-current` 
                      : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
                  )}
                >
                  {LEAVE_TYPES[type].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Lý do</label>
            <input 
              className="input"
              value={formData.reason}
              onChange={e => setFormData({...formData, reason: e.target.value})}
              placeholder="VD: Việc gia đình, ốm sốt..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50">HỦY</button>
            <button type="submit" className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100">XÁC NHẬN</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
