import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GmailMessage, Subscription } from './types';
import { getConfig } from './config';

/**
 * GmailService handles all Gmail API interactions
 */
export class GmailService {
  private oauth2Client: OAuth2Client;
  private gmail: any;

  constructor() {
    const config = getConfig();
    
    // Initialize OAuth2 client with credentials
    this.oauth2Client = new google.auth.OAuth2(
      config.google.clientId,
      config.google.clientSecret,
      config.google.redirectUri
    );

    // Set refresh token for automatic token refresh
    this.oauth2Client.setCredentials({
      refresh_token: config.google.refreshToken,
    });

    // Initialize Gmail API client
    this.gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
  }

  /**
   * Fetches emails matching the subscription query
   * @returns Array of Gmail message objects
   */
  async fetchSubscriptionEmails(): Promise<GmailMessage[]> {
    try {
      console.log('Fetching subscription emails from Gmail...');
      
      // Search query for subscription-related emails
      const query = 'subject:(invoice OR receipt OR subscription OR renewal)';
      
      // Get list of message IDs matching the query
      const response = await this.gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults: 50, // Limit to recent 50 emails
      });

      const messages = response.data.messages || [];
      console.log(`Found ${messages.length} subscription-related emails`);

      if (messages.length === 0) {
        return [];
      }

      // Fetch full message details for each email
      const fullMessages: GmailMessage[] = [];
      
      for (const message of messages) {
        try {
          const fullMessage = await this.gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            format: 'full', // Get full message with headers and body
          });
          
          fullMessages.push(fullMessage.data);
        } catch (error) {
          console.error(`Error fetching message ${message.id}:`, error);
          // Continue with other messages even if one fails
        }
      }

      return fullMessages;
    } catch (error: any) {
      console.error('Error fetching emails from Gmail:', error.message);
      throw new Error(`Gmail API error: ${error.message}`);
    }
  }

  /**
   * Extracts subscription information from a Gmail message
   * @param message Gmail message object
   * @returns Subscription object or null if data cannot be extracted
   */
  extractSubscriptionData(message: GmailMessage): Subscription | null {
    try {
      // Extract headers
      const headers = message.payload?.headers || [];
      const subject = headers.find((h) => h.name.toLowerCase() === 'subject')?.value || 'Unknown';
      const dateHeader = headers.find((h) => h.name.toLowerCase() === 'date')?.value || '';
      const from = headers.find((h) => h.name.toLowerCase() === 'from')?.value || '';

      // Extract email body (plain text or HTML)
      const bodyText = this.extractEmailBody(message);

      // Extract merchant name from 'From' header
      const merchant = this.extractMerchant(from, subject);

      // Extract amount (looking for AUD currency)
      const amount = this.extractAmount(bodyText, subject);

      // Extract billing cycle
      const billing_cycle = this.extractBillingCycle(bodyText, subject);

      // Extract next payment date
      const next_payment_date = this.extractNextPaymentDate(bodyText);

      return {
        merchant,
        amount,
        billing_cycle,
        next_payment_date,
        email_id: message.id,
        email_subject: subject,
        email_date: dateHeader,
      };
    } catch (error: any) {
      console.error(`Error extracting data from email ${message.id}:`, error.message);
      return null;
    }
  }

  /**
   * Extracts email body from message payload
   * @param message Gmail message object
   * @returns Decoded email body text
   */
  private extractEmailBody(message: GmailMessage): string {
    const payload = message.payload;
    
    if (!payload) {
      return '';
    }

    // Try to get body from direct body.data
    if (payload.body?.data) {
      return this.decodeBase64(payload.body.data);
    }

    // Try to get body from parts (multipart messages)
    if (payload.parts) {
      for (const part of payload.parts) {
        // Look for text/plain or text/html
        if (part.mimeType === 'text/plain' && part.body?.data) {
          return this.decodeBase64(part.body.data);
        }
        
        // Check nested parts
        if (part.parts) {
          for (const nestedPart of part.parts) {
            if (nestedPart.mimeType === 'text/plain' && nestedPart.body?.data) {
              return this.decodeBase64(nestedPart.body.data);
            }
          }
        }
      }

      // Fallback to HTML if plain text not found
      for (const part of payload.parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
          return this.decodeBase64(part.body.data);
        }
      }
    }

    return '';
  }

  /**
   * Decodes base64url encoded string
   * @param data Base64url encoded string
   * @returns Decoded string
   */
  private decodeBase64(data: string): string {
    try {
      // Gmail uses base64url encoding (replace - with +, _ with /)
      const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
      return Buffer.from(base64, 'base64').toString('utf-8');
    } catch (error) {
      return '';
    }
  }

  /**
   * Extracts merchant name from email sender or subject
   * @param from From header value
   * @param subject Email subject
   * @returns Merchant name
   */
  private extractMerchant(from: string, subject: string): string {
    // Extract name from "Name <email@example.com>" format
    const nameMatch = from.match(/^([^<]+)/);
    if (nameMatch) {
      return nameMatch[1].trim();
    }

    // Extract domain from email
    const emailMatch = from.match(/<([^@]+@([^>]+))>/);
    if (emailMatch) {
      const domain = emailMatch[2].replace('www.', '');
      return domain.split('.')[0];
    }

    // Fallback to subject line
    return subject.split(' ')[0] || 'Unknown';
  }

  /**
   * Extracts amount in AUD from email body
   * @param text Email body text
   * @param subject Email subject
   * @returns Amount or null if not found
   */
  private extractAmount(text: string, subject: string): number | null {
    // Combine subject and body for better matching
    const fullText = `${subject} ${text}`;

    // Regex patterns for AUD amounts
    const patterns = [
      /(?:AUD|A\$|\$AU|AU\$)\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
      /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:AUD|A\$|\$AU|AU\$)/i,
      /\$\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/,
    ];

    for (const pattern of patterns) {
      const match = fullText.match(pattern);
      if (match) {
        // Remove commas and parse as float
        const amount = parseFloat(match[1].replace(/,/g, ''));
        if (!isNaN(amount) && amount > 0) {
          return amount;
        }
      }
    }

    return null;
  }

  /**
   * Extracts billing cycle from email body
   * @param text Email body text
   * @param subject Email subject
   * @returns Billing cycle type
   */
  private extractBillingCycle(text: string, subject: string): 'monthly' | 'weekly' | 'yearly' | 'unknown' {
    const fullText = `${subject} ${text}`.toLowerCase();

    if (/\b(annual|yearly|year|per year)\b/i.test(fullText)) {
      return 'yearly';
    }
    
    if (/\b(monthly|month|per month)\b/i.test(fullText)) {
      return 'monthly';
    }
    
    if (/\b(weekly|week|per week)\b/i.test(fullText)) {
      return 'weekly';
    }

    return 'unknown';
  }

  /**
   * Extracts next payment date from email body
   * @param text Email body text
   * @returns Next payment date string or null
   */
  private extractNextPaymentDate(text: string): string | null {
    // Common date patterns for next payment
    const patterns = [
      /next (?:payment|billing|charge|renewal)(?: date)?:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /(?:renews|bills|charges) on:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /(?:payment|billing) date:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }
}
