import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useConfig } from './ConfigContext';
import { motion, AnimatePresence } from 'motion/react';
import { User, Lock, Eye, EyeOff, AlertCircle, Loader2, ShieldCheck, ArrowLeft, Smartphone, CheckCircle2 } from 'lucide-react';

type LoginStep = 'login' | 'otp' | 'forgot-password' | 'verify-recovery-otp' | 'reset-password' | 'reset-success';

export const LoginPage: React.FC = () => {
  const { login, loginWithSSO, verifyOtp, forgotPassword, verifyRecoveryOtp, resetPassword } = useAuth();
  const { config } = useConfig();
  const [step, setStep] = useState<LoginStep>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [rememberDevice, setRememberDevice] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emptyFields, setEmptyFields] = useState<string[]>([]);
  const [countdown, setCountdown] = useState(60);
  const { user, status } = useAuth();

  useEffect(() => {
    if (user && status === 'unauthenticated' && step === 'login') {
      setStep('otp');
      setCountdown(60);
    }
  }, [user, status, step]);

  useEffect(() => {
    let timer: any;
    if (step === 'otp' && countdown > 0) {
      timer = setInterval(() => setCountdown(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEmptyFields([]);

    const missing: string[] = [];
    if (!username) missing.push('username');
    if (!password) missing.push('password');

    if (missing.length > 0) {
      setEmptyFields(missing);
      setError('Vui lòng điền đủ thông tin đăng nhập');
      return;
    }

    setIsLoading(true);
    try {
      const result = await login(username, password);
      if (result.success) {
        if (result.mfaRequired) {
          setStep('otp');
          setCountdown(60);
        } else {
          // Success
        }
      } else {
        setError(result.error || 'Đăng nhập thất bại');
      }
    } catch (err) {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSSOLogin = () => {
    setIsLoading(true);
    loginWithSSO();
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setError('Vui lòng nhập đủ 6 chữ số OTP');
      return;
    }

    setIsLoading(true);
    try {
      const result = await verifyOtp(otpCode, rememberDevice);
      if (result.success) {
        // AuthContext will update status to 'authenticated', 
        // which triggers App to render the dashboard.
      } else {
        setError(result.error || 'Xác thực thất bại');
        setIsLoading(false);
        
        if (result.isLockedOut) {
          setStep('login');
          setOtp(['', '', '', '', '', '']);
          // Error message will stay visible on the login form
        }
      }
    } catch (err) {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      setError('Vui lòng nhập Email hoặc Tên đăng nhập');
      return;
    }
    setIsLoading(true);
    try {
      const result = await forgotPassword(forgotEmail);
      if (result.success) {
        setStep('verify-recovery-otp');
        setOtp(['', '', '', '', '', '']);
        setCountdown(60);
        setError(null);
      } else {
        setError(result.error || 'Không thể gửi yêu cầu');
      }
    } catch (err) {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyRecoveryOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setError('Vui lòng nhập đủ 6 chữ số OTP');
      return;
    }

    setIsLoading(true);
    try {
      const result = await verifyRecoveryOtp(otpCode);
      if (result.success) {
        setStep('reset-password');
        setError(null);
      } else {
        setError(result.error || 'Xác thực thất bại');
      }
    } catch (err) {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const validatePassword = (pwd: string) => {
    const policy = config.parameters?.passwordPolicy;
    if (!policy) return pwd.length >= 8;

    const minLength = pwd.length >= policy.minLength;
    const hasUpper = !policy.requireUppercase || /[A-Z]/.test(pwd);
    const hasLower = !policy.requireLowercase || /[a-z]/.test(pwd);
    const hasNumber = !policy.requireNumber || /\d/.test(pwd);
    const hasSpecial = !policy.requireSpecialChar || /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    
    return minLength && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePassword(newPassword)) {
      setError('Mật khẩu không đáp ứng tiêu chuẩn an toàn');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp');
      return;
    }

    setIsLoading(true);
    try {
      const result = await resetPassword(newPassword);
      if (result.success) {
        setSuccessMessage('Khôi phục mật khẩu thành công. Vui lòng đăng nhập lại với mật khẩu mới.');
        setStep('reset-success');
        setError(null);
      } else {
        setError(result.error || 'Không thể đặt lại mật khẩu');
      }
    } catch (err) {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderLoginForm = () => (
    <form onSubmit={handleLoginSubmit} className="space-y-6">
      <AnimatePresence mode="wait">
        {successMessage && !error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-center gap-3 text-green-400 text-sm"
          >
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{successMessage}</span>
          </motion.div>
        )}
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-center gap-3 text-red-400 text-sm"
          >
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Tên đăng nhập / Email / SĐT</label>
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nhập tài khoản của bạn"
            className={`w-full bg-white/5 border ${emptyFields.includes('username') ? 'border-red-500' : 'border-white/10'} rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mật khẩu</label>
          <button 
            type="button"
            onClick={() => {
              setStep('forgot-password');
              setError(null);
            }}
            className="text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors"
          >
            Quên mật khẩu?
          </button>
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            className={`w-full bg-white/5 border ${emptyFields.includes('password') ? 'border-red-500' : 'border-white/10'} rounded-xl py-3 pl-12 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
          />
          <button 
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button 
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
      >
        {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'ĐĂNG NHẬP'}
      </button>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[#1a2235] px-4 text-slate-500 font-bold tracking-widest">Hoặc</span>
        </div>
      </div>

      <button 
        type="button"
        onClick={handleSSOLogin}
        disabled={isLoading}
        className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-3 group"
      >
        <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center group-hover:scale-110 transition-transform">
          <ShieldCheck size={14} className="text-white" />
        </div>
        <span>ĐĂNG NHẬP BẰNG SSO NỘI BỘ</span>
      </button>
    </form>
  );

  const renderOtpForm = (isRecovery: boolean = false) => (
    <form onSubmit={isRecovery ? handleVerifyRecoveryOtp : handleVerifyOtp} className="space-y-8">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/30">
          <Smartphone className="text-blue-500" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          {isRecovery ? 'Xác thực mã khôi phục' : 'Xác thực OTP'}
        </h2>
        <p className="text-slate-400 text-sm mt-2">
          {isRecovery 
            ? 'Mã khôi phục đã được gửi đến Email/SĐT của bạn.' 
            : 'Mã xác thực đã được gửi đến thiết bị của bạn.'} <br />
          Vui lòng nhập mã 6 chữ số để tiếp tục.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-center gap-3 text-red-400 text-sm"
          >
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between gap-2">
        {otp.map((digit, idx) => (
          <input
            key={idx}
            id={`otp-${idx}`}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleOtpChange(idx, e.target.value)}
            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
            className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl text-center text-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        ))}
      </div>

      {!isRecovery && (
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative">
              <input 
                type="checkbox" 
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${rememberDevice ? 'bg-blue-600 border-blue-600' : 'bg-white/5 border-white/20 group-hover:border-white/40'}`}>
                {rememberDevice && <ShieldCheck size={14} className="text-white" />}
              </div>
            </div>
            <span className="text-sm text-slate-400 font-medium">Nhớ thiết bị này</span>
          </label>

          <button 
            type="button"
            disabled={countdown > 0}
            onClick={() => {
              setCountdown(60);
              setError(null);
            }}
            className={`text-sm font-bold ${countdown > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-blue-500 hover:text-blue-400'}`}
          >
            {countdown > 0 ? `Gửi lại mã (${countdown}s)` : 'Gửi lại mã'}
          </button>
        </div>
      )}

      {isRecovery && (
        <div className="text-center">
          <button 
            type="button"
            disabled={countdown > 0}
            onClick={() => {
              setCountdown(60);
              setError(null);
            }}
            className={`text-sm font-bold ${countdown > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-blue-500 hover:text-blue-400'}`}
          >
            {countdown > 0 ? `Gửi lại mã (${countdown}s)` : 'Gửi lại mã'}
          </button>
        </div>
      )}

      <div className="space-y-3">
        <button 
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'XÁC NHẬN'}
        </button>
        <button 
          type="button"
          onClick={() => {
            setStep(isRecovery ? 'forgot-password' : 'login');
            setError(null);
          }}
          className="w-full bg-white/5 hover:bg-white/10 text-slate-300 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 border border-white/10"
        >
          <ArrowLeft size={18} />
          QUAY LẠI
        </button>
      </div>
    </form>
  );

  const renderForgotPassword = () => (
    <form onSubmit={handleForgotPassword} className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white tracking-tight">Quên mật khẩu</h2>
        <p className="text-slate-400 text-sm mt-2">
          Nhập email hoặc tên đăng nhập của bạn để nhận hướng dẫn đặt lại mật khẩu.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-center gap-3 text-red-400 text-sm"
          >
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email / Tên đăng nhập</label>
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="Nhập thông tin tài khoản"
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
      </div>

      <div className="space-y-3">
        <button 
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'GỬI YÊU CẦU'}
        </button>
        <button 
          type="button"
          onClick={() => {
            setStep('login');
            setError(null);
          }}
          className="w-full bg-white/5 hover:bg-white/10 text-slate-300 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 border border-white/10"
        >
          <ArrowLeft size={18} />
          QUAY LẠI ĐĂNG NHẬP
        </button>
      </div>
    </form>
  );

  const renderResetPassword = () => {
    const isPwdValid = validatePassword(newPassword);
    const isConfirmValid = newPassword === confirmPassword;
    const canSubmit = isPwdValid && isConfirmValid && newPassword.length > 0;

    return (
      <form onSubmit={handleResetPassword} className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white tracking-tight">Đặt lại mật khẩu mới</h2>
          <p className="text-slate-400 text-sm mt-2">
            Vui lòng thiết lập mật khẩu mới cho tài khoản của bạn.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Mật khẩu mới</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nhập mật khẩu mới"
              className={`w-full bg-white/5 border ${newPassword && !isPwdValid ? 'border-red-500' : 'border-white/10'} rounded-xl py-3 pl-12 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {newPassword && !isPwdValid && (
            <div className="space-y-1 mt-1">
              <p className="text-[10px] text-red-500 font-medium ml-1">
                Mật khẩu không đáp ứng tiêu chuẩn an toàn:
              </p>
              <ul className="text-[9px] text-slate-400 list-disc list-inside ml-2">
                <li className={newPassword.length >= (config.parameters?.passwordPolicy.minLength || 8) ? 'text-green-500' : 'text-red-400'}>
                  Tối thiểu {config.parameters?.passwordPolicy.minLength || 8} ký tự
                </li>
                {config.parameters?.passwordPolicy.requireUppercase && (
                  <li className={/[A-Z]/.test(newPassword) ? 'text-green-500' : 'text-red-400'}>Có chữ hoa</li>
                )}
                {config.parameters?.passwordPolicy.requireLowercase && (
                  <li className={/[a-z]/.test(newPassword) ? 'text-green-500' : 'text-red-400'}>Có chữ thường</li>
                )}
                {config.parameters?.passwordPolicy.requireNumber && (
                  <li className={/\d/.test(newPassword) ? 'text-green-500' : 'text-red-400'}>Có số</li>
                )}
                {config.parameters?.passwordPolicy.requireSpecialChar && (
                  <li className={/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? 'text-green-500' : 'text-red-400'}>Có ký tự đặc biệt</li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Xác nhận mật khẩu</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Xác nhận mật khẩu mới"
              className={`w-full bg-white/5 border ${confirmPassword && !isConfirmValid ? 'border-red-500' : 'border-white/10'} rounded-xl py-3 pl-12 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
            />
          </div>
          {confirmPassword && !isConfirmValid && (
            <p className="text-[10px] text-red-500 font-medium ml-1">
              Mật khẩu xác nhận không trùng khớp.
            </p>
          )}
        </div>

        <button 
          type="submit"
          disabled={isLoading || !canSubmit}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'LƯU THAY ĐỔI'}
        </button>
      </form>
    );
  };

  const renderResetSuccess = () => (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30">
        <CheckCircle2 className="text-green-500" size={40} />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Thành công!</h2>
        <p className="text-slate-400 text-sm mt-3 leading-relaxed">
          {successMessage || 'Mật khẩu của bạn đã được cập nhật thành công.'}
        </p>
      </div>
      <button 
        onClick={() => {
          setStep('login');
          setNewPassword('');
          setConfirmPassword('');
          setForgotEmail('');
        }}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all"
      >
        QUAY LẠI ĐĂNG NHẬP
      </button>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#0F172A] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl relative z-10"
      >
        {step === 'login' && (
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/20">
              <Lock className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Chào mừng trở lại</h1>
            <p className="text-slate-400 text-sm mt-2">Đăng nhập để quản lý hệ thống SmartIPM</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {step === 'login' && renderLoginForm()}
            {step === 'otp' && renderOtpForm(false)}
            {step === 'forgot-password' && renderForgotPassword()}
            {step === 'verify-recovery-otp' && renderOtpForm(true)}
            {step === 'reset-password' && renderResetPassword()}
            {step === 'reset-success' && renderResetSuccess()}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 text-center border-t border-white/5 pt-6">
          <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold">
            © 2026 Smart Industrial Park Management
          </p>
        </div>
      </motion.div>
    </div>
  );
};
