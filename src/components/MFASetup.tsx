import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Smartphone, Mail, ArrowRight, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../AuthContext';

export const MFASetup: React.FC = () => {
  const { user, completeMfaSetup, logout } = useAuth();
  const [step, setStep] = useState<'intro' | 'method' | 'verify' | 'success'>('intro');
  const [method, setMethod] = useState<'app' | 'sms' | null>(null);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = () => {
    if (code.some(c => !c)) return;
    
    setIsLoading(true);
    // Simulate verification
    setTimeout(() => {
      setIsLoading(false);
      setStep('success');
    }, 1500);
  };

  const renderStep = () => {
    switch (step) {
      case 'intro':
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 text-center"
          >
            <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center mx-auto text-blue-600">
              <ShieldCheck size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">Thiết lập bảo mật MFA</h2>
              <p className="text-slate-400 text-sm">
                Quản trị viên đã reset cấu hình bảo mật của bạn. Để tiếp tục truy cập hệ thống, vui lòng thiết lập lại Xác thực đa yếu tố (MFA).
              </p>
            </div>
            <button 
              onClick={() => setStep('method')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 group"
            >
              BẮT ĐẦU THIẾT LẬP
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={logout}
              className="text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
            >
              Đăng xuất và quay lại sau
            </button>
          </motion.div>
        );

      case 'method':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">Chọn phương thức xác thực</h2>
              <p className="text-slate-400 text-sm">Chọn cách bạn muốn nhận mã xác thực</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => { setMethod('app'); setStep('verify'); }}
                className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-blue-500/50 transition-all text-left group"
              >
                <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                  <Smartphone size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-bold">Ứng dụng xác thực</h3>
                  <p className="text-slate-500 text-xs">Sử dụng Google Authenticator hoặc Microsoft Authenticator</p>
                </div>
                <ArrowRight size={20} className="text-slate-600 group-hover:text-blue-500 transition-colors" />
              </button>

              <button 
                onClick={() => { setMethod('sms'); setStep('verify'); }}
                className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-blue-500/50 transition-all text-left group"
              >
                <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                  <Mail size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-bold">Tin nhắn SMS / Email</h3>
                  <p className="text-slate-500 text-xs">Nhận mã qua số điện thoại hoặc email đã đăng ký</p>
                </div>
                <ArrowRight size={20} className="text-slate-600 group-hover:text-emerald-500 transition-colors" />
              </button>
            </div>

            <button 
              onClick={() => setStep('intro')}
              className="w-full text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
            >
              Quay lại
            </button>
          </motion.div>
        );

      case 'verify':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">Xác thực thiết bị</h2>
              <p className="text-slate-400 text-sm">
                {method === 'app' 
                  ? 'Vui lòng quét mã QR trên ứng dụng và nhập mã 6 số' 
                  : `Mã xác thực đã được gửi đến ${user?.email || user?.phone}`}
              </p>
            </div>

            {method === 'app' && (
              <div className="w-48 h-48 bg-white p-3 rounded-2xl mx-auto shadow-2xl shadow-blue-600/10">
                <img 
                  src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=SmartIPM-MFA-Setup" 
                  alt="QR Code" 
                  className="w-full h-full"
                />
              </div>
            )}

            <div className="flex justify-center gap-3">
              {code.map((digit, idx) => (
                <input
                  key={idx}
                  id={`code-${idx}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl text-center text-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              ))}
            </div>

            <div className="space-y-4">
              <button 
                onClick={handleVerify}
                disabled={code.some(c => !c) || isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'XÁC NHẬN VÀ KÍCH HOẠT'}
              </button>
              <button 
                onClick={() => setStep('method')}
                className="w-full text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
              >
                Thay đổi phương thức
              </button>
            </div>
          </motion.div>
        );

      case 'success':
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8 text-center"
          >
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-500 relative">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
              >
                <CheckCircle2 size={64} />
              </motion.div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-emerald-500/20 rounded-full"
              />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-white">Thành công!</h2>
              <p className="text-slate-400">
                Bảo mật MFA của bạn đã được thiết lập lại thành công. Bạn có thể truy cập vào hệ thống ngay bây giờ.
              </p>
            </div>

            <button 
              onClick={completeMfaSetup}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all"
            >
              VÀO DASHBOARD
            </button>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0F172A] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl relative z-10">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-blue-600 px-4 py-2 rounded-full flex items-center gap-2 shadow-xl">
          <Lock size={14} className="text-white" />
          <span className="text-[10px] font-black text-white uppercase tracking-widest">Bảo mật đa lớp</span>
        </div>
        
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  );
};
