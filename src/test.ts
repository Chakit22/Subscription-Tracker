#!/usr/bin/env node

/**
 * Test script to verify all services are working correctly
 * Run with: node dist/test.js
 */

import { GmailService } from './gmailService';
import { TelegramService } from './telegramService';
import { getConfig } from './config';

async function runTests() {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║  Gmail Subscription Monitor - Test Suite  ║');
  console.log('╚════════════════════════════════════════════╝\n');

  let passed = 0;
  let failed = 0;

  // Test 1: Configuration
  console.log('Test 1: Configuration Loading...');
  try {
    const config = getConfig();
    console.log('✅ Configuration loaded successfully');
    console.log(`   - Google Client ID: ${config.google.clientId.substring(0, 20)}...`);
    console.log(`   - Telegram Bot Token: ${config.telegram.botToken.substring(0, 15)}...`);
    console.log(`   - Chat ID: ${config.telegram.chatId}`);
    console.log(`   - Cron Schedule: ${config.cronSchedule}\n`);
    passed++;
  } catch (error: any) {
    console.error('❌ Configuration test failed:', error.message);
    console.error('   Please check your .env file\n');
    failed++;
    process.exit(1);
  }

  // Test 2: Telegram Connection
  console.log('Test 2: Telegram Bot Connection...');
  try {
    const telegramService = new TelegramService();
    const connected = await telegramService.testConnection();
    
    if (connected) {
      console.log('✅ Telegram bot connected successfully\n');
      passed++;
    } else {
      console.error('❌ Telegram connection failed\n');
      failed++;
    }
  } catch (error: any) {
    console.error('❌ Telegram test failed:', error.message, '\n');
    failed++;
  }

  // Test 3: Send Test Message
  console.log('Test 3: Sending Test Telegram Message...');
  try {
    const telegramService = new TelegramService();
    await telegramService.sendSubscriptionSummary([
      {
        merchant: 'Test Service',
        amount: 19.99,
        billing_cycle: 'monthly',
        next_payment_date: '01/03/2026',
        email_id: 'test123',
        email_subject: 'Test Invoice',
        email_date: new Date().toISOString(),
      },
    ]);
    console.log('✅ Test message sent to Telegram successfully');
    console.log('   Check your Telegram for the test notification\n');
    passed++;
  } catch (error: any) {
    console.error('❌ Failed to send test message:', error.message, '\n');
    failed++;
  }

  // Test 4: Gmail Service Initialization
  console.log('Test 4: Gmail Service Initialization...');
  try {
    const gmailService = new GmailService();
    console.log('✅ Gmail service initialized successfully\n');
    passed++;
  } catch (error: any) {
    console.error('❌ Gmail initialization failed:', error.message, '\n');
    failed++;
  }

  // Test 5: Gmail API Call (fetch emails)
  console.log('Test 5: Gmail API Connection (fetching emails)...');
  try {
    const gmailService = new GmailService();
    const messages = await gmailService.fetchSubscriptionEmails();
    console.log(`✅ Gmail API working - found ${messages.length} subscription emails`);
    
    if (messages.length > 0) {
      console.log('   Sample emails:');
      messages.slice(0, 3).forEach((msg) => {
        const subject = msg.payload?.headers?.find(
          (h) => h.name.toLowerCase() === 'subject'
        )?.value || 'N/A';
        console.log(`   - ${subject.substring(0, 60)}${subject.length > 60 ? '...' : ''}`);
      });
    }
    console.log('');
    passed++;
  } catch (error: any) {
    console.error('❌ Gmail API test failed:', error.message);
    console.error('   This might be due to invalid refresh token.');
    console.error('   Try running: npm run setup\n');
    failed++;
  }

  // Summary
  console.log('═══════════════════════════════════════════');
  console.log('Test Summary:');
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log('═══════════════════════════════════════════\n');

  if (failed === 0) {
    console.log('🎉 All tests passed! Your setup is ready to use.');
    console.log('   Run "npm start" to start monitoring.\n');
  } else {
    console.log('⚠️  Some tests failed. Please fix the issues above.\n');
    process.exit(1);
  }
}

runTests().catch((error) => {
  console.error('Fatal error during testing:', error);
  process.exit(1);
});
