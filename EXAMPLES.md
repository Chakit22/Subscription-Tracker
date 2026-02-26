# Example Output & Usage

This document shows what you can expect to see when running the Gmail Subscription Monitor.

## 🚀 Starting the Application

```bash
$ npm start

> gmail-subscription-monitor@1.0.0 start
> node dist/index.js

Loading configuration...
✓ Configuration loaded successfully

==============================================
Gmail Subscription Monitor
==============================================
Schedule: 0 9 */3 * *
Next run: Every 3 days at 9:00 AM
==============================================

Running initial monitoring...

=== Starting subscription monitoring ===
Timestamp: 2026-02-26T01:30:00.000Z

Fetching subscription emails from Gmail...
Found 15 subscription-related emails
Extracting subscription data...
✓ Extracted: Netflix - AUD $15.99
✓ Extracted: Spotify - AUD $11.99
✓ Extracted: Amazon Prime Video - AUD $6.99
✓ Extracted: AWS - AUD $45.23
✓ Extracted: GitHub Pro - AUD $4.00
✓ Extracted: Adobe Creative Cloud - AUD $54.99
✓ Extracted: Dropbox Plus - AUD $11.99
✓ Extracted: YouTube Premium - AUD $11.99
✓ Extracted: Microsoft 365 - AUD $10.50
✓ Extracted: ChatGPT Plus - AUD $20.00
✓ Extracted: Medium - AUD $5.00
✓ Extracted: Notion - Amount N/A
✓ Extracted: Canva Pro - AUD $12.95
✓ Extracted: Grammarly Premium - AUD $12.00
✓ Extracted: Heroku - AUD $7.00

Stored 15 subscription(s) in memory

Sending Telegram notification...
Successfully sent Telegram notification for 15 subscriptions

=== Monitoring completed successfully ===

Monitoring service started. Press Ctrl+C to stop.
```

## 📱 Telegram Notification Example

Here's what you'll receive in your Telegram:

```
🔔 Subscription Report

Found 15 subscription(s)
💰 Estimated monthly cost: AUD $230.62

───────────────────

1. Netflix
   💵 Amount: AUD $15.99
   📅 Cycle: Monthly
   🗓 Next payment: 01/03/2026
   📧 Email: 26/02/2026

2. Spotify
   💵 Amount: AUD $11.99
   📅 Cycle: Monthly
   🗓 Next payment: 28/02/2026
   📧 Email: 25/02/2026

3. Amazon Prime Video
   💵 Amount: AUD $6.99
   📅 Cycle: Monthly
   📧 Email: 24/02/2026

4. AWS
   💵 Amount: AUD $45.23
   📅 Cycle: Monthly
   📧 Email: 23/02/2026

5. GitHub Pro
   💵 Amount: AUD $4.00
   📅 Cycle: Monthly
   🗓 Next payment: 10/03/2026
   📧 Email: 22/02/2026

6. Adobe Creative Cloud
   💵 Amount: AUD $54.99
   📅 Cycle: Monthly
   🗓 Next payment: 15/03/2026
   📧 Email: 21/02/2026

7. Dropbox Plus
   💵 Amount: AUD $11.99
   📅 Cycle: Monthly
   📧 Email: 20/02/2026

8. YouTube Premium
   💵 Amount: AUD $11.99
   📅 Cycle: Monthly
   📧 Email: 19/02/2026

9. Microsoft 365
   💵 Amount: AUD $10.50
   📅 Cycle: Monthly
   📧 Email: 18/02/2026

10. ChatGPT Plus
   💵 Amount: AUD $20.00
   📅 Cycle: Monthly
   🗓 Next payment: 05/03/2026
   📧 Email: 17/02/2026

11. Medium
   💵 Amount: AUD $5.00
   📅 Cycle: Monthly
   📧 Email: 16/02/2026

12. Notion
   💵 Amount: Not found
   📅 Cycle: Unknown
   📧 Email: 15/02/2026

13. Canva Pro
   💵 Amount: AUD $12.95
   📅 Cycle: Yearly
   🗓 Next payment: 01/09/2026
   📧 Email: 14/02/2026

14. Grammarly Premium
   💵 Amount: AUD $12.00
   📅 Cycle: Monthly
   📧 Email: 13/02/2026

15. Heroku
   💵 Amount: AUD $7.00
   📅 Cycle: Monthly
   📧 Email: 12/02/2026

───────────────────
Generated on 26/02/2026, 10:30:00 AM
```

