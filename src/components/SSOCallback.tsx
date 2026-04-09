import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export const SSOCallback: React.FC = () => {
  const { handleSSOCallback } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const processCallback = async () => {
      const params = new URLSearchParams(location.search);
      const code = params.get('code');
      
      if (!code) {
        setError('Không tìm thấy mã xác thực SSO.');
        setIsProcessing(false);
        return;
      }

      try {
        const result = await handleSSOCallback(code);
        if (result.success) {
          // Small delay to ensure state updates are processed
          setTimeout(() => {
            navigate('/');
          }, 100);
        } else {
          setError(result.error || 'Xác thực SSO thất bại');
          setIsProcessing(false);
        }
      } catch (err) {
        setError('Đã có lỗi xảy ra trong quá trình xác thực SSO.');
        setIsProcessing(false);
      }
    };

    processCallback();
  }, [handleSSOCallback, location, navigate]);

  return (
    <div className="min-h-screen w-full bg-[#0F172A] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl relative z-10 text-center"
      >
        {isProcessing ? (
          <div className="space-y-6">
            <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto border border-blue-500/30 animate-pulse">
              <ShieldCheck className="text-blue-500" size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">Đang xác thực SSO</h2>
              <p className="text-slate-400 text-sm">Vui lòng đợi trong giây lát...</p>
            </div>
            <div className="flex justify-center">
              <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto border border-red-500/30">
              <AlertCircle className="text-red-500" size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">Lỗi xác thực</h2>
              <p className="text-red-400 text-sm leading-relaxed">{error}</p>
            </div>
            <button 
              onClick={() => navigate('/')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all"
            >
              QUAY LẠI ĐĂNG NHẬP
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
