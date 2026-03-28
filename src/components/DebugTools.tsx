import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { Settings, Shield, User, Users, Briefcase, Search, X, ChevronRight, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ROLES = [
  { label: 'Super Admin', value: 'Super Admin', icon: Shield, color: 'text-red-600', bg: 'bg-red-50' },
  { label: 'Ban quản lý KCN/CCN', value: 'Ban quản lý KCN/CCN', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Chuyên viên chuyên ngành', value: 'Chuyên viên chuyên ngành', icon: User, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Chủ đầu tư hạ tầng', value: 'Chủ đầu tư hạ tầng', icon: Building2, color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Doanh nghiệp thứ cấp', value: 'Doanh nghiệp thứ cấp', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Thanh tra/kiểm tra', value: 'Thanh tra/kiểm tra', icon: Search, color: 'text-slate-600', bg: 'bg-slate-50' },
  { label: 'Lãnh đạo', value: 'Lãnh đạo', icon: Settings, color: 'text-purple-600', bg: 'bg-purple-50' },
];

export const DebugTools: React.FC = () => {
  const { user, switchUserRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95 group relative"
      >
        {isOpen ? <X size={20} /> : <Settings size={20} className="group-hover:rotate-90 transition-transform duration-500" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <Settings size={14} />
                Bộ điều chỉnh vai trò
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 font-medium">
                Thay đổi vai trò hiện tại để kiểm tra quyền hạn (Mocking)
              </p>
            </div>

            <div className="p-2 max-h-[400px] overflow-y-auto custom-scrollbar">
              <div className="px-2 py-1 mb-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chọn vai trò</span>
              </div>
              {ROLES.map((role) => {
                const Icon = role.icon;
                const isActive = user.role === role.value;
                return (
                  <button
                    key={role.label}
                    onClick={() => {
                      switchUserRole(role.value);
                      // Don't close immediately to show feedback
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all mb-1 group ${
                      isActive ? 'bg-slate-900 text-white shadow-lg' : 'hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isActive ? 'bg-white/10' : role.bg}`}>
                        <Icon size={16} className={isActive ? 'text-white' : role.color} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold">{role.label}</div>
                        <div className={`text-[9px] ${isActive ? 'text-slate-400' : 'text-slate-400'}`}>
                          {role.value}
                        </div>
                      </div>
                    </div>
                    {isActive ? (
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                    ) : (
                      <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden shrink-0">
                  <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-900 truncate">{user.name}</div>
                  <div className="text-[9px] text-slate-500 truncate">Vai trò: {user.role}</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
