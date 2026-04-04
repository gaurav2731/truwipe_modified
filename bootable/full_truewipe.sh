#!/bin/bash

# TrueWipe Professional - FULL WIPE Bootable Wrapper
# This script executes the actual Node.js engine for real data destruction

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() { echo -e "${BLUE}[STATUS]${NC} $1"; }
print_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }

clear
echo "==============================================="
echo "        🛡️  TrueWipe Pro - FULL WIPE 🛡️"
echo "      Real Data Destruction - Audit Ready"
echo "==============================================="
echo

# 1. Check for Node.js (REQUIRED for Full Engine)
print_status "Verifying Node.js environment..."
if ! command -v node &> /dev/null; then
    print_error "Node.js NOT FOUND."
    echo "Please use a bootable environment that includes Node.js (e.g., Ubuntu Live or Alpine+Node)."
    exit 1
fi
print_success "Node.js $(node -v) detected."

# 2. Locate Engine
ENGINE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
if [ ! -f "$ENGINE_DIR/truewipe.js" ]; then
    print_error "Engine core (truewipe.js) not found in $ENGINE_DIR"
    exit 1
fi
cd "$ENGINE_DIR"

# 3. Check for dependencies
print_status "Verifying engine dependencies..."
if [ ! -d "node_modules" ]; then
    print_warning "Dependencies (node_modules) missing. Attempting to install..."
    npm install --omit=dev
    if [ $? -ne 0 ]; then
        print_error "Failed to install dependencies. Ensure internet access or pre-bundle them."
        exit 1
    fi
fi

# 4. Confirmation
print_warning "CRITICAL: This will perform a REAL, PERMANENT data destruction."
print_warning "OS Partitions will be protected, but all other data WILL BE LOST."
echo
read -p "Type 'PERMANENT WIPE' to confirm: " confirm

if [ "$confirm" != "PERMANENT WIPE" ]; then
    print_status "Operation cancelled."
    exit 0
fi

# 5. Execute Full Engine
print_status "Starting professional sanitization engine..."
node truewipe.js --advanced

if [ $? -eq 0 ]; then
    print_success "Full Professional Wipe Completed Successfully."
    print_status "Logs and Certificates are available in the /reports and /logs folders."
else
    print_error "Wipe process encountered a fatal error."
    exit 1
fi

echo
read -p "Press Enter to reboot..."
reboot
