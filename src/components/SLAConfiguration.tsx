import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { SLARule } from '../types';
import { MOCK_SLA_RULES } from '../data/mockData';
import { AlertCircle, Save, Plus, Trash2, X, Clock, Bell, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';

interface SLAConfigurationProps {
  onClose: () => void;
}

export const SLAConfiguration: React.FC<SLAConfigurationProps> = ({ onClose }) => {
  const { user } = useAuth();
  const [rules, setRules] = useState<SLARule[]>(MOCK_SLA_RULES);
  const [editingRule, setEditingRule] = useState<Partial<SLARule> | null>(null);

  // RBAC Guard
  if (user?.role !== 'Super Admin' && user?.role !== 'Admin') {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
          <div className="p-8 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-6">
              <AlertCircle size={40} />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-2 font-serif italic tracking-tighter">403 Access Denied</h2>
            <p className="text-slate-500 font-medium">
              Bạn không có quyền truy cập vào chức năng Cấu hình SLA. Chỉ Quản trị viên mới được phép thực hiện.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const handleSave = () => {
    if (!editingRule?.ticketType || !editingRule.commitmentTime || !editingRule.reminderTime || !editingRule.escalationAction) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    const newRule: SLARule = {
      id: editingRule.id || `sla-${Date.now()}`,
      ticketType: editingRule.ticketType,
      commitmentTime: Number(editingRule.commitmentTime),
      reminderTime: Number(editingRule.reminderTime),
      escalationAction: editingRule.escalationAction,
      status: 'active',
      createdAt: editingRule.id ? (editingRule.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let oldRule = null;
    if (editingRule.id) {
      oldRule = rules.find(r => r.id === editingRule.id);
      setRules(rules.map(r => r.id === editingRule.id ? newRule : r));
      toast.success('Cập nhật cấu hình SLA thành công');
    } else {
      setRules([...rules, newRule]);
      toast.success('Thêm mới cấu hình SLA thành công');
    }

    // Ghi vết Kiểm toán Cấu hình
    console.log('Audit Log - SLA Config Changed:', {
      userId: user.id,
      userName: user.fullName,
      time: new Date().toISOString(),
      ip: '192.168.1.100', // Mock IP
      oldValue: oldRule,
      newValue: newRule
    });

    setEditingRule(null);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Clock className="text-indigo-600" size={24} />
              CẤU HÌNH SLA & LEO THANG
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-1">Thiết lập thời gian cam kết xử lý và cảnh báo tự động</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto bg-slate-50/50">
          <div className="mb-6 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Danh sách Quy tắc SLA</h3>
            <button 
              onClick={() => setEditingRule({})}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus size={18} />
              Thêm Quy tắc
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-8">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <th className="p-4">Loại Ticket</th>
                  <th className="p-4">Thời gian tối đa (Giờ)</th>
                  <th className="p-4">Nhắc trước hạn (Giờ)</th>
                  <th className="p-4">Hành động leo thang</th>
                  <th className="p-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rules.map(rule => (
                  <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-semibold text-slate-800">{rule.ticketType}</td>
                    <td className="p-4 text-slate-600">{rule.commitmentTime}h</td>
                    <td className="p-4 text-slate-600">
                      <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-md text-sm font-medium">
                        <Bell size={14} /> {rule.reminderTime}h
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">
                      <span className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-md text-sm font-medium">
                        <AlertTriangle size={14} /> {rule.escalationAction}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setEditingRule(rule)}
                        className="text-indigo-600 hover:text-indigo-800 font-medium text-sm px-3 py-1 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                      >
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))}
                {rules.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">Chưa có quy tắc SLA nào được thiết lập.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {editingRule && (
            <div className="bg-white rounded-xl border border-indigo-100 p-6 shadow-md relative">
              <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                {editingRule.id ? 'Chỉnh sửa Quy tắc' : 'Thêm Quy tắc mới'}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Loại Ticket</label>
                  <select 
                    value={editingRule.ticketType || ''}
                    onChange={e => setEditingRule({...editingRule, ticketType: e.target.value})}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50"
                  >
                    <option value="">-- Chọn loại Ticket --</option>
                    <option value="Hạ tầng">Hạ tầng</option>
                    <option value="Môi trường">Môi trường</option>
                    <option value="Hành chính">Hành chính</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Thời gian tối đa (Giờ)</label>
                  <input 
                    type="number" 
                    value={editingRule.commitmentTime || ''}
                    onChange={e => setEditingRule({...editingRule, commitmentTime: Number(e.target.value)})}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50"
                    placeholder="Ví dụ: 24"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Thời điểm nhắc trước hạn (Giờ)</label>
                  <input 
                    type="number" 
                    value={editingRule.reminderTime || ''}
                    onChange={e => setEditingRule({...editingRule, reminderTime: Number(e.target.value)})}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50"
                    placeholder="Ví dụ: 4"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Hành động leo thang khi quá hạn</label>
                  <select 
                    value={editingRule.escalationAction || ''}
                    onChange={e => setEditingRule({...editingRule, escalationAction: e.target.value})}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50"
                  >
                    <option value="">-- Chọn hành động --</option>
                    <option value="Gửi Email báo cáo Trưởng phòng">Gửi Email báo cáo Trưởng phòng</option>
                    <option value="Gửi Zalo báo cáo Ban Giám đốc">Gửi Zalo báo cáo Ban Giám đốc</option>
                    <option value="Tự động chuyển cho người khác">Tự động chuyển cho người khác</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setEditingRule(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-bold text-sm hover:bg-slate-200 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleSave}
                  className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-md shadow-indigo-200"
                >
                  <Save size={18} />
                  Lưu Cấu hình
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default SLAConfiguration;
