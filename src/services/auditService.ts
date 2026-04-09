import { AuditLog } from '../types';

type AuditSubscriber = (log: AuditLog) => void;

class AuditService {
  private subscribers: AuditSubscriber[] = [];
  private logs: AuditLog[] = [];

  subscribe(callback: AuditSubscriber) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(s => s !== callback);
    };
  }

  addLog(log: Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress'>) {
    const newLog: AuditLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleString('sv-SE'),
      ipAddress: '14.232.x.x', // Mock IP
    };
    
    this.logs.unshift(newLog);
    this.subscribers.forEach(s => s(newLog));
  }

  getLogs() {
    return this.logs;
  }
}

export const auditService = new AuditService();
