# Quick Start Guide

## 1️⃣ Initial Setup (One-time)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Google Cloud Console

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API"
   - Click "Enable"
4. Create OAuth credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Desktop app"
   - Save your **Client ID** and **Client Secret**

### Step 3: Set Up Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` and follow instructions
3. Save your **Bot Token**
4. To get your **Chat ID**:
   - Send any message to your bot
   - Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
   - Find `"chat":{"id":XXXXXXX}`

### Step 4: Configure OAuth2

1. Build the project:
   ```bash
   npm run build
   ```

2. Run the OAuth setup wizard:
   ```bash
   npm run setup
   ```

3. Enter your Google Client ID and Secret when prompted
4. Follow the authorization URL in your browser
5. Copy the output to your `.env` file

### Step 5: Create .env File

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
GOOGLE_REFRESH_TOKEN=your_refresh_token

TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=123456789

# Every 3 days at 9 AM
CRON_SCHEDULE=0 9 */3 * *
```

## 2️⃣ Running the Monitor

### Development Mode (with hot reload)
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

## 3️⃣ Expected Output

When running, you'll see:

```
==============================================
Gmail Subscription Monitor
==============================================
Schedule: 0 9 */3 * *
Next run: Every 3 days at 9:00 AM
==============================================

Running initial monitoring...

=== Starting subscription monitoring ===
Timestamp: 2026-02-26T10:30:00.000Z

Fetching subscription emails from Gmail...
Found 12 subscription-related emails
Extracting subscription data...
✓ Extracted: Netflix - AUD $15.99
✓ Extracted: Spotify - AUD $11.99
✓ Extracted: AWS - AUD $50.00
...

Stored 12 subscription(s) in memory

Sending Telegram notification...
Successfully sent Telegram notification for 12 subscriptions

=== Monitoring completed successfully ===
```

You'll also receive a Telegram message like:

```
🔔 Subscription Report

Found 12 subscription(s)
💰 Estimated monthly cost: AUD $245.67

───────────────────

1. Netflix
   💵 Amount: AUD $15.99
   📅 Cycle: Monthly
   🗓 Next payment: 01/03/2026
   📧 Email: 26/02/2026

2. Spotify
   💵 Amount: AUD $11.99
   📅 Cycle: Monthly
   📧 Email: 25/02/2026

...

───────────────────
Generated on 26/02/2026, 10:30:00 AM
```

## 4️⃣ Testing

### Test Telegram Connection
Create a simple test script or modify `src/index.ts` temporarily to test:

```typescript
import { TelegramService } from './telegramService';

const telegram = new TelegramService();
telegram.testConnection();
```

### Test Gmail Connection
The first run will automatically test Gmail connectivity and show you results.

## 5️⃣ Customization

### Change Schedule
Edit `CRON_SCHEDULE` in `.env`:
- Every Monday: `0 9 * * 1`
- Daily at noon: `0 12 * * *`
- Every week: `0 9 * * 0`

### Change Email Query
Edit `src/gmailService.ts`, line ~33:
```typescript
const query = 'subject:(invoice OR receipt OR subscription OR renewal)';
```

Add more terms or use Gmail search operators:
```typescript
const query = 'subject:(invoice OR receipt OR subscription OR renewal OR billing) from:(*@company.com)';
```

## 6️⃣ Troubleshooting

### "Invalid credentials"
- Re-run `npm run setup`
- Make sure you copied the entire refresh token

### "No emails found"
- Check Gmail search manually: use the same query in Gmail web
- Adjust the query in `gmailService.ts`

### "Telegram error 400"
- Verify bot token is correct
- Make sure you've sent a message to your bot first

### Build errors
```bash
rm -rf dist node_modules
npm install --cache /tmp/npm-cache
npm run build
```

## 7️⃣ Running as Background Service

### Using PM2 (Recommended)
```bash
npm install -g pm2
pm2 start dist/index.js --name gmail-monitor
pm2 save
pm2 startup
```

View logs:
```bash
pm2 logs gmail-monitor
```

### Using nohup
```bash
nohup npm start > monitor.log 2>&1 &
```

## 8️⃣ Stopping the Service

If running in terminal:
- Press `Ctrl+C`

If using PM2:
```bash
pm2 stop gmail-monitor
```

## 📊 What Gets Tracked

The script searches for emails containing:
- **invoice**
- **receipt**
- **subscription**
- **renewal**

And extracts:
- ✅ Merchant name (from sender)
- ✅ Amount in AUD (supports $, AUD, A$, AU$)
- ✅ Billing cycle (monthly, weekly, yearly)
- ✅ Next payment date (if available)
- ✅ Email metadata

## 🔐 Security Best Practices

1. Never commit `.env` file
2. Keep refresh token secure (it gives full Gmail access)
3. Use environment variables in production
4. Regularly rotate Telegram bot token
5. Only grant read-only Gmail permissions

## 🎯 Next Steps

This is an MVP. Future enhancements could include:
- Database storage (PostgreSQL, MongoDB)
- Web dashboard for visualization
- Automatic subscription cancellation
- Multiple currency support
- Email analysis and recommendations
- Duplicate detection
- Historical tracking and trends

---

Need help? Check the main README.md for detailed documentation.
