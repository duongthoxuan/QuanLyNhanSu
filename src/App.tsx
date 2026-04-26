import React, { useState } from 'react';
import { LayoutDashboard, Users, CalendarDays, Settings, LogIn, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from './store/StoreContext';
import { cn } from './lib/utils';
import DashboardPage from './pages/Dashboard';
import EmployeesPage from './pages/Employees';
import LeavePage from './pages/Leave';
import SettingsPage from './pages/Settings';
import LoginPage from './pages/Login';

type Tab = 'dashboard' | 'employees' | 'leave' | 'settings';

export default function App() {
  const { isAdmin, setIsAdmin, loading } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showLogin, setShowLogin] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'TỔNG HỢP', icon: LayoutDashboard },
    { id: 'employees', label: 'NHÂN VIÊN', icon: Users },
    { id: 'leave', label: 'NGHỈ PHÉP', icon: CalendarDays },
    ...(isAdmin ? [{ id: 'settings', label: 'CÀI ĐẶT', icon: Settings }] : []),
  ];

  const handleLogout = () => {
    setIsAdmin(false);
    setActiveTab('dashboard');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardPage />;
      case 'employees': return <EmployeesPage />;
      case 'leave': return <LeavePage />;
      case 'settings': return isAdmin ? <SettingsPage /> : <DashboardPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Users className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">QUẢN LÝ NHÂN SỰ v2.0</h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Bộ phận: Sản xuất & Vận chuyển</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAdmin ? (
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-700 leading-tight">Admin Account</p>
                <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Quyền Quản Trị</span>
              </div>
              <button 
                onClick={handleLogout}
                className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white custom-shadow flex items-center justify-center text-slate-500 font-bold hover:bg-red-50 hover:text-red-600 transition-all"
                title="Đăng xuất"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setShowLogin(true)}
              className="btn-primary"
            >
              ADMIN LOGIN
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 sm:p-6 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 px-6 flex gap-8 overflow-x-auto scrollbar-none shrink-0">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={cn(
                "py-4 px-2 font-bold text-sm flex items-center gap-2 transition-all whitespace-nowrap",
                isActive ? "border-b-2 border-blue-600 text-blue-600" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && <LoginPage onClose={() => setShowLogin(false)} />}
      </AnimatePresence>
    </div>
  );
}