## 🧪 Test Suite Output

```bash
$ npm test

> gmail-subscription-monitor@1.0.0 test
> npm run build && node dist/test.js

> gmail-subscription-monitor@1.0.0 build
> tsc

╔════════════════════════════════════════════╗
║  Gmail Subscription Monitor - Test Suite  ║
╚════════════════════════════════════════════╝

Test 1: Configuration Loading...
✅ Configuration loaded successfully
   - Google Client ID: 123456789012-abc123...
   - Telegram Bot Token: 1234567890:ABC...
   - Chat ID: 123456789
   - Cron Schedule: 0 9 */3 * *

Test 2: Telegram Bot Connection...
Telegram bot connected: your_bot_username
✅ Telegram bot connected successfully

Test 3: Sending Test Telegram Message...
Successfully sent Telegram notification for 1 subscriptions
✅ Test message sent to Telegram successfully
   Check your Telegram for the test notification

Test 4: Gmail Service Initialization...
✅ Gmail service initialized successfully

Test 5: Gmail API Connection (fetching emails)...
Fetching subscription emails from Gmail...
Found 15 subscription-related emails
✅ Gmail API working - found 15 subscription emails
   Sample emails:
   - Your Netflix invoice for February 2026
   - Spotify Premium - Receipt
   - AWS Monthly Billing Statement

═══════════════════════════════════════════
Test Summary:
  ✅ Passed: 5
  ❌ Failed: 0
═══════════════════════════════════════════

🎉 All tests passed! Your setup is ready to use.
   Run "npm start" to start monitoring.
```

## 🔧 Setup Validator Output

```bash
$ ./validate-setup.sh

╔════════════════════════════════════════════════════════════╗
║  Gmail Subscription Monitor - Setup Validator             ║
╚════════════════════════════════════════════════════════════╝

[1/7] Checking Node.js installation...
✓ Node.js is installed: v20.11.0

[2/7] Checking npm installation...
✓ npm is installed: v10.2.4

[3/7] Checking dependencies...
✓ Dependencies are installed

[4/7] Checking build...
✓ Project is built

[5/7] Checking .env file...
✓ .env file exists
   Checking environment variables...
   ✓ All required variables are set

[6/7] Ready to test the setup...
Do you want to run the test suite now? (y/n) y

> gmail-subscription-monitor@1.0.0 test
> npm run build && node dist/test.js

[... test output ...]

[7/7] Setup validation complete!

════════════════════════════════════════════════════════════
Next Steps:
════════════════════════════════════════════════════════════

1. If you haven't set up OAuth yet:
   npm run setup

2. Run tests to verify everything works:
   npm test

3. Start the monitoring service:
   npm start

4. Or run in development mode:
   npm run dev

════════════════════════════════════════════════════════════

📚 Documentation:
   - Quick Start: QUICKSTART.md
   - Full Docs: README.md
   - Summary: PROJECT_SUMMARY.md

🆘 Need help? Check the troubleshooting section in README.md
```

## 🔐 OAuth Setup Output

```bash
$ npm run setup

> gmail-subscription-monitor@1.0.0 setup
> ts-node src/setup-oauth.ts

==============================================
Gmail API OAuth2 Setup
==============================================

Enter your Google Client ID: 123456789012-abc123def456.apps.googleusercontent.com
Enter your Google Client Secret: GOCSPX-abc123def456ghi789

📋 Step 1: Authorize this app by visiting this URL:

https://accounts.google.com/o/oauth2/v2/auth?access_type=offline&scope=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fgmail.readonly&response_type=code&client_id=123456789012-abc123def456.apps.googleusercontent.com&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Foauth2callback&prompt=consent

📋 Step 2: After authorization, you will be redirected to localhost.
📋 Step 3: The authorization code will be captured automatically.

⏳ Waiting for authorization... (listening on port 3000)

✅ Authorization successful!

==============================================
Add these to your .env file:
==============================================

GOOGLE_CLIENT_ID=123456789012-abc123def456.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456ghi789
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
GOOGLE_REFRESH_TOKEN=1//0gABC123DEF456GHI789JKL012MNO345PQR678STU901VWX234YZ

==============================================
```

