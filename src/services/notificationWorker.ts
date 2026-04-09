import { NotificationJob, NotificationLog, NotificationTemplate, User, ActiveTab } from '../types';
import { MOCK_NOTIFICATION_TEMPLATES, MOCK_NOTIFICATION_JOBS, MOCK_NOTIFICATION_LOGS, MOCK_USERS, MOCK_SYSTEM_CONFIG } from '../data/mockData';

class NotificationWorker {
  private logs: NotificationLog[] = MOCK_NOTIFICATION_LOGS;

  /**
   * US 14.03: Background Worker Logic
   */
  async processJob(jobId: string) {
    const job = MOCK_NOTIFICATION_JOBS.find(j => j.id === jobId);
    if (!job) return;

    job.status = 'PROCESSING';
    console.log(`[Worker] Processing Job ${jobId}...`);

    try {
      // 1. Fetch Recipient Info
      let recipient = MOCK_USERS.find(u => u.id === job.recipientId);

      // Special handling for System-generated OTP where phone is in job data
      if (!recipient && job.eventId === 'OTP_VERIFICATION') {
        recipient = {
          id: 'SYSTEM',
          fullName: 'Hệ thống',
          phone: job.data['[PHONE]'],
          email: '',
          username: 'system',
          role: 'system',
          status: 'active',
          mfaEnabled: false,
          notifications: { email: false, sms: true, push: false, zalo: false }
        } as any;
      }

      if (!recipient) {
        this.markAsSkipped(job, 'Recipient not found');
        return;
      }

      // 2. Fetch Template (US 03.08)
      const template = this.findTemplateForEvent(job.eventId);
      if (!template) {
        this.markAsSkipped(job, `No template found for event: ${job.eventId}`);
        return;
      }

      // 3. Channel Routing Guard (US 02.19)
      const channels = this.determineChannels(job, recipient, template);
      if (channels.length === 0) {
        this.markAsSkipped(job, 'No valid communication channels available or opted-in');
        return;
      }

      // 4. Render and Send for each channel
      for (const channel of channels) {
        const content = this.renderTemplate(template.content, job.data);
        const address = this.getRecipientAddress(recipient, channel);

        if (!address || !this.isValidAddress(address, channel)) {
          this.logResult(job, recipient, channel, 'skipped', `Invalid or missing ${channel} address`, content);
          continue;
        }

        // 5. Simulate API Call to Partner (SMTP/Zalo/SMS)
        const result = await this.simulateApiCall(channel, content, address);

        if (result.success) {
          this.logResult(job, recipient, channel, 'success', undefined, content, result.response);
        } else {
          // 6. Retry Policy & DLQ
          await this.handleFailure(job, recipient, channel, result.error, content);
        }
      }

      job.status = 'COMPLETED';
    } catch (error: any) {
      job.status = 'FAILED';
      job.error = error.message;
      console.error(`[Worker] Critical failure for Job ${jobId}:`, error);
    }
  }

  private findTemplateForEvent(eventId: string): NotificationTemplate | undefined {
    // Mapping eventId to eventGroup/name
    if (eventId === 'G2B_STATUS_CHANGE') return MOCK_NOTIFICATION_TEMPLATES.find(t => t.id === 'TMP-001');
    if (eventId === 'ENV_THRESHOLD_EXCEEDED') return MOCK_NOTIFICATION_TEMPLATES.find(t => t.id === 'TMP-004');
    if (eventId === 'LICENSE_EXPIRY') return MOCK_NOTIFICATION_TEMPLATES.find(t => t.id === 'TMP-005');
    if (eventId === 'OTP_VERIFICATION') return MOCK_NOTIFICATION_TEMPLATES.find(t => t.id === 'TMP-OTP');
    return undefined;
  }

  private determineChannels(job: NotificationJob, recipient: User, template: NotificationTemplate): ('Email' | 'SMS' | 'Push' | 'Zalo')[] {
    // US 14.03: Override Guard for CRITICAL events
    if (job.priority === 'CRITICAL') {
      return ['SMS', 'Zalo']; // Force SMS/Zalo for critical alerts
    }

    // Normal routing based on user preferences (US 02.19)
    // Mocking user preferences here as they might not be fully in the User object yet
    const userPrefs = recipient.notifications || { email: true, sms: false, push: true, zalo: true };
    
    const channels: ('Email' | 'SMS' | 'Push' | 'Zalo')[] = [];
    if (userPrefs.email && template.channel === 'Email') channels.push('Email');
    if (userPrefs.sms && template.channel === 'SMS') channels.push('SMS');
    if (userPrefs.push && template.channel === 'Push') channels.push('Push');
    if (userPrefs.zalo && template.channel === 'Zalo') channels.push('Zalo');

    // Default to template channel if no prefs found (fallback)
    if (channels.length === 0) channels.push(template.channel);

    return channels;
  }

