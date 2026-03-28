import React, { createContext, useContext, useState, useEffect } from 'react';
import { SystemConfig } from './types';
import { MOCK_SYSTEM_CONFIG } from './data/mockData';

interface ConfigContextType {
  config: SystemConfig;
  updateConfig: (newConfig: SystemConfig) => void;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem('smartipm_system_config');
    return saved ? JSON.parse(saved) : MOCK_SYSTEM_CONFIG;
  });

  const updateConfig = (newConfig: SystemConfig) => {
    setConfig(newConfig);
    localStorage.setItem('smartipm_system_config', JSON.stringify(newConfig));
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};
