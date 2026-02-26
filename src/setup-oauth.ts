import { google } from 'googleapis';
import * as http from 'http';
import * as url from 'url';
import * as readline from 'readline';

/**
 * OAuth2 Setup Script
 * 
 * This script helps you generate a refresh token for Gmail API access.
 * 
 * Prerequisites:
 * 1. Create a project in Google Cloud Console
 * 2. Enable Gmail API
 * 3. Create OAuth 2.0 credentials (Desktop app)
 * 4. Download credentials and update .env file
 * 
 * Usage:
 *   npm run setup
 */

const SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];
const PORT = 3000;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;

async function setupOAuth() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('\n==============================================');
  console.log('Gmail API OAuth2 Setup');
  console.log('==============================================\n');

  // Get credentials from user
  const clientId = await question(rl, 'Enter your Google Client ID: ');
  const clientSecret = await question(rl, 'Enter your Google Client Secret: ');

  if (!clientId || !clientSecret) {
    console.error('Error: Client ID and Secret are required');
    rl.close();
    process.exit(1);
  }

  // Create OAuth2 client
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    REDIRECT_URI
  );

  // Generate auth URL
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent', // Force consent screen to get refresh token
  });

  console.log('\n📋 Step 1: Authorize this app by visiting this URL:');
  console.log('\n' + authUrl + '\n');
  console.log('📋 Step 2: After authorization, you will be redirected to localhost.');
  console.log('📋 Step 3: The authorization code will be captured automatically.\n');

  // Start local server to capture the code
  const server = http.createServer(async (req, res) => {
    try {
      if (req.url && req.url.indexOf('/oauth2callback') > -1) {
        const qs = new url.URL(req.url, REDIRECT_URI).searchParams;
        const code = qs.get('code');

        if (!code) {
          res.end('Error: No authorization code received');
          return;
        }

        res.end('✅ Authorization successful! You can close this window and return to the terminal.');

        // Exchange code for tokens
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        console.log('\n✅ Authorization successful!\n');
        console.log('==============================================');
        console.log('Add these to your .env file:');
        console.log('==============================================\n');
        console.log(`GOOGLE_CLIENT_ID=${clientId}`);
        console.log(`GOOGLE_CLIENT_SECRET=${clientSecret}`);
        console.log(`GOOGLE_REDIRECT_URI=${REDIRECT_URI}`);
        console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
        console.log('\n==============================================\n');

        server.close();
        rl.close();
        process.exit(0);
      }
    } catch (error: any) {
      console.error('Error during authorization:', error.message);
      res.end('Error during authorization. Check the terminal for details.');
      server.close();
      rl.close();
      process.exit(1);
    }
  });

  server.listen(PORT, () => {
    console.log(`⏳ Waiting for authorization... (listening on port ${PORT})\n`);
  });
}

function question(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
}

setupOAuth();
