import axios from 'axios';
import { Subscription } from './types';
import { getConfig } from './config';

/**
 * TelegramService handles sending notifications via Telegram Bot API
 */
export class TelegramService {
  private botToken: string;
  private chatId: string;
  private apiUrl: string;

  constructor() {
    const config = getConfig();
    this.botToken = config.telegram.botToken;
    this.chatId = config.telegram.chatId;
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  /**
   * Sends a formatted message with subscription summary to Telegram
   * @param subscriptions Array of subscription objects
   */
  async sendSubscriptionSummary(subscriptions: Subscription[]): Promise<void> {
    try {
      if (subscriptions.length === 0) {
        console.log('No subscriptions to send');
        return;
      }

      // Format the message
      const messages = this.formatSubscriptionMessage(subscriptions);

      // Send all message chunks
      for (let i = 0; i < messages.length; i++) {
        await axios.post(`${this.apiUrl}/sendMessage`, {
          chat_id: this.chatId,
          text: messages[i],
          parse_mode: 'Markdown',
        });
        
        // Small delay between messages to avoid rate limiting
        if (i < messages.length - 1) {
          await this.delay(100);
        }
      }

      console.log(`Successfully sent Telegram notification for ${subscriptions.length} subscriptions in ${messages.length} message(s)`);
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error('Telegram API error:', error.response?.data || error.message);
        throw new Error(`Failed to send Telegram message: ${error.response?.data?.description || error.message}`);
      } else {
        console.error('Error sending Telegram message:', error.message);
        throw new Error(`Telegram error: ${error.message}`);
      }
    }
  }

  /**
   * Formats subscriptions into readable Telegram messages
   * Splits into multiple messages if content exceeds Telegram's 4096 character limit
   * @param subscriptions Array of subscription objects
   * @returns Array of formatted message strings
   */
  private formatSubscriptionMessage(subscriptions: Subscription[]): string[] {
    const MAX_MESSAGE_LENGTH = 4096;
    const messages: string[] = [];
    
    // Calculate total monthly cost
    let totalMonthly = 0;
    subscriptions.forEach((sub) => {
      if (sub.amount) {
        if (sub.billing_cycle === 'yearly') {
          totalMonthly += sub.amount / 12;
        } else if (sub.billing_cycle === 'monthly') {
          totalMonthly += sub.amount;
        } else if (sub.billing_cycle === 'weekly') {
          totalMonthly += sub.amount * 4.33;
        }
      }
    });

    // Build header
    let header = `🔔 *Subscription Report*\n\n`;
    header += `Found ${subscriptions.length} subscription(s)\n`;
    
    if (totalMonthly > 0) {
      header += `💰 Estimated monthly cost: *AUD $${totalMonthly.toFixed(2)}*\n\n`;
    }
    
    header += `───────────────────\n\n`;

    // Build footer
    const footer = `\n───────────────────\n_Generated on ${new Date().toLocaleString()}_`;

    // Build subscription entries
    let currentMessage = header;
    let currentBatch = 1;

    subscriptions.forEach((sub, index) => {
      let entry = `${index + 1}. *${this.escapeMarkdown(sub.merchant)}*\n`;
      
      if (sub.amount) {
        entry += `   💵 Amount: AUD $${sub.amount.toFixed(2)}\n`;
      } else {
        entry += `   💵 Amount: Not found\n`;
      }
      
      entry += `   📅 Cycle: ${this.capitalizeFirst(sub.billing_cycle)}\n`;
      
      if (sub.next_payment_date) {
        entry += `   🗓 Next payment: ${this.escapeMarkdown(sub.next_payment_date)}\n`;
      }
      
      entry += `   📧 Email: ${sub.email_date ? new Date(sub.email_date).toLocaleDateString() : 'N/A'}\n`;
      entry += `\n`;

      // Check if adding this entry would exceed the limit
      const potentialLength = currentMessage.length + entry.length + footer.length;
      
      if (potentialLength > MAX_MESSAGE_LENGTH) {
        // Finalize current message
        currentMessage += footer.replace('Generated on', `Generated on (Part ${currentBatch}/${Math.ceil(subscriptions.length / 10)})`);
        messages.push(currentMessage);
        
        // Start new message
        currentBatch++;
        currentMessage = `🔔 *Subscription Report (continued)*\n\n───────────────────\n\n${entry}`;
      } else {
        currentMessage += entry;
      }
    });

    // Add the final message
    currentMessage += footer;
    if (messages.length > 0) {
      currentMessage = currentMessage.replace('Generated on', `Generated on (Part ${currentBatch}/${currentBatch})`);
    }
    messages.push(currentMessage);

    return messages;
  }

  /**
   * Escapes special Markdown characters for Telegram
   * @param text Text to escape
   * @returns Escaped text
   */
  private escapeMarkdown(text: string): string {
    // Escape special Markdown characters
    return text.replace(/([_*[\]()~`>#+\-=|{}.!])/g, '\\$1');
  }

  /**
   * Capitalizes first letter of a string
   * @param text Text to capitalize
   * @returns Capitalized text
   */
  private capitalizeFirst(text: string): string {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /**
   * Tests the Telegram bot connection
   * @returns True if connection successful
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.apiUrl}/getMe`);
      console.log('Telegram bot connected:', response.data.result.username);
      return true;
    } catch (error: any) {
      console.error('Failed to connect to Telegram:', error.response?.data || error.message);
      return false;
    }
  }

  /**
   * Delays execution for specified milliseconds
   * @param ms Milliseconds to delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
