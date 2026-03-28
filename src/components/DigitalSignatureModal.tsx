import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Smartphone, Key, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface DigitalSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignSuccess: (method: 'USB' | 'SmartCA') => void;
  documentTitle: string;
}

export const DigitalSignatureModal: React.FC<DigitalSignatureModalProps> = ({
  isOpen,
  onClose,
  onSignSuccess,
  documentTitle
}) => {
  const [method, setMethod] = useState<'USB' | 'SmartCA' | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [step, setStep] = useState<'select' | 'processing' | 'success'>('select');

  const handleSign = async () => {
    if (!method) return;
    
    setStep('processing');
    setIsSigning(true);
    
    // Simulate signing process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSigning(false);
    setStep('success');
    
    setTimeout(() => {
      onSignSuccess(method);
      onClose();
      // Reset for next time
      setStep('select');
      setMethod(null);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-blue-600" size={20} />
              <h3 className="font-bold text-slate-900 uppercase tracking-tight text-sm">Xác thực Ký số Điện tử</h3>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
              <X size={18} className="text-slate-500" />
            </button>
          </div>

          <div className="p-6">
            {step === 'select' && (
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-700 font-medium">
                    Đang thực hiện ký số cho tài liệu:
                  </p>
                  <p className="text-sm font-bold text-blue-900 mt-1 truncate">
                    {documentTitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => setMethod('USB')}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                      method === 'USB' 
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/20' 
                        : 'border-slate-100 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`p-3 rounded-lg ${method === 'USB' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <Key size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Ký bằng USB Token</p>
                      <p className="text-xs text-slate-500">Sử dụng thiết bị phần cứng cắm trực tiếp</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setMethod('SmartCA')}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                      method === 'SmartCA' 
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/20' 
                        : 'border-slate-100 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`p-3 rounded-lg ${method === 'SmartCA' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <Smartphone size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Ký số từ xa (SmartCA)</p>
                      <p className="text-xs text-slate-500">Xác thực qua App VNPT SmartCA / Viettel-CA</p>
                    </div>
                  </button>
                </div>

                <button
                  disabled={!method}
                  onClick={handleSign}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all"
                >
                  Xác nhận Ký số
                </button>
              </div>
            )}

            {step === 'processing' && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                <Loader2 size={48} className="text-blue-600 animate-spin" />
                <div>
                  <p className="font-bold text-slate-900">Đang kết nối với dịch vụ ký số...</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {method === 'USB' 
                      ? 'Vui lòng kiểm tra thiết bị USB Token đã được cắm' 
                      : 'Vui lòng mở App trên điện thoại để xác nhận yêu cầu ký'}
                  </p>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center"
                >
                  <CheckCircle2 size={40} />
                </motion.div>
                <div>
                  <p className="font-bold text-slate-900 text-lg">Ký số thành công!</p>
                  <p className="text-sm text-slate-500 mt-1">Tài liệu đã được gắn chữ ký điện tử hợp lệ.</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
