import { MonitorService } from './monitorService';
import { getConfig } from './config';

/**
 * Main entry point for the Gmail Subscription Monitor
 */
async function main() {
  try {
    // Validate configuration
    console.log('Loading configuration...');
    getConfig();
    console.log('✓ Configuration loaded successfully\n');

    // Initialize monitoring service
    const monitorService = new MonitorService();

    // Start scheduled monitoring (runs immediately + on schedule)
    monitorService.startScheduledMonitoring();

  } catch (error: any) {
    console.error('❌ Fatal error:', error.message);
    console.error('\nPlease check your .env file and ensure all required variables are set.');
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\nShutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\nShutting down gracefully...');
  process.exit(0);
});

// Start the application
main();
