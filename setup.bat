@echo off
REM Personal Productivity Analytics Dashboard - Windows Setup Script
REM This script sets up the project for local development on Windows

echo ========================================
echo Personal Productivity Analytics Dashboard
echo Windows Setup Script
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version
echo.

REM Check if Git is installed
where git >nul 2>nul
if errorlevel 1 (
    echo [WARNING] Git is not installed
    echo You may need Git for version control
)

REM Install root dependencies
echo [1/3] Installing root dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install root dependencies
    pause
    exit /b 1
)
echo [OK] Root dependencies installed
echo.

REM Install frontend dependencies
echo [2/3] Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)
echo [OK] Frontend dependencies installed
cd ..
echo.

REM Check for .env.local
echo [3/3] Environment setup...
if not exist ".env.local" (
    echo [INFO] .env.local not found
    echo.
    echo You need to create .env.local with your Neon database URL:
    echo.
    echo   1. Go to https://console.neon.tech
    echo   2. Create a free PostgreSQL database
    echo   3. Copy the connection string
    echo   4. Create .env.local file with:
    echo      DATABASE_URL=postgresql://...
    echo.
    echo Run schema.sql in Neon SQL Editor to initialize tables.
    echo.
) else (
    echo [OK] .env.local found
)
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Configure .env.local with your DATABASE_URL
echo.
echo 2. Run the frontend:
echo    npm run dev:frontend
echo.
echo 3. Open http://localhost:5173 in your browser
echo.
echo For local API development:
echo    node --watch api/logs.js
echo.
echo Read README.md for more information.
echo.
pause
