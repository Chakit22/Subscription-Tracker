#!/bin/bash

# Gmail Subscription Monitor - Setup Validator
# This script helps you validate your setup step by step

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  Gmail Subscription Monitor - Setup Validator             ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check Node.js installation
echo -e "${BLUE}[1/7]${NC} Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} Node.js is installed: $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo ""

# Check npm installation
echo -e "${BLUE}[2/7]${NC} Checking npm installation..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓${NC} npm is installed: v$NPM_VERSION"
else
    echo -e "${RED}✗${NC} npm is not installed"
    exit 1
fi
echo ""

# Check if node_modules exists
echo -e "${BLUE}[3/7]${NC} Checking dependencies..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dependencies are installed"
else
    echo -e "${YELLOW}!${NC} Dependencies not installed. Installing now..."
    npm install --cache /tmp/npm-cache
    echo -e "${GREEN}✓${NC} Dependencies installed successfully"
fi
echo ""

# Check if dist folder exists
echo -e "${BLUE}[4/7]${NC} Checking build..."
if [ -d "dist" ]; then
    echo -e "${GREEN}✓${NC} Project is built"
else
    echo -e "${YELLOW}!${NC} Project not built. Building now..."
    npm run build
    echo -e "${GREEN}✓${NC} Build completed successfully"
fi
echo ""

# Check .env file
echo -e "${BLUE}[5/7]${NC} Checking .env file..."
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} .env file exists"
    
    # Check required variables
    echo "   Checking environment variables..."
    
    MISSING_VARS=()
    
    if ! grep -q "GOOGLE_CLIENT_ID=.*[a-zA-Z0-9]" .env; then
        MISSING_VARS+=("GOOGLE_CLIENT_ID")
    fi
    
    if ! grep -q "GOOGLE_CLIENT_SECRET=.*[a-zA-Z0-9]" .env; then
        MISSING_VARS+=("GOOGLE_CLIENT_SECRET")
    fi
    
    if ! grep -q "GOOGLE_REFRESH_TOKEN=.*[a-zA-Z0-9]" .env; then
        MISSING_VARS+=("GOOGLE_REFRESH_TOKEN")
    fi
    
    if ! grep -q "TELEGRAM_BOT_TOKEN=.*[a-zA-Z0-9]" .env; then
        MISSING_VARS+=("TELEGRAM_BOT_TOKEN")
    fi
    
    if ! grep -q "TELEGRAM_CHAT_ID=.*[0-9]" .env; then
        MISSING_VARS+=("TELEGRAM_CHAT_ID")
    fi
    
    if [ ${#MISSING_VARS[@]} -eq 0 ]; then
        echo -e "   ${GREEN}✓${NC} All required variables are set"
    else
        echo -e "   ${YELLOW}!${NC} Missing or empty variables: ${MISSING_VARS[*]}"
        echo ""
        echo "   Please update your .env file with the missing values."
        echo "   See .env.example for reference."
        exit 1
    fi
else
    echo -e "${RED}✗${NC} .env file not found"
    echo ""
    echo "Please create a .env file:"
    echo "  1. Copy .env.example: cp .env.example .env"
    echo "  2. Fill in your credentials"
    echo "  3. Run 'npm run setup' to get OAuth refresh token"
    exit 1
fi
echo ""

# Offer to run tests
echo -e "${BLUE}[6/7]${NC} Ready to test the setup..."
read -p "Do you want to run the test suite now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    npm test
else
    echo -e "${YELLOW}!${NC} Skipping tests. You can run them later with: npm test"
fi
echo ""

# Final instructions
echo -e "${BLUE}[7/7]${NC} Setup validation complete!"
echo ""
echo "════════════════════════════════════════════════════════════"
echo "Next Steps:"
echo "════════════════════════════════════════════════════════════"
echo ""
echo "1. If you haven't set up OAuth yet:"
echo "   ${GREEN}npm run setup${NC}"
echo ""
echo "2. Run tests to verify everything works:"
echo "   ${GREEN}npm test${NC}"
echo ""
echo "3. Start the monitoring service:"
echo "   ${GREEN}npm start${NC}"
echo ""
echo "4. Or run in development mode:"
echo "   ${GREEN}npm run dev${NC}"
echo ""
echo "════════════════════════════════════════════════════════════"
echo ""
echo "📚 Documentation:"
echo "   - Quick Start: QUICKSTART.md"
echo "   - Full Docs: README.md"
echo "   - Summary: PROJECT_SUMMARY.md"
echo ""
echo "🆘 Need help? Check the troubleshooting section in README.md"
echo ""
