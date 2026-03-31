import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, AuthStatus, Role } from './types';
import { useConfig } from './ConfigContext';
import { MOCK_USERS, MOCK_ROLES, PERMISSION_GROUPS } from './data/mockData';

interface AuthContextType {
  user: User | null;
  status: AuthStatus;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string; mfaRequired?: boolean }>;
  verifyOtp: (otp: string, rememberDevice: boolean) => Promise<{ success: boolean; error?: string; isLockedOut?: boolean }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyRecoveryOtp: (otp: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: { phone?: string; avatar?: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateSettings: (data: Partial<User['settings']>) => Promise<void>;
  logAudit: (action: string, details?: any) => Promise<void>;
  completeMfaSetup: () => void;
  switchUserRole: (role: string) => Promise<void>;
  allUsers: User[];
  setAllUsers: React.Dispatch<React.SetStateAction<User[]>>;
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  hasPermission: (module: string, action: 'view' | 'create' | 'edit' | 'delete' | 'export') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config } = useConfig();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('unauthenticated');
  const lastActivityRef = useRef<number>(Date.now());
  const [recoveryUser, setRecoveryUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('smartipm_all_users');
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });

  const [roles, setRoles] = useState<Role[]>(() => {
    const saved = localStorage.getItem('smartipm_roles');
    const initialRoles = saved ? JSON.parse(saved) : MOCK_ROLES;
    
    // Ensure all roles have all modules defined in PERMISSION_GROUPS
    return initialRoles.map((role: Role) => ({
      ...role,
      permissions: PERMISSION_GROUPS.map(group => {
        const existing = role.permissions.find(p => p.module === group.id);
        return existing || {
          module: group.id,
          moduleName: group.name,
          actions: { view: false, create: false, edit: false, delete: false, export: false }
        };
      })
    }));
  });

  useEffect(() => {
    localStorage.setItem('smartipm_all_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('smartipm_roles', JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    // For testing/demo purposes: Clear lockouts and reset passwords on app reload as requested
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('smartipm_lockout_') || 
          key.startsWith('smartipm_disabled_') || 
          key.startsWith('smartipm_pwd_failures_') ||
          key === 'smartipm_passwords') {
        localStorage.removeItem(key);
      }
    });

    const savedUser = localStorage.getItem('smartipm_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      // Refresh user data from MOCK_USERS to ensure enterpriseId and other new fields are present
      const freshUser = MOCK_USERS.find(u => u.id === parsed.id);
      if (freshUser) {
        setUser(freshUser);
        localStorage.setItem('smartipm_user', JSON.stringify(freshUser));
      } else {
        setUser(parsed);
      }
      setStatus('authenticated');
      lastActivityRef.current = Date.now();
    }
  }, []);

  // US 06.06: Session Timeout Simulation
  useEffect(() => {
    if (status !== 'authenticated') return;

    const timeoutMs = (config.parameters?.sessionTimeoutMinutes || 30) * 60 * 1000;
    
    const checkTimeout = () => {
      const now = Date.now();
      if (now - lastActivityRef.current > timeoutMs) {
        logout();
        alert('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      }
    };

    const updateActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const interval = setInterval(checkTimeout, 60000); // Check every minute
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);

    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
    };
  }, [status, config.parameters?.sessionTimeoutMinutes]);

  const logAudit = async (action: string, details?: any) => {
    if (!user) return;
    
    const auditLogs = JSON.parse(localStorage.getItem('smartipm_audit_logs') || '[]');
    const newLog = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      email: user.email,
      action,
      details,
      timestamp: new Date().toISOString(),
      ip: '14.232.x.x', // Mock IP
      userAgent: navigator.userAgent
    };
    
    auditLogs.unshift(newLog);
    localStorage.setItem('smartipm_audit_logs', JSON.stringify(auditLogs.slice(0, 100))); // Keep last 100
    console.log('Audit Logged:', newLog);
  };

  const login = async (username: string, password: string) => {
    // Search in allUsers
    const foundUser = allUsers.find(u => 
      u.username === username || u.email === username || u.phone === username
    );

    const usernameKey = foundUser ? foundUser.username : username;
    const isDisabled = localStorage.getItem(`smartipm_disabled_${usernameKey}`) === 'true';
    const isMockLocked = foundUser && foundUser.status === 'locked';

    if (isDisabled || isMockLocked) {
      return { 
        success: false, 
        error: 'Tài khoản đã bị vô hiệu hóa. Vui lòng xác thực lại thông tin và Khôi phục lại mật khẩu.' 
      };
    }

    // Check for temporary OTP lockout
    const lockoutData = JSON.parse(localStorage.getItem(`smartipm_lockout_${usernameKey}`) || '{}');
    if (lockoutData.until && new Date(lockoutData.until) > new Date()) {
      const remainingMinutes = Math.ceil((new Date(lockoutData.until).getTime() - new Date().getTime()) / 60000);
      return { 
        success: false, 
        error: `Tài khoản của bạn đang bị tạm khóa. Vui lòng thử lại sau ${remainingMinutes} phút.` 
      };
    }

    // Get password failure count
    const failureKey = `smartipm_pwd_failures_${usernameKey}`;
    let failures = parseInt(localStorage.getItem(failureKey) || '0');

    // Get password from localStorage or use default
    const savedPasswords = JSON.parse(localStorage.getItem('smartipm_passwords') || '{}');
    const userPassword = foundUser ? (savedPasswords[foundUser.id] || 'password123') : 'password123';

    const isValidPassword = password === userPassword;

    if (foundUser && isValidPassword) {
      // Success: Reset failures
      localStorage.removeItem(failureKey);
      
      setUser(foundUser);
      
      if (foundUser.mfaSetupRequired) {
        return { success: true, mfaRequired: true };
      }

      return { success: true };
    }

    // Handle failure
    if (foundUser) {
      failures += 1;
      localStorage.setItem(failureKey, failures.toString());

      const maxFailures = config.parameters?.maxLoginFailures || 5;

      if (failures >= maxFailures) {
        // Lock account
        localStorage.setItem(`smartipm_disabled_${usernameKey}`, 'true');
        
        // Log security event manually
        const auditLogs = JSON.parse(localStorage.getItem('smartipm_audit_logs') || '[]');
        auditLogs.unshift({
          id: Math.random().toString(36).substr(2, 9),
          userId: foundUser.id,
          email: foundUser.email,
          action: `Tài khoản bị khóa do nhập sai mật khẩu quá ${maxFailures} lần`,
          timestamp: new Date().toISOString(),
          ip: '14.232.x.x',
          userAgent: navigator.userAgent
        });
        localStorage.setItem('smartipm_audit_logs', JSON.stringify(auditLogs.slice(0, 100)));

        return {
          success: false,
          error: `Tài khoản của bạn đã bị vô hiệu hoá do nhập sai quá ${maxFailures} lần. Vui lòng Khôi phục lại mật khẩu để mở khóa.`
        };
      } else {
        const remaining = maxFailures - failures;
        return {
          success: false,
          error: `Thông tin tài khoản hoặc mật khẩu không chính xác. Bạn còn ${remaining} lần thử trước khi tài khoản bị khóa.`
        };
      }
    }

    return { success: false, error: 'Thông tin tài khoản hoặc mật khẩu không chính xác!' };
  };

  const verifyOtp = async (otp: string, rememberDevice: boolean) => {
    if (!user) return { success: false, error: 'Phiên đăng nhập không hợp lệ' };

    const username = user.username;
    const lockoutKey = `smartipm_lockout_${username}`;
    const lockoutData = JSON.parse(localStorage.getItem(lockoutKey) || '{"attempts": 0}');

    // Check for lockout
    if (lockoutData.until && new Date(lockoutData.until) > new Date()) {
      const remainingMinutes = Math.ceil((new Date(lockoutData.until).getTime() - new Date().getTime()) / 60000);
      return { 
        success: false, 
        error: `Tài khoản của bạn đang bị tạm khóa. Vui lòng thử lại sau ${remainingMinutes} phút.` 
      };
    }

    // Mock OTP verification
    if (otp === '123456' || otp === '000000') {
      setStatus('authenticated');
      localStorage.setItem('smartipm_user', JSON.stringify(user));
      
      // Reset lockout data on success
      localStorage.removeItem(lockoutKey);

      if (rememberDevice) {
        localStorage.setItem('smartipm_remembered_device', 'true');
      }
      
      await logAudit('Đăng nhập thành công (Xác thực OTP)');
      return { success: true };
    }

    // Handle failure
    const newAttempts = (lockoutData.attempts || 0) + 1;
    if (newAttempts >= 5) {
      const lockoutUntil = new Date(new Date().getTime() + 30 * 60000).toISOString();
      localStorage.setItem(lockoutKey, JSON.stringify({ attempts: 0, until: lockoutUntil }));
      return { 
        success: false, 
        error: 'Bạn đã nhập sai mã OTP 5 lần, tài khoản sẽ bị tạm vô hiệu hoá trong vòng 30 phút.',
        isLockedOut: true
      };
    } else {
      localStorage.setItem(lockoutKey, JSON.stringify({ attempts: newAttempts }));
      return { success: false, error: `Mã OTP không chính xác. Bạn còn ${5 - newAttempts} lần thử.` };
    }
  };

  const forgotPassword = async (email: string) => {
    // Mock forgot password
    const foundUser = allUsers.find(u => u.email === email || u.username === email || u.phone === email);
    if (foundUser) {
      console.log(`Reset password link sent to ${email}`);
      // Unlock account
      localStorage.removeItem(`smartipm_disabled_${foundUser.username}`);
      localStorage.removeItem(`smartipm_pwd_failures_${foundUser.username}`);
      
      setRecoveryUser(foundUser);
      return { success: true };
    }
    return { success: false, error: 'Thông tin tài khoản không tồn tại trên hệ thống, vui lòng kiểm tra lại.' };
  };

  const verifyRecoveryOtp = async (otp: string) => {
    if (!recoveryUser) return { success: false, error: 'Phiên khôi phục không hợp lệ' };

    // Mock OTP verification for recovery
    if (otp === '123456' || otp === '000000') {
      return { success: true };
    }

    return { success: false, error: 'Mã OTP không chính xác hoặc đã hết hạn' };
  };

  const resetPassword = async (newPassword: string) => {
    if (!recoveryUser) return { success: false, error: 'Phiên khôi phục không hợp lệ' };

    // Update password in localStorage
    const savedPasswords = JSON.parse(localStorage.getItem('smartipm_passwords') || '{}');
    savedPasswords[recoveryUser.id] = newPassword;
    localStorage.setItem('smartipm_passwords', JSON.stringify(savedPasswords));

    // Audit log
    const auditLogs = JSON.parse(localStorage.getItem('smartipm_audit_logs') || '[]');
    auditLogs.unshift({
      id: Math.random().toString(36).substr(2, 9),
      userId: recoveryUser.id,
      email: recoveryUser.email,
      action: 'Đổi mật khẩu thành công (Khôi phục mật khẩu)',
      timestamp: new Date().toISOString(),
      ip: '14.232.x.x',
      userAgent: navigator.userAgent
    });
    localStorage.setItem('smartipm_audit_logs', JSON.stringify(auditLogs.slice(0, 100)));

    setRecoveryUser(null);
    return { success: true };
  };

  const updateProfile = async (data: { phone?: string; avatar?: string }) => {
    if (!user) return;
    const updatedUser = { ...user, ...data };
    setUser(updatedUser);
    localStorage.setItem('smartipm_user', JSON.stringify(updatedUser));
  };

  const updateSettings = async (data: Partial<User['settings']>) => {
    if (!user) return;
    const updatedUser = { 
      ...user, 
      settings: { 
        ...(user.settings || {}), 
        ...data 
      } 
    };
    
    // Check if we need to log audit for security/delegation changes
    const securityFields = ['mfaEnabled', 'digitalSignature'];
    const delegationFields = ['delegation'];
    
    const changedSecurity = Object.keys(data).some(key => securityFields.includes(key));
    const changedDelegation = Object.keys(data).some(key => delegationFields.includes(key));
    
    if (changedSecurity) {
      await logAudit('Cập nhật thiết lập bảo mật', data);
    }
    if (changedDelegation) {
      await logAudit('Cập nhật ủy quyền công việc', data);
    }

    setUser(updatedUser);
    localStorage.setItem('smartipm_user', JSON.stringify(updatedUser));
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user) return;

    const savedPasswords = JSON.parse(localStorage.getItem('smartipm_passwords') || '{}');
    const userPassword = savedPasswords[user.id] || 'password123';

    if (currentPassword !== userPassword) {
      throw new Error('Mật khẩu hiện tại không chính xác.');
    }

    savedPasswords[user.id] = newPassword;
    localStorage.setItem('smartipm_passwords', JSON.stringify(savedPasswords));

    await logAudit('Thay đổi mật khẩu');

    // Logout after successful password change
    logout();
  };

  const completeMfaSetup = () => {
    if (user) {
      const updatedUser = { ...user, mfaEnabled: true, mfaSetupRequired: false };
      setUser(updatedUser);
      setStatus('authenticated');
      localStorage.setItem('smartipm_user', JSON.stringify(updatedUser));
    }
  };

  const switchUserRole = async (role: string) => {
    if (!user) return;
    const updatedUser = { ...user, role };
    setUser(updatedUser);
    localStorage.setItem('smartipm_user', JSON.stringify(updatedUser));
    await logAudit(`Chuyển đổi vai trò sang: ${role}`);
  };

  const hasPermission = (module: string, action: 'view' | 'create' | 'edit' | 'delete' | 'export') => {
    if (!user) return false;
    
    // Super Admin always has all permissions
    if (user.role === 'Super Admin') return true;
    
    if (!roles) return false;
    const userRole = roles.find(r => r.name === user.role);
    if (!userRole) return false;
    const permission = userRole.permissions.find(p => p.module === module);
    return permission?.actions[action] || false;
  };

  const logout = () => {
    setUser(null);
    setStatus('unauthenticated');
    localStorage.removeItem('smartipm_user');
    // Ensure user cannot go back to protected pages
    window.location.replace('/');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      status, 
      login, 
      verifyOtp,
      forgotPassword,
      verifyRecoveryOtp,
      resetPassword,
      logout, 
      updateProfile, 
      changePassword, 
      updateSettings, 
      logAudit, 
      completeMfaSetup,
      switchUserRole,
      allUsers,
      setAllUsers,
      roles,
      setRoles,
      hasPermission
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
