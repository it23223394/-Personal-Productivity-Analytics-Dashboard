#!/bin/bash

# Personal Productivity Analytics Dashboard - Unix Setup Script
# For macOS and Linux

echo "=========================================="
echo "Personal Productivity Analytics Dashboard"
echo "Unix Setup Script"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed!"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo "[OK] Node.js is installed"
node --version
echo ""

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo "[WARNING] Git is not installed"
    echo "You may need Git for version control"
fi

# Install root dependencies
echo "[1/3] Installing root dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install root dependencies"
    exit 1
fi
echo "[OK] Root dependencies installed"
echo ""

# Install frontend dependencies
echo "[2/3] Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install frontend dependencies"
    cd ..
    exit 1
fi
echo "[OK] Frontend dependencies installed"
cd ..
echo ""

# Check for .env.local
echo "[3/3] Environment setup..."
if [ ! -f ".env.local" ]; then
    echo "[INFO] .env.local not found"
    echo ""
    echo "You need to create .env.local with your Neon database URL:"
    echo ""
    echo "  1. Go to https://console.neon.tech"
    echo "  2. Create a free PostgreSQL database"
    echo "  3. Copy the connection string"
    echo "  4. Create .env.local file with:"
    echo "     DATABASE_URL=postgresql://..."
    echo ""
    echo "Run schema.sql in Neon SQL Editor to initialize tables."
    echo ""
else
    echo "[OK] .env.local found"
fi
echo ""

echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Configure .env.local with your DATABASE_URL"
echo ""
echo "2. Run the frontend:"
echo "   npm run dev:frontend"
echo ""
echo "3. Open http://localhost:5173 in your browser"
echo ""
echo "For local API development:"
echo "   node --watch api/logs.js"
echo ""
echo "Read README.md for more information."
echo ""