  private renderTemplate(content: string, data: Record<string, string>): string {
    let rendered = content;
    Object.entries(data).forEach(([key, value]) => {
      rendered = rendered.replace(new RegExp(this.escapeRegExp(key), 'g'), value);
    });
    return rendered;
  }

  private escapeRegExp(string: string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private getRecipientAddress(recipient: User, channel: string): string | undefined {
    if (channel === 'Email') return recipient.email;
    if (channel === 'SMS' || channel === 'Zalo') return recipient.phone;
    if (channel === 'Push') return recipient.id; // Device ID simulation
    return undefined;
  }

  private isValidAddress(address: string, channel: string): boolean {
    if (channel === 'Email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
    if (channel === 'SMS' || channel === 'Zalo') return address.length >= 10;
    return true;
  }

  private async simulateApiCall(channel: string, content: string, address: string): Promise<{ success: boolean; response?: any; error?: string }> {
    // US 14.04: Config Binding - Use parameters from system config
    if (channel === 'SMS') {
      const config = MOCK_SYSTEM_CONFIG.smsConfig;
      console.log(`[SMS Gateway] Calling API: ${config.apiUrl}`);
      console.log(`[SMS Gateway] Using Brandname: ${config.brandname}`);
      // In production, this would be a real fetch/axios call using config.apiKey
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate random failures (10% chance)
    if (Math.random() < 0.1) {
      return { success: false, error: `${channel} Provider Timeout (504)` };
    }

    return { success: true, response: { messageId: `MSG-${Math.random().toString(36).substr(2, 5).toUpperCase()}`, status: 'delivered' } };
  }

  private async handleFailure(job: NotificationJob, recipient: User, channel: 'Email' | 'SMS' | 'Push' | 'Zalo', error: string | undefined, content: string) {
    // US 14.04: Exponential Backoff (2s, 5s, 10s)
    const backoffTimes = [2000, 5000, 10000];
    
    if (job.retryCount < 3) {
      const delay = backoffTimes[job.retryCount];
      job.retryCount++;
      job.status = 'RETRYING';
      job.nextRetryAt = new Date(Date.now() + delay).toISOString();
      console.log(`[Worker] Job ${job.id} failed. Retrying ${job.retryCount}/3 in ${delay/1000}s...`);
      
      this.logResult(job, recipient, channel, 'failed', `Retry ${job.retryCount}: ${error}`, content);
      
      // In a real system, we'd schedule this. Here we just simulate a delayed retry.
      setTimeout(() => this.processJob(job.id), delay);
    } else {
      job.status = 'FAILED';
      job.error = `Max retries reached. Last error: ${error}`;
      this.logResult(job, recipient, channel, 'failed', `DLQ: ${job.error}`, content);
      console.error(`[Worker] Job ${job.id} moved to Dead Letter Queue (DLQ).`);
    }
  }

  private logResult(
    job: NotificationJob, 
    recipient: User, 
    channel: 'Email' | 'SMS' | 'Push' | 'Zalo', 
    status: 'success' | 'failed' | 'skipped', 
    error?: string,
    content?: string,
    response?: any
  ) {
    const log: NotificationLog = {
      id: `LOG-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      jobId: job.id,
      recipientId: recipient.id,
      recipientAddress: this.maskAddress(this.getRecipientAddress(recipient, channel) || 'N/A', channel),
      channel,
      content: content || '',
      status,
      errorMessage: error,
      timestamp: new Date().toISOString(),
      providerResponse: response
    };
    this.logs.unshift(log);
  }

  private maskAddress(address: string, channel: string): string {
    if (channel === 'Email') {
      const [user, domain] = address.split('@');
      return `${user.substring(0, Math.min(user.length, 8))}**@${domain}`;
    }
    if (channel === 'SMS' || channel === 'Zalo') {
      return `${address.substring(0, 4)}****${address.substring(address.length - 2)}`;
    }
    return address;
  }

  private markAsSkipped(job: NotificationJob, reason: string) {
    job.status = 'SKIPPED';
    job.error = reason;
    console.warn(`[Worker] Job ${job.id} skipped: ${reason}`);
  }

  getLogs() {
    return this.logs;
  }
}

export const notificationWorker = new NotificationWorker();
