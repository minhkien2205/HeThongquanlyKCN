import { NotificationJob, NotificationTemplate, User } from '../types';
import { MOCK_NOTIFICATION_TEMPLATES, MOCK_NOTIFICATION_JOBS, MOCK_USERS } from '../data/mockData';
import { notificationWorker } from './notificationWorker';

interface RateLimitInfo {
  lastSent: number;
  dailyCount: number;
  lastResetDate: string;
}

class NotificationService {
  private jobs: NotificationJob[] = MOCK_NOTIFICATION_JOBS;
  private rateLimits: Record<string, RateLimitInfo> = {};

  /**
   * US 14.04: Anti-Spam / Rate Limiting
   */
  private checkRateLimit(phone: string): { allowed: boolean; error?: string } {
    const now = Date.now();
    const today = new Date().toISOString().split('T')[0];
    const limit = this.rateLimits[phone] || { lastSent: 0, dailyCount: 0, lastResetDate: today };

    // Reset daily count if date changed
    if (limit.lastResetDate !== today) {
      limit.dailyCount = 0;
      limit.lastResetDate = today;
    }

    // 1. Cooldown 60s
    const secondsSinceLast = (now - limit.lastSent) / 1000;
    if (secondsSinceLast < 60) {
      return { 
        allowed: false, 
        error: `Vui lòng đợi ${Math.ceil(60 - secondsSinceLast)} giây trước khi yêu cầu mã mới.` 
      };
    }

    // 2. Max 5 OTP per day
    if (limit.dailyCount >= 5) {
      return { 
        allowed: false, 
        error: 'Bạn đã vượt quá giới hạn nhận mã xác thực (5 lần/ngày). Vui lòng thử lại sau 24 giờ hoặc liên hệ Quản trị viên.' 
      };
    }

    // Update limits
    limit.lastSent = now;
    limit.dailyCount++;
    this.rateLimits[phone] = limit;

    return { allowed: true };
  }

  /**
   * US 14.04: OTP Gateway Entry Point
   */
  async sendOTP(phone: string, otp: string): Promise<{ success: boolean; jobId?: string; error?: string }> {
    const startTime = Date.now();

    // 1. Rate Limiting Check
    const rateLimit = this.checkRateLimit(phone);
    if (!rateLimit.allowed) {
      return { success: false, error: rateLimit.error };
    }

    // 2. Create Job
    const newJob: NotificationJob = {
      id: `OTP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      eventId: 'OTP_VERIFICATION',
      recipientId: 'SYSTEM', // System generated
      data: {
        '[OTP_CODE]': otp,
        '[PHONE]': phone
      },
      priority: 'CRITICAL',
      status: 'PENDING',
      retryCount: 0,
      createdAt: new Date().toISOString()
    };

    this.jobs.push(newJob);

    // 3. Trigger Worker
    notificationWorker.processJob(newJob.id).catch(err => {
      console.error(`[OTP Worker Error] ${newJob.id}:`, err);
    });

    const duration = Date.now() - startTime;
    console.log(`[OTPGateway] Job ${newJob.id} queued in ${duration}ms`);

    return { success: true, jobId: newJob.id };
  }

  /**
   * US 14.03: Notification Gateway Entry Point
   * Accepts payload and immediately pushes to queue (Async simulation)
   */
  async sendNotification(payload: {
    eventId: string;
    recipientId: string;
    data: Record<string, string>;
    priority?: 'NORMAL' | 'CRITICAL';
  }): Promise<{ success: boolean; jobId: string }> {
    const startTime = Date.now();

    // 1. Create a new Job
    const newJob: NotificationJob = {
      id: `JOB-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      eventId: payload.eventId,
      recipientId: payload.recipientId,
      data: payload.data,
      priority: payload.priority || 'NORMAL',
      status: 'PENDING',
      retryCount: 0,
      createdAt: new Date().toISOString()
    };

    // 2. Push to "Queue" (In-memory array)
    this.jobs.push(newJob);

    // 3. Trigger Background Worker (Fire and forget simulation)
    // In a real system, this would be picked up by a separate process
    notificationWorker.processJob(newJob.id).catch(err => {
      console.error(`[Worker Error] Failed to process job ${newJob.id}:`, err);
    });

    const duration = Date.now() - startTime;
    console.log(`[NotificationGateway] Job ${newJob.id} queued in ${duration}ms`);

    // Return HTTP 200 OK equivalent in < 100ms
    return { success: true, jobId: newJob.id };
  }

  getJobs() {
    return this.jobs;
  }
}

export const notificationService = new NotificationService();
