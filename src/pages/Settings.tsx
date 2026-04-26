import React, { useState } from 'react';
import { Plus, Trash2, Shield, Layout, AlertTriangle, Key, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, deleteDoc, doc, updateDoc, writeBatch, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../store/StoreContext';
import { cn } from '../lib/utils';

export default function SettingsPage() {
  const { departments, positions, teams, settings, isAdmin } = useStore();
  const [newPIN, setNewPIN] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'categories' | 'security'>('categories');

  if (!isAdmin) return null;

  const handleUpdatePIN = async () => {
    if (newPIN.length !== 4) return alert('Mã PIN phải có 4 chữ số');
    await updateDoc(doc(db, 'settings', 'config'), { adminPin: newPIN });
    setNewPIN('');
    alert('Đã cập nhật mã PIN thành công');
  };

  const handleClearData = async () => {
    if (confirm('BẠN CÓ CHẮC CHẮN MUỐN XÓA TOÀN BỘ DỮ LIỆU? Hành động này không thể hoàn tác!')) {
      const batch = writeBatch(db);
      
      const collections = ['employees', 'leaveRecords'];
      for (const col of collections) {
        const snapshot = await getDocs(collection(db, col));
        snapshot.docs.forEach(d => batch.delete(d.ref));
      }
      
      await batch.commit();
      setShowClearConfirm(false);
      alert('Đã xóa sạch dữ liệu thực thi');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Settings Navigation */}
      <div className="flex bg-white p-1 rounded-xl border border-slate-200">
        <button 
          onClick={() => setActiveTab('categories')}
          className={cn(
            "flex-1 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
            activeTab === 'categories' ? "bg-primary text-white shadow-md shadow-blue-100" : "text-slate-500 hover:bg-slate-50"
          )}
        >
          <Layout className="w-4 h-4" />
          Danh Mục
        </button>
        <button 
          onClick={() => setActiveTab('security')}
          className={cn(
            "flex-1 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
            activeTab === 'security' ? "bg-primary text-white shadow-md shadow-blue-100" : "text-slate-500 hover:bg-slate-50"
          )}
        >
          <Shield className="w-4 h-4" />
          Bảo Mật
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'categories' ? (
          <motion.div 
            key="categories"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="space-y-4"
          >
            <CategoryManager title="Bộ Phận" col="departments" items={departments} />
            <CategoryManager title="Chức Vụ" col="positions" items={positions} />
            <CategoryManager title="Team" col="teams" items={teams} />
          </motion.div>
        ) : (
          <motion.div 
            key="security"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="space-y-4"
          >
            {/* PIN Change */}
            <div className="card space-y-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Key className="w-5 h-5 text-primary" />
                Thay Đổi Mã PIN Admin
              </h3>
              <div className="flex gap-2">
                <input 
                  type="password" 
                  maxLength={4}
                  placeholder="PIN mới (4 số)..." 
                  className="input flex-1"
                  value={newPIN}
                  onChange={(e) => setNewPIN(e.target.value.replace(/\D/g, ''))}
                />
                <button 
                  onClick={handleUpdatePIN}
                  className="btn-primary px-6"
                >
                  Cập nhật
                </button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="card border-red-100 bg-red-50/30 space-y-4">
              <h3 className="font-bold text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Danger Zone
              </h3>
              <p className="text-sm text-red-600/80">Xóa vĩnh viễn toàn bộ danh sách nhân viên và lịch sử nghỉ phép. Các danh mục cài đặt sẽ được giữ lại.</p>
              <button 
                onClick={handleClearData}
                className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-100 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-5 h-5" />
                XÓA TẤT CẢ DỮ LIỆU
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CategoryManager({ title, col, items }: { title: string, col: string, items: any[] }) {
  const [newItem, setNewItem] = useState('');

  const handleAdd = async () => {
    if (!newItem.trim()) return;
    await addDoc(collection(db, col), { name: newItem });
    setNewItem('');
  };

  const handleDelete = async (id: string) => {
    if (confirm(`Xóa ${title.toLowerCase()} này?`)) {
      await deleteDoc(doc(db, col, id));
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-800">{title}</h3>
        <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{items.length}</span>
      </div>
      
      <div className="space-y-2 mb-4 max-h-48 overflow-auto">
        {items.map(item => (
          <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg group">
            <span className="text-sm font-medium text-slate-700">{item.name}</span>
            <button 
              onClick={() => handleDelete(item.id)}
              className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          placeholder={`Thêm ${title.toLowerCase()}...`}
          className="input text-sm"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
        />
        <button 
          onClick={handleAdd}
          className="p-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
