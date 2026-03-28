import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  UserPlus, 
  Bell, 
  Monitor, 
  Smartphone, 
  Laptop, 
  Globe, 
  LogOut, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Key, 
  FileSignature,
  Calendar,
  User,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Type
} from 'lucide-react';

type SettingsTab = 'security' | 'delegation' | 'notifications' | 'appearance';

export const SettingsPage: React.FC = () => {
  const { user, updateSettings, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('security');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Appearance State (Local Storage)
  const [appearance, setAppearance] = useState(user?.settings?.appearance || {
    textSize: 'medium',
    theme: 'light'
  });

  useEffect(() => {
    // Apply theme to body
    if (appearance.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Apply text size
    const sizes = { small: '14px', medium: '16px', large: '18px' };
    document.documentElement.style.fontSize = sizes[appearance.textSize];
  }, [appearance]);

  const handleUpdateSettings = async (data: any) => {
    try {
      await updateSettings(data);
      setMessage({ type: 'success', text: 'Cập nhật cài đặt thành công' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Có lỗi xảy ra' });
    }
  };

  const renderSecurityTab = () => {
    const devices = [
      { id: '1', name: 'MacBook Pro 14"', browser: 'Chrome', ip: '14.232.12.45', lastLogin: 'Hiện tại', isCurrent: true },
      { id: '2', name: 'iPhone 15 Pro', browser: 'Safari', ip: '1.54.23.11', lastLogin: '2 giờ trước', isCurrent: false },
      { id: '3', name: 'Windows PC', browser: 'Edge', ip: '113.161.4.22', lastLogin: 'Hôm qua', isCurrent: false },
    ];

    return (
      <div className="space-y-8">
        {/* 2FA Section */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Shield size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Xác thực 2 yếu tố (2FA)</h3>
                <p className="text-sm text-slate-500">Tăng cường bảo mật bằng mã OTP qua SMS hoặc Authenticator</p>
              </div>
            </div>
            <div 
              onClick={() => handleUpdateSettings({ mfaEnabled: !user?.settings?.mfaEnabled })}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${user?.settings?.mfaEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <motion.div 
                animate={{ x: user?.settings?.mfaEnabled ? 24 : 4 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
              />
            </div>
          </div>
          
          {/* Digital Signature */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <FileSignature size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Chữ ký số (Token/SmartCA)</h3>
                <p className="text-sm text-slate-500">Cấu hình chữ ký số dùng cho phê duyệt hồ sơ</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
              Kết nối Token
            </button>
          </div>
        </section>

        {/* Device Management */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Thiết bị hoạt động</h3>
            <button className="text-xs font-bold text-red-600 hover:underline">Đăng xuất khỏi tất cả thiết bị khác</button>
          </div>
          <div className="divide-y divide-slate-100">
            {devices.map(device => (
              <div key={device.id} className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                    {device.name.includes('iPhone') ? <Smartphone size={20} /> : <Laptop size={20} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{device.name}</span>
                      {device.isCurrent && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase rounded">Hiện tại</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{device.browser} • {device.ip} • {device.lastLogin}</p>
                  </div>
                </div>
                {!device.isCurrent && (
                  <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                    <LogOut size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderDelegationTab = () => {
    const delegation = user?.settings?.delegation || {
      enabled: false,
      delegateId: '',
      delegateName: '',
      startDate: '',
      endDate: '',
      scope: 'view'
    };

    return (
      <div className="space-y-8">
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                <UserPlus size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Ủy quyền xử lý công việc</h3>
                <p className="text-sm text-slate-500">Tự động chuyển tiếp hồ sơ khi bạn vắng mặt</p>
              </div>
            </div>
            <div 
              onClick={() => handleUpdateSettings({ delegation: { ...delegation, enabled: !delegation.enabled } })}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${delegation.enabled ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <motion.div 
                animate={{ x: delegation.enabled ? 24 : 4 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
              />
            </div>
          </div>

          <AnimatePresence>
            {delegation.enabled && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-6 space-y-6 bg-slate-50/50">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <User size={12} /> Người được ủy quyền
                      </label>
                      <select 
                        value={delegation.delegateId}
                        onChange={(e) => handleUpdateSettings({ delegation: { ...delegation, delegateId: e.target.value, delegateName: e.target.options[e.target.selectedIndex].text } })}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="">Chọn cán bộ...</option>
                        <option value="2">Trần Thị B (Cán bộ quản lý)</option>
                        <option value="6">Lê Thị Hoa (Cán bộ quản lý)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Shield size={12} /> Phạm vi ủy quyền
                      </label>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleUpdateSettings({ delegation: { ...delegation, scope: 'full' } })}
                          className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${delegation.scope === 'full' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}
                        >
                          Toàn quyền
                        </button>
                        <button 
                          onClick={() => handleUpdateSettings({ delegation: { ...delegation, scope: 'view' } })}
                          className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${delegation.scope === 'view' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}
                        >
                          Chỉ xem
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Calendar size={12} /> Từ ngày
                      </label>
                      <input 
                        type="date" 
                        value={delegation.startDate}
                        onChange={(e) => handleUpdateSettings({ delegation: { ...delegation, startDate: e.target.value } })}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Calendar size={12} /> Đến ngày
                      </label>
                      <input 
                        type="date" 
                        value={delegation.endDate}
                        onChange={(e) => handleUpdateSettings({ delegation: { ...delegation, endDate: e.target.value } })}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    );
  };

  const renderNotificationsTab = () => {
    const events = [
      { id: 'emergency', label: 'Cảnh báo khẩn cấp', description: 'Cháy nổ, tràn hóa chất, sự cố môi trường', mandatory: true },
      { id: 'signing', label: 'Hồ sơ trình ký', description: 'Thông báo khi có hồ sơ cần phê duyệt', mandatory: false },
      { id: 'reports', label: 'Báo cáo định kỳ', description: 'Nhắc nhở nộp báo cáo tuần/tháng/quý', mandatory: false },
      { id: 'land', label: 'Biến động quỹ đất', description: 'Thay đổi thông tin quy hoạch, cho thuê đất', mandatory: false },
    ];

    const channels = [
      { id: 'app', label: 'App' },
      { id: 'email', label: 'Email' },
      { id: 'zalo', label: 'Zalo OA' },
      { id: 'sms', label: 'SMS' },
    ];

    const notificationSettings = user?.settings?.notifications || {};

    const toggleNotification = (eventId: string, channelId: string) => {
      const event = events.find(e => e.id === eventId);
      if (event?.mandatory && (channelId === 'sms' || channelId === 'zalo')) return;

      const current = notificationSettings[eventId] || { app: true, email: false, zalo: false, sms: false };
      handleUpdateSettings({
        notifications: {
          ...notificationSettings,
          [eventId]: {
            ...current,
            [channelId]: !current[channelId as keyof typeof current]
          }
        }
      });
    };

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại sự kiện</th>
                {channels.map(channel => (
                  <th key={channel.id} className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{channel.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map(event => {
                const settings = notificationSettings[event.id] || { app: true, email: false, zalo: false, sms: false };
                return (
                  <tr key={event.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-sm">{event.label}</div>
                      <div className="text-xs text-slate-500">{event.description}</div>
                    </td>
                    {channels.map(channel => {
                      const isMandatory = event.mandatory && (channel.id === 'sms' || channel.id === 'zalo');
                      const isActive = isMandatory || settings[channel.id as keyof typeof settings];
                      return (
                        <td key={channel.id} className="px-6 py-4 text-center">
                          <button 
                            onClick={() => toggleNotification(event.id, channel.id)}
                            disabled={isMandatory}
                            className={`w-5 h-5 rounded border flex items-center justify-center transition-all mx-auto ${
                              isActive 
                                ? 'bg-blue-600 border-blue-600 text-white' 
                                : 'bg-white border-slate-300 text-transparent'
                            } ${isMandatory ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-500'}`}
                          >
                            <CheckCircle size={12} strokeWidth={3} />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderAppearanceTab = () => {
    return (
      <div className="space-y-8">
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-8">
          {/* Text Size */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Type size={18} className="text-slate-400" />
              <h3 className="font-bold text-slate-900">Cỡ chữ hiển thị</h3>
            </div>
            <div className="flex gap-4">
              {(['small', 'medium', 'large'] as const).map(size => (
                <button 
                  key={size}
                  onClick={() => {
                    const newAppearance = { ...appearance, textSize: size };
                    setAppearance(newAppearance);
                    handleUpdateSettings({ appearance: newAppearance });
                  }}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all text-center ${
                    appearance.textSize === size 
                      ? 'border-blue-600 bg-blue-50 text-blue-600' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-500'
                  }`}
                >
                  <div className={`font-bold mb-1 ${size === 'small' ? 'text-xs' : size === 'medium' ? 'text-sm' : 'text-base'}`}>
                    {size === 'small' ? 'Nhỏ' : size === 'medium' ? 'Vừa' : 'Lớn'}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest opacity-60">
                    {size === 'small' ? '14px' : size === 'medium' ? '16px' : '18px'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Monitor size={18} className="text-slate-400" />
              <h3 className="font-bold text-slate-900">Giao diện (Theme)</h3>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  const newAppearance = { ...appearance, theme: 'light' as const };
                  setAppearance(newAppearance);
                  handleUpdateSettings({ appearance: newAppearance });
                }}
                className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center justify-center gap-3 ${
                  appearance.theme === 'light' 
                    ? 'border-blue-600 bg-blue-50 text-blue-600' 
                    : 'border-slate-100 hover:border-slate-200 text-slate-500'
                }`}
              >
                <Sun size={20} />
                <span className="font-bold">Sáng (Light)</span>
              </button>
              <button 
                onClick={() => {
                  const newAppearance = { ...appearance, theme: 'dark' as const };
                  setAppearance(newAppearance);
                  handleUpdateSettings({ appearance: newAppearance });
                }}
                className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center justify-center gap-3 ${
                  appearance.theme === 'dark' 
                    ? 'border-blue-600 bg-blue-50 text-blue-600' 
                    : 'border-slate-100 hover:border-slate-200 text-slate-500'
                }`}
              >
                <Moon size={20} />
                <span className="font-bold">Tối (Dark)</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  };

  const tabs = [
    { id: 'security', label: 'Bảo mật & Xác thực', icon: Shield },
    { id: 'delegation', label: 'Ủy quyền công việc', icon: UserPlus },
    { id: 'notifications', label: 'Thông báo', icon: Bell },
    { id: 'appearance', label: 'Giao diện', icon: Monitor },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[26px] font-black text-slate-900 tracking-tighter font-verdana italic">Cài đặt hệ thống</h1>
        <p className="text-slate-500 font-medium">Cá nhân hóa trải nghiệm và quản lý bảo mật tài khoản</p>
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

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="w-full md:w-64 shrink-0">
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SettingsTab)}
                className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                    : 'text-slate-600 hover:bg-white hover:shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <tab.icon size={18} />
                  <span className="text-sm font-bold">{tab.label}</span>
                </div>
                <ChevronRight size={14} className={activeTab === tab.id ? 'opacity-100' : 'opacity-0'} />
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'security' && renderSecurityTab()}
              {activeTab === 'delegation' && renderDelegationTab()}
              {activeTab === 'notifications' && renderNotificationsTab()}
              {activeTab === 'appearance' && renderAppearanceTab()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
