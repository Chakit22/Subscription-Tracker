/**
 * Type definitions for the subscription monitoring system
 */

/**
 * Represents a subscription found in an email
 */
export interface Subscription {
  merchant: string;
  amount: number | null;
  billing_cycle: 'monthly' | 'weekly' | 'yearly' | 'unknown';
  next_payment_date: string | null;
  email_id: string;
  email_subject: string;
  email_date: string;
}

/**
 * Gmail API message structure
 */
export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  payload?: {
    headers: Array<{
      name: string;
      value: string;
    }>;
    body?: {
      data?: string;
    };
    parts?: Array<{
      mimeType: string;
      body?: {
        data?: string;
      };
      parts?: Array<{
        mimeType: string;
        body?: {
          data?: string;
        };
      }>;
    }>;
  };
}

/**
 * Environment configuration
 */
export interface Config {
  google: {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    refreshToken: string;
  };
  telegram: {
    botToken: string;
    chatId: string;
  };
  cronSchedule: string;
}
