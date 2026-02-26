# Gmail Subscription Monitor

A Node.js + TypeScript application that monitors your Gmail account for subscription emails and sends you automated Telegram notifications with a summary of all your subscriptions.

## Features

- 🔐 **Secure Gmail Integration**: Uses OAuth2 for secure access to your Gmail account
- 🔍 **Smart Email Detection**: Automatically finds subscription-related emails using keywords
- 💰 **Subscription Tracking**: Extracts merchant name, amount (AUD), billing cycle, and next payment date
- 📱 **Telegram Notifications**: Sends formatted summaries directly to your Telegram
- ⏰ **Automated Scheduling**: Runs on a configurable schedule using cron
- 🛡️ **Error Handling**: Robust error handling with notifications
- 📊 **Monthly Cost Estimate**: Calculates total estimated monthly subscription costs

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v16 or higher) and npm installed
2. **Google Cloud Account** with Gmail API access
3. **Telegram Bot** and chat ID

## Setup Instructions

### 1. Install Dependencies

```bash
cd gmail-subscription-monitor
npm install
```

### 2. Set Up Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Gmail API**:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Gmail API" and enable it
4. Create OAuth 2.0 Credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Choose "Desktop app" as application type
   - Download the credentials JSON file
   - Note your `Client ID` and `Client Secret`

### 3. Set Up Telegram Bot

1. Open Telegram and search for [@BotFather](https://t.me/botfather)
2. Send `/newbot` and follow the instructions to create a new bot
3. Save the **Bot Token** you receive
4. Get your **Chat ID**:
   - Send a message to your bot
   - Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
   - Look for `"chat":{"id":` in the response

### 4. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Run the OAuth2 setup script:
   ```bash
   npm run build
   npm run setup
   ```
   
   This will guide you through authorizing the app and generate your refresh token.

3. Update `.env` with all required values:
   ```env
   GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret_here
   GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
   GOOGLE_REFRESH_TOKEN=your_refresh_token_here

   TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
   TELEGRAM_CHAT_ID=your_chat_id_here

   # Cron schedule (default: every 3 days at 9 AM)
   CRON_SCHEDULE=0 9 */3 * *
   ```

### 5. Build and Run

Build the TypeScript code:
```bash
npm run build
```

Start the monitoring service:
```bash
npm start
```

Or run in development mode with ts-node:
```bash
npm run dev
```

## Cron Schedule Configuration

The `CRON_SCHEDULE` uses standard cron syntax:

```
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6) (Sunday to Saturday)
│ │ │ │ │
│ │ │ │ │
* * * * *
```

### Examples:

- `0 9 */3 * *` - Every 3 days at 9:00 AM (default)
- `0 8 * * 1` - Every Monday at 8:00 AM
- `0 0 1 * *` - First day of every month at midnight
- `0 12 * * *` - Every day at noon

## How It Works

1. **Gmail Query**: Searches for emails with subjects containing: invoice, receipt, subscription, or renewal
2. **Data Extraction**: For each email, extracts:
   - Merchant name (from sender)
   - Amount in AUD (supports various formats)
   - Billing cycle (monthly, weekly, yearly)
   - Next payment date
3. **In-Memory Storage**: Stores subscription data temporarily (no database required)
4. **Telegram Notification**: Sends a formatted summary including:
   - Number of subscriptions found
   - Estimated monthly cost
   - Details for each subscription

## Project Structure

```
gmail-subscription-monitor/
├── src/
│   ├── index.ts              # Main entry point
│   ├── config.ts             # Configuration management
│   ├── types.ts              # TypeScript type definitions
│   ├── gmailService.ts       # Gmail API integration
│   ├── telegramService.ts    # Telegram Bot API integration
│   ├── monitorService.ts     # Main monitoring logic
│   └── setup-oauth.ts        # OAuth2 setup helper
├── dist/                     # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── .env                      # Your configuration (not committed)
├── .env.example              # Example configuration
└── README.md
```

## Error Handling

The application includes comprehensive error handling:

- **Gmail API Errors**: Retries and logs failures, continues with other emails
- **Telegram API Errors**: Detailed error messages with API response
- **Missing Data**: Gracefully handles missing amounts, dates, or other fields
- **Configuration Errors**: Validates all required environment variables on startup
- **Runtime Errors**: Sends error notifications to Telegram

## Running as a Service

### macOS (launchd)

Create a launch agent file at `~/Library/LaunchAgents/com.gmail-monitor.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.gmail-monitor</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/Users/YOUR_USERNAME/gmail-subscription-monitor/dist/index.js</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
</dict>
</plist>
```

Load the service:
```bash
launchctl load ~/Library/LaunchAgents/com.gmail-monitor.plist
```

### Linux (systemd)

Create a service file at `/etc/systemd/system/gmail-monitor.service`:

```ini
[Unit]
Description=Gmail Subscription Monitor
After=network.target

[Service]
Type=simple
User=YOUR_USERNAME
WorkingDirectory=/home/YOUR_USERNAME/gmail-subscription-monitor
ExecStart=/usr/bin/node /home/YOUR_USERNAME/gmail-subscription-monitor/dist/index.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
sudo systemctl enable gmail-monitor
sudo systemctl start gmail-monitor
```

## Troubleshooting

### Gmail API Issues

- **401 Unauthorized**: Refresh token may be expired. Re-run `npm run setup`
- **403 Forbidden**: Ensure Gmail API is enabled in Google Cloud Console
- **No emails found**: Check your search query matches your email subjects

### Telegram Issues

- **400 Bad Request**: Check your bot token is correct
- **Chat not found**: Ensure you've started a conversation with your bot first

### General Issues

- **Module not found**: Run `npm install` again
- **TypeScript errors**: Run `npm run build` to recompile

## Security Notes

- ⚠️ Never commit your `.env` file or expose your tokens
- 🔐 Refresh tokens give full access to your Gmail - keep them secure
- 🛡️ The OAuth2 flow only requests read-only Gmail access
- 🔒 All API communications use HTTPS

## Future Enhancements (MVP not included)

- Database storage for historical tracking
- Automatic subscription cancellation
- Web dashboard for visualization
- Multiple currency support
- Custom email filtering rules
- Subscription comparison and recommendations

## License

MIT

## Support

For issues or questions, please check:
1. This README's troubleshooting section
2. Ensure all environment variables are correctly set
3. Check the console logs for detailed error messages

---

**Note**: This is an MVP (Minimum Viable Product) for tracking subscriptions. Automatic cancellation and advanced features are not included in this version.
