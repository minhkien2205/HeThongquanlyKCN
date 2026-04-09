import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, User, Lock, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

export const SSOExternalMock: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const params = new URLSearchParams(location.search);
  const redirectUri = params.get('redirect_uri');
  const state = params.get('state');
  const clientId = params.get('client_id');

  useEffect(() => {
    // Simulate initial verification of the request
    const timer = setTimeout(() => {
      setIsVerifying(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleConfirm = () => {
    setIsRedirecting(true);
    // Simulate processing and redirecting back
    setTimeout(() => {
      if (redirectUri) {
        // Construct the callback URL
        const callbackUrl = `${decodeURIComponent(redirectUri)}?code=mock_sso_code_${Math.random().toString(36).substr(2, 9)}&state=${state}`;
        window.location.href = callbackUrl;
      } else {
        navigate('/');
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen w-full bg-[#f0f2f5] flex flex-col items-center justify-center p-4 font-sans">
      {/* Government Header Simulation */}
      <div className="fixed top-0 w-full bg-white border-b border-gray-200 py-3 px-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-800 uppercase leading-tight">Cổng Dịch vụ công Quốc gia</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Hệ thống định danh và xác thực điện tử</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4 text-xs font-medium text-gray-600">
          <span>Hướng dẫn</span>
          <span>Hỗ trợ</span>
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <User size={16} />
          </div>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden"
      >
        <div className="bg-gradient-to-r from-red-700 to-red-600 p-6 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Lock size={20} />
            Xác nhận Đăng nhập
          </h2>
          <p className="text-red-100 text-xs mt-1 opacity-90">Dịch vụ yêu cầu xác thực tài khoản tập trung (SSO)</p>
        </div>

        <div className="p-8">
          {isVerifying ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="animate-spin text-red-600" size={40} />
              <p className="text-gray-600 font-medium">Đang kiểm tra bảo mật kết nối...</p>
            </div>
          ) : isRedirecting ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-2">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Xác thực thành công</h3>
              <p className="text-gray-500 text-sm">Đang chuyển hướng bạn quay lại ứng dụng...</p>
              <Loader2 className="animate-spin text-gray-400 mt-4" size={24} />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex gap-4">
                <div className="w-12 h-12 bg-white rounded-lg shadow-sm flex items-center justify-center shrink-0 border border-blue-200">
                  <ShieldCheck className="text-blue-600" size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-800">SmartIPM - Quản lý KCN</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Yêu cầu truy cập thông tin định danh của bạn</p>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Thông tin chia sẻ:</h5>
                <ul className="space-y-2">
                  {[
                    'Họ và tên',
                    'Địa chỉ Email',
                    'Số điện thoại',
                    'Vai trò hệ thống'
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={14} className="text-green-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
                <button 
                  onClick={handleConfirm}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-md shadow-md transition-all flex items-center justify-center gap-2"
                >
                  ĐỒNG Ý VÀ TIẾP TỤC
                  <ArrowRight size={18} />
                </button>
                <button 
                  onClick={() => navigate('/')}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-md transition-all text-sm"
                >
                  HỦY BỎ
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 p-4 border-t border-gray-100 text-center">
          <p className="text-[10px] text-gray-400 leading-relaxed">
            Bằng cách nhấn "Đồng ý", bạn cho phép ứng dụng truy cập các thông tin cơ bản để phục vụ mục đích định danh. <br />
            Hệ thống tuân thủ Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.
          </p>
        </div>
      </motion.div>

      <div className="mt-8 text-center space-y-1">
        <p className="text-xs text-gray-500">© 2026 Cổng Dịch vụ công Quốc gia</p>
        <p className="text-[10px] text-gray-400">Hỗ trợ kỹ thuật: 1900 xxxx | Email: support@iam.gov.vn</p>
      </div>
    </div>
  );
};
