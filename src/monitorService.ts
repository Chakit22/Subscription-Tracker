import cron from 'node-cron';
import { GmailService } from './gmailService';
import { TelegramService } from './telegramService';
import { Subscription } from './types';
import { getConfig } from './config';

/**
 * Main monitoring service that coordinates Gmail and Telegram services
 */
export class MonitorService {
  private gmailService: GmailService;
  private telegramService: TelegramService;
  private subscriptions: Subscription[] = []; // In-memory storage

  constructor() {
    this.gmailService = new GmailService();
    this.telegramService = new TelegramService();
  }

  /**
   * Main monitoring logic - fetches emails and sends notifications
   */
  async runMonitoring(): Promise<void> {
    console.log('\n=== Starting subscription monitoring ===');
    console.log(`Timestamp: ${new Date().toISOString()}\n`);

    try {
      // Step 1: Fetch subscription emails from Gmail
      const messages = await this.gmailService.fetchSubscriptionEmails();

      if (messages.length === 0) {
        console.log('No subscription emails found');
        return;
      }

      // Step 2: Extract subscription data from each email
      console.log('Extracting subscription data...');
      const subscriptions: Subscription[] = [];

      for (const message of messages) {
        const subscription = this.gmailService.extractSubscriptionData(message);
        
        if (subscription) {
          subscriptions.push(subscription);
          console.log(`✓ Extracted: ${subscription.merchant} - ${subscription.amount ? `AUD $${subscription.amount}` : 'Amount N/A'}`);
        }
      }

      // Step 3: Store in memory (replace previous data)
      this.subscriptions = subscriptions;
      console.log(`\nStored ${subscriptions.length} subscription(s) in memory`);

      // Step 4: Send Telegram notification
      if (subscriptions.length > 0) {
        console.log('\nSending Telegram notification...');
        await this.telegramService.sendSubscriptionSummary(subscriptions);
      }

      console.log('\n=== Monitoring completed successfully ===\n');
    } catch (error: any) {
      console.error('\n❌ Monitoring failed:', error.message);
      
      // Send error notification to Telegram
      try {
        await this.sendErrorNotification(error.message);
      } catch (notifError) {
        console.error('Failed to send error notification:', notifError);
      }
    }
  }

  /**
   * Sends an error notification to Telegram
   * @param errorMessage Error message to send
   */
  private async sendErrorNotification(errorMessage: string): Promise<void> {
    const message = `⚠️ *Subscription Monitor Error*\n\n${errorMessage}\n\n_${new Date().toLocaleString()}_`;
    
    // We can't use the service method here since the error format is different
    const config = getConfig();
    const axios = require('axios');
    
    await axios.post(`https://api.telegram.org/bot${config.telegram.botToken}/sendMessage`, {
      chat_id: config.telegram.chatId,
      text: message,
      parse_mode: 'Markdown',
    });
  }

  /**
   * Starts the scheduled monitoring using cron
   */
  startScheduledMonitoring(): void {
    const config = getConfig();
    const schedule = config.cronSchedule;

    console.log('==============================================');
    console.log('Gmail Subscription Monitor');
    console.log('==============================================');
    console.log(`Schedule: ${schedule}`);
    console.log(`Next run: ${this.getNextCronRun(schedule)}`);
    console.log('==============================================\n');

    // Validate cron expression
    if (!cron.validate(schedule)) {
      throw new Error(`Invalid cron schedule: ${schedule}`);
    }

    // Run immediately on startup
    console.log('Running initial monitoring...');
    this.runMonitoring().catch((error) => {
      console.error('Initial monitoring failed:', error);
    });

    // Schedule recurring monitoring
    cron.schedule(schedule, () => {
      this.runMonitoring().catch((error) => {
        console.error('Scheduled monitoring failed:', error);
      });
    });

    console.log('Monitoring service started. Press Ctrl+C to stop.\n');
  }

  /**
   * Gets a human-readable description of when the cron will next run
   * @param schedule Cron schedule string
   * @returns Description string
   */
  private getNextCronRun(schedule: string): string {
    // Simple parser for common cron patterns
    const parts = schedule.split(' ');
    
    if (schedule === '0 9 */3 * *') {
      return 'Every 3 days at 9:00 AM';
    }
    
    if (parts[2] === '*/3') {
      return `Every 3 days at ${parts[1]}:${parts[0].padStart(2, '0')}`;
    }
    
    return 'Based on custom schedule';
  }

  /**
   * Gets the current subscriptions stored in memory
   * @returns Array of subscriptions
   */
  getSubscriptions(): Subscription[] {
    return this.subscriptions;
  }
}
