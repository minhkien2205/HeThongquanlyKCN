import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { User, Phone, Mail, Shield, Building, Camera, Lock, CheckCircle, AlertCircle } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuth() as any; // Cast to any for now as we'll update the context
  const [activeTab, setActiveTab] = useState<'info' | 'password'>('info');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Profile Form State
  const [profileData, setProfileData] = useState({
    phone: user?.phone || '',
    avatar: user?.avatar || '',
  });

  // Password Form State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      await updateProfile(profileData);
      setMessage({ type: 'success', text: 'Cập nhật hồ sơ thành công' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Có lỗi xảy ra' });
    } finally {
      setIsSaving(false);
    }
  };

  const validatePassword = (pass: string) => {
    const minLength = pass.length >= 8;
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);

    return minLength && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setPasswordErrors({});
    setMessage(null);

    const errors: Record<string, string> = {};

    // Basic validations
    if (!passwordData.currentPassword) errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại.';
    if (!passwordData.newPassword) errors.newPassword = 'Vui lòng nhập mật khẩu mới.';
    if (!passwordData.confirmPassword) errors.confirmPassword = 'Vui lòng xác nhận mật khẩu mới.';

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      setIsSaving(false);
      return;
    }

    // Business logic validations
    if (passwordData.newPassword === passwordData.currentPassword) {
      errors.newPassword = 'Mật khẩu mới không được trùng với mật khẩu hiện tại.';
    }

    if (!validatePassword(passwordData.newPassword)) {
      errors.newPassword = 'Mật khẩu phải dài tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.';
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp.';
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      setIsSaving(false);
      return;
    }

    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      setMessage({ type: 'success', text: 'Đổi mật khẩu thành công. Hệ thống sẽ đăng xuất...' });
      // Logout is handled by the context
    } catch (error: any) {
      if (error.message === 'Mật khẩu hiện tại không chính xác.') {
        setPasswordErrors({ currentPassword: error.message });
      } else {
        setMessage({ type: 'error', text: error.message || 'Có lỗi xảy ra' });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[26px] font-black text-slate-900 tracking-tighter font-verdana italic">Hồ sơ cá nhân</h1>
        <p className="text-slate-500 font-medium">Quản lý thông tin cá nhân và bảo mật tài khoản của bạn</p>
      </div>

      <div className="flex gap-1 mb-8 bg-slate-100 p-1 rounded-xl w-fit">
        <button 
          onClick={() => setActiveTab('info')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
            activeTab === 'info' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Thông tin cơ bản
        </button>
        <button 
          onClick={() => setActiveTab('password')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
            activeTab === 'password' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Đổi mật khẩu
        </button>
      </div>

      <AnimatePresence mode="wait">
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
            }`}
          >
            {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span className="text-sm font-bold">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {activeTab === 'info' ? (
          <form onSubmit={handleProfileUpdate} className="p-8">
            <div className="flex flex-col md:flex-row gap-12">
              {/* Avatar Section */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full bg-slate-100 flex items-center justify-center text-4xl font-black text-slate-400 border-4 border-white shadow-lg overflow-hidden">
                    {profileData.avatar ? (
                      <img 
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profileData.avatar}`} 
                        alt="Avatar" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user?.fullName.charAt(0)
                    )}
                  </div>
                  <button 
                    type="button"
                    onClick={() => setProfileData({ ...profileData, avatar: Math.random().toString(36).substring(7) })}
                    className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all active:scale-90"
                  >
                    <Camera size={18} />
                  </button>
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ảnh đại diện</p>
              </div>

              {/* Form Fields */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <User size={12} /> Họ và tên
                  </label>
                  <input 
                    type="text" 
                    value={user?.fullName} 
                    disabled 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Mail size={12} /> Email đăng nhập
                  </label>
                  <input 
                    type="email" 
                    value={user?.email} 
                    disabled 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Phone size={12} /> Số điện thoại
                  </label>
                  <input 
                    type="tel" 
                    value={profileData.phone} 
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Shield size={12} /> Vai trò hiện tại
                  </label>
                  <input 
                    type="text" 
                    value={user?.role} 
                    disabled 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Building size={12} /> Phòng ban / Đơn vị
                  </label>
                  <input 
                    type="text" 
                    value={user?.position || 'Ban Quản lý Khu công nghiệp'} 
                    disabled 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="mt-12 flex justify-end">
              <button 
                type="submit"
                disabled={isSaving}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handlePasswordChange} className="p-8 max-w-lg mx-auto">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Lock size={12} /> Mật khẩu hiện tại
                </label>
                <input 
                  type="password" 
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-white border ${passwordErrors.currentPassword ? 'border-red-500' : 'border-slate-200'} rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all`}
                  placeholder="••••••••"
                />
                {passwordErrors.currentPassword && (
                  <p className="text-xs font-bold text-red-600 mt-1">{passwordErrors.currentPassword}</p>
                )}
              </div>

              <div className="h-px bg-slate-100" />

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Lock size={12} /> Mật khẩu mới
                </label>
                <input 
                  type="password" 
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-white border ${passwordErrors.newPassword ? 'border-red-500' : 'border-slate-200'} rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all`}
                  placeholder="••••••••"
                />
                {passwordErrors.newPassword && (
                  <p className="text-xs font-bold text-red-600 mt-1">{passwordErrors.newPassword}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Lock size={12} /> Xác nhận mật khẩu mới
                </label>
                <input 
                  type="password" 
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-white border ${passwordErrors.confirmPassword ? 'border-red-500' : 'border-slate-200'} rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all`}
                  placeholder="••••••••"
                />
                {passwordErrors.confirmPassword && (
                  <p className="text-xs font-bold text-red-600 mt-1">{passwordErrors.confirmPassword}</p>
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Yêu cầu mật khẩu:</p>
                <ul className="text-[10px] font-bold text-slate-500 space-y-1">
                  <li className="flex items-center gap-2">
                    <div className={`w-1 h-1 rounded-full ${passwordData.newPassword.length >= 8 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    Tối thiểu 8 ký tự
                  </li>
                  <li className="flex items-center gap-2">
                    <div className={`w-1 h-1 rounded-full ${/[A-Z]/.test(passwordData.newPassword) ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    Chữ in hoa (A-Z)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className={`w-1 h-1 rounded-full ${/[a-z]/.test(passwordData.newPassword) ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    Chữ in thường (a-z)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className={`w-1 h-1 rounded-full ${/[0-9]/.test(passwordData.newPassword) ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    Chữ số (0-9)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className={`w-1 h-1 rounded-full ${/[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword) ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    Ký tự đặc biệt
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-12">
              <button 
                type="submit"
                disabled={isSaving}
                className="w-full px-8 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
