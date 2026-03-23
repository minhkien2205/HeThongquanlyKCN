import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthStatus } from './types';

import { MOCK_USERS } from './data/mockData';

interface AuthContextType {
  user: User | null;
  status: AuthStatus;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string; mfaRequired?: boolean }>;
  logout: () => void;
  updateProfile: (data: { phone?: string; avatar?: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateSettings: (data: Partial<User['settings']>) => Promise<void>;
  logAudit: (action: string, details?: any) => Promise<void>;
  completeMfaSetup: () => void;
  switchUserRole: (role: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('unauthenticated');

  useEffect(() => {
    const savedUser = localStorage.getItem('smartipm_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setStatus('authenticated');
    }
  }, []);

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
    // Search in MOCK_USERS
    const foundUser = MOCK_USERS.find(u => 
      u.username === username || u.email === username || u.phone === username
    );

    // Get password from localStorage or use default
    const savedPasswords = JSON.parse(localStorage.getItem('smartipm_passwords') || '{}');
    const userPassword = foundUser ? (savedPasswords[foundUser.id] || 'password123') : 'password123';

    const isValidPassword = password === userPassword;

    if (foundUser && isValidPassword) {
      if (foundUser.status === 'locked') {
        return { 
          success: false, 
          error: 'Tài khoản của bạn đã bị vô hiệu hóa bởi Quản trị viên. Vui lòng liên hệ Ban quản lý để được hỗ trợ.' 
        };
      }

      if (foundUser.mfaSetupRequired) {
        // Don't set authenticated status yet if MFA setup is required
        // But we need to keep track of the user who is trying to login
        setUser(foundUser);
        return { success: true, mfaRequired: true };
      }

      setUser(foundUser);
      setStatus('authenticated');
      localStorage.setItem('smartipm_user', JSON.stringify(foundUser));
      return { success: true };
    }

    return { success: false, error: 'Thông tin tài khoản hoặc mật khẩu không chính xác!' };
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
      logout, 
      updateProfile, 
      changePassword, 
      updateSettings, 
      logAudit, 
      completeMfaSetup,
      switchUserRole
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