## ❌ Error Examples

### Missing Configuration

```bash
$ npm start

Loading configuration...
❌ Fatal error: Missing required environment variables: GOOGLE_REFRESH_TOKEN, TELEGRAM_BOT_TOKEN

Please check your .env file and ensure all required variables are set.
```

### Gmail API Error

```bash
=== Starting subscription monitoring ===
Timestamp: 2026-02-26T01:30:00.000Z

Fetching subscription emails from Gmail...

❌ Monitoring failed: Gmail API error: Invalid Credentials

⚠️  Some tests failed. Please fix the issues above.

Try running: npm run setup
```

### Telegram API Error

```bash
Sending Telegram notification...

❌ Monitoring failed: Failed to send Telegram message: Bad Request: chat not found

Note: Make sure you've started a conversation with your bot first.
```

## 🔄 Scheduled Run Example

```bash
# After initial run, the service waits for the next scheduled time

Monitoring service started. Press Ctrl+C to stop.

[3 days later at 9:00 AM]

=== Starting subscription monitoring ===
Timestamp: 2026-03-01T01:00:00.000Z

Fetching subscription emails from Gmail...
Found 18 subscription-related emails
[... monitoring continues ...]
```

## 🛑 Graceful Shutdown

```bash
Monitoring service started. Press Ctrl+C to stop.

^C

Shutting down gracefully...
```

## 📊 Real-World Scenarios

### Scenario 1: New User - First Run

```bash
$ npm start

Loading configuration...
✓ Configuration loaded successfully

==============================================
Gmail Subscription Monitor
==============================================
Schedule: 0 9 */3 * *
Next run: Every 3 days at 9:00 AM
==============================================

Running initial monitoring...

=== Starting subscription monitoring ===

Fetching subscription emails from Gmail...
Found 25 subscription-related emails

Extracting subscription data...
✓ Extracted: Netflix - AUD $15.99
✓ Extracted: Spotify - AUD $11.99
[... 23 more ...]

Stored 25 subscription(s) in memory

Sending Telegram notification...
Successfully sent Telegram notification for 25 subscriptions

=== Monitoring completed successfully ===

💡 Wow! That's a lot of subscriptions. You're spending ~AUD $450/month on subscriptions.
```

### Scenario 2: No Subscriptions Found

```bash
=== Starting subscription monitoring ===

Fetching subscription emails from Gmail...
Found 0 subscription-related emails

No subscription emails found

=== Monitoring completed successfully ===
```

### Scenario 3: Partial Data Extraction

```bash
Extracting subscription data...
✓ Extracted: Netflix - AUD $15.99
✓ Extracted: Spotify - AUD $11.99
✓ Extracted: Some Service - Amount N/A  ← Amount not found
✓ Extracted: Another Service - AUD $9.99

Telegram notification will show:
   💵 Amount: Not found  ← For services where amount wasn't extracted
```

---

## 💡 Tips

1. **Check Telegram First**: Always verify you received the test message after running `npm test`
2. **Review Output**: The console logs show exactly which subscriptions were found
3. **Validate Amounts**: Double-check extracted amounts match your actual bills
4. **Customize Query**: If you're missing subscriptions, adjust the Gmail search query in `gmailService.ts`
5. **Schedule Wisely**: Choose a schedule that makes sense for your billing cycles

## 🎯 What Success Looks Like

✅ Clean startup with no errors
✅ Subscriptions found and extracted
✅ Telegram message received with correct data
✅ Service continues running (doesn't crash)
✅ Scheduled runs happen automatically

## 🆘 What Failure Looks Like

❌ Configuration errors on startup
❌ 401/403 errors from Gmail API
❌ Telegram message not received
❌ Service crashes or exits unexpectedly
❌ No subscriptions found when you know you have them

→ See README.md troubleshooting section for solutions!
