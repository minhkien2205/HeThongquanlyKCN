import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  X, 
  Lock, 
  Unlock, 
  Plus, 
  User, 
  Users, 
  Building2, 
  Edit3, 
  Trash2,
  Droplets
} from 'lucide-react';
import { Folder, FolderPermission } from '../types';
import { toast } from 'sonner';

interface FolderPermissionsModalProps {
  folder: Folder;
  onClose: () => void;
  setFolders: React.Dispatch<React.SetStateAction<Folder[]>>;
  logAudit: (action: string, details: string, folderId?: string) => void;
}

const FolderPermissionsModal: React.FC<FolderPermissionsModalProps> = ({ folder, onClose, setFolders, logAudit }) => {
  const [permissions, setPermissions] = useState<FolderPermission[]>(folder.permissions);
  const [isInheriting, setIsInheriting] = useState(folder.isInheriting);
  const [isWatermarkEnabled, setIsWatermarkEnabled] = useState(folder.isWatermarkEnabled);
  const [showTargetSelector, setShowTargetSelector] = useState<{ permId: string; type: 'USER' | 'ROLE' | 'DEPARTMENT' } | null>(null);

  // Mock data for selection
  const MOCK_TARGETS = {
    USER: [
      { id: 'u1', name: 'Nguyễn Văn A' },
      { id: 'u2', name: 'Trần Thị B' },
      { id: 'u3', name: 'Lê Văn C' }
    ],
    ROLE: [
      { id: 'r1', name: 'Quản trị viên' },
      { id: 'r2', name: 'Chuyên viên OCR' },
      { id: 'r3', name: 'Lãnh đạo' }
    ],
    DEPARTMENT: [
      { id: 'd1', name: 'Phòng Kế hoạch' },
      { id: 'd2', name: 'Phòng Kỹ thuật' },
      { id: 'd3', name: 'Ban Quản lý KCN' }
    ]
  };

  const handleAddPermission = () => {
    const newPermission: FolderPermission = {
      id: `p-${Date.now()}`,
      targetId: '',
      targetName: 'Chọn đối tượng...',
      targetType: 'USER',
      level: 'VIEWER'
    };
    setPermissions([...permissions, newPermission]);
  };

  const handleRemovePermission = (id: string) => {
    setPermissions(permissions.filter(p => p.id !== id));
  };

  const handleSelectTarget = (permId: string, targetId: string, targetName: string) => {
    setPermissions(permissions.map(p => p.id === permId ? { ...p, targetId, targetName } : p));
    setShowTargetSelector(null);
  };

  const handleSave = () => {
    setFolders(prev => prev.map(f => 
      f.id === folder.id 
        ? { ...f, permissions, isInheriting, isWatermarkEnabled, updatedAt: new Date().toISOString() }
        : f
    ));
    logAudit('UPDATE_PERMISSIONS', `Updated permissions for folder "${folder.name}" (${folder.id}). Inheritance: ${isInheriting}, Watermark: ${isWatermarkEnabled}`);
    toast.success('Đã cập nhật phân quyền thư mục');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
              <Shield size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Phân quyền thư mục</h2>
              <p className="text-sm text-slate-500 font-bold">{folder.path}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Inheritance Toggle */}
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-3xl border border-blue-100">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${isInheriting ? 'bg-blue-600 text-white' : 'bg-white text-blue-600 shadow-sm'}`}>
                  {isInheriting ? <Lock size={18} /> : <Unlock size={18} />}
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Kế thừa quyền</p>
                  <p className="text-[10px] text-slate-500 font-medium">Từ thư mục cha</p>
                </div>
              </div>
              <button 
                onClick={() => setIsInheriting(!isInheriting)}
                className={`w-12 h-6 rounded-full transition-all relative ${isInheriting ? 'bg-blue-600' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isInheriting ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            {/* Watermark Toggle */}
            <div className="flex items-center justify-between p-4 bg-amber-50 rounded-3xl border border-amber-100">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${isWatermarkEnabled ? 'bg-amber-600 text-white' : 'bg-white text-amber-600 shadow-sm'}`}>
                  <Droplets size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Đóng dấu chìm</p>
                  <p className="text-[10px] text-slate-500 font-medium">Bảo mật Watermark</p>
                </div>
              </div>
              <button 
                onClick={() => setIsWatermarkEnabled(!isWatermarkEnabled)}
                className={`w-12 h-6 rounded-full transition-all relative ${isWatermarkEnabled ? 'bg-amber-600' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isWatermarkEnabled ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>

          {/* Permissions List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Danh sách phân quyền</h3>
              <button 
                onClick={handleAddPermission}
                className="flex items-center gap-2 text-xs font-black text-blue-600 hover:underline"
              >
                <Plus size={14} />
                Thêm đối tượng
              </button>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {permissions.map((perm) => (
                <div key={perm.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group relative">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm">
                    {perm.targetType === 'USER' ? <User size={18} /> : perm.targetType === 'ROLE' ? <Shield size={18} /> : <Building2 size={18} />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-slate-900">{perm.targetName}</p>
                      <button 
                        onClick={() => setShowTargetSelector({ permId: perm.id, type: perm.targetType })}
                        className="p-1 hover:bg-slate-200 rounded-md text-slate-400"
                      >
                        <Edit3 size={12} />
                      </button>
                    </div>
                    <select 
                      value={perm.targetType}
                      onChange={(e) => {
                        const newType = e.target.value as FolderPermission['targetType'];
                        setPermissions(permissions.map(p => p.id === perm.id ? { ...p, targetType: newType, targetId: '', targetName: 'Chọn đối tượng...' } : p));
                      }}
                      className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter bg-transparent outline-none"
                    >
                      <option value="USER">USER</option>
                      <option value="ROLE">ROLE</option>
                      <option value="DEPARTMENT">DEPARTMENT</option>
                    </select>
                  </div>
                  <select 
                    value={perm.level}
                    onChange={(e) => {
                      const newLevel = e.target.value as FolderPermission['level'];
                      setPermissions(permissions.map(p => p.id === perm.id ? { ...p, level: newLevel } : p));
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="VIEWER">Viewer (Chỉ xem)</option>
                    <option value="EDITOR">Editor (Chỉnh sửa)</option>
                    <option value="MANAGER">Manager (Quản lý)</option>
                  </select>
                  <button 
                    onClick={() => handleRemovePermission(perm.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>

                  {/* Target Selector Dropdown */}
                  {showTargetSelector?.permId === perm.id && (
                    <div className="absolute top-full left-14 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl py-2 w-48 z-20">
                      {MOCK_TARGETS[showTargetSelector.type].map(target => (
                        <button 
                          key={target.id}
                          onClick={() => handleSelectTarget(perm.id, target.id, target.name)}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          {target.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {permissions.length === 0 && (
                <div className="text-center py-8 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                  <Users className="mx-auto text-slate-300 mb-2" size={32} />
                  <p className="text-sm text-slate-400 font-medium">Chưa có phân quyền riêng biệt cho thư mục này</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all"
          >
            Hủy
          </button>
          <button 
            onClick={handleSave}
            className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Lưu thay đổi
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default FolderPermissionsModal;
