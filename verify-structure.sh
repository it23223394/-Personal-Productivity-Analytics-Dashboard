#!/bin/bash

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Project Structure Verification Script"
echo "=========================================="
echo ""

# Function to check file exists
check_file() {
  if [ -f "$1" ]; then
    echo -e "${GREEN}✓${NC} $1"
    return 0
  else
    echo -e "${RED}✗${NC} $1"
    return 1
  fi
}

# Function to check directory exists
check_dir() {
  if [ -d "$1" ]; then
    echo -e "${GREEN}✓${NC} $1/"
    return 0
  else
    echo -e "${RED}✗${NC} $1/"
    return 1
  fi
}

total=0
passed=0

# Root files
echo "📁 Root Configuration Files:"
for file in schema.sql package.json vercel.json .env.example .env .gitignore .gitattributes; do
  check_file "$file" && ((passed++)) || true
  ((total++))
done
echo ""

# Documentation
echo "📚 Documentation Files:"
for file in README.md QUICK_START.md LOCAL_SETUP.md API_REFERENCE.md DEPLOYMENT_CHECKLIST.md PROJECT_SUMMARY.md; do
  check_file "$file" && ((passed++)) || true
  ((total++))
done
echo ""

# Directories
echo "📂 Directory Structure:"
for dir in api lib frontend frontend/src frontend/src/components api/logs api/analytics; do
  check_dir "$dir" && ((passed++)) || true
  ((total++))
done
echo ""

# Backend files
echo "⚙️ Backend API Files:"
for file in api/index.js api/logs.js api/logs/daily.js api/logs/weekly.js api/logs/monthly.js \
            api/analytics/moving-average.js api/analytics/peak-hours.js \
            lib/db.js lib/analytics.js; do
  check_file "$file" && ((passed++)) || true
  ((total++))
done
echo ""

# Frontend files
echo "🎨 Frontend Files:"
for file in frontend/index.html frontend/vite.config.js frontend/package.json \
            frontend/src/main.jsx frontend/src/App.jsx frontend/src/App.css \
            frontend/src/index.css; do
  check_file "$file" && ((passed++)) || true
  ((total++))
done
echo ""

# Frontend components
echo "🧩 React Components:"
for file in frontend/src/components/LogForm.jsx frontend/src/components/LogForm.css \
            frontend/src/components/ProductivityChart.jsx frontend/src/components/ProductivityChart.css \
            frontend/src/components/PeakHoursChart.jsx frontend/src/components/PeakHoursChart.css \
            frontend/src/components/SummaryStats.jsx frontend/src/components/SummaryStats.css; do
  check_file "$file" && ((passed++)) || true
  ((total++))
done
echo ""

# Configuration files
echo "⚙️ Frontend Configuration:"
for file in frontend/.eslintrc.json frontend/.prettierrc; do
  check_file "$file" && ((passed++)) || true
  ((total++))
done
echo ""

# Summary
echo "=========================================="
echo -e "Results: ${GREEN}$passed/$total${NC} files/folders verified"
echo "=========================================="

if [ $passed -eq $total ]; then
  echo -e "${GREEN}✓ All files are in place!${NC}"
  echo ""
  echo "Next steps:"
  echo "  1. Read QUICK_START.md for 5-minute deployment"
  echo "  2. Or read LOCAL_SETUP.md for local development"
  echo "  3. Install dependencies: npm install && cd frontend && npm install"
  exit 0
else
  echo -e "${RED}✗ Some files are missing!${NC}"
  exit 1
fi
