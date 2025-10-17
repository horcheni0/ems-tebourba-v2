@echo off
title EMS Quality Control System - Simple Startup
color 0A

echo.
echo ========================================
echo   EMS Quality Control System
echo   Simple Startup
echo ========================================
echo.

echo NOTE: Using MongoDB Atlas cloud database
echo.

:: Check if backend folder exists
if not exist "%~dp0backend" (
    echo ERROR: Backend folder not found!
    echo Please make sure you're running this script from the project root folder
    pause
    exit /b 1
)

:: Start backend server
echo [1/2] Starting backend server...
cd /d "%~dp0backend"
echo Starting backend on port 5000...
start "Backend Server" cmd /k "npm run dev"

:: Wait for backend to start
echo Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

:: Start frontend
echo [2/2] Starting frontend...
cd /d "%~dp0"
echo Starting frontend on port 5173...
start "Frontend Server" cmd /k "npm run dev"

:: Wait for frontend to start
echo Waiting 5 seconds for frontend to initialize...
timeout /t 5 /nobreak >nul

:: Open browser
echo Opening application in browser...
echo Opening http://localhost:5173 in your default browser...
start http://localhost:5173

echo.
echo ========================================
echo   EMS Quality Control System
echo   Started Successfully!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo If you see any errors in the server windows, please check:
echo 1. All dependencies are installed (npm install)
echo 2. MongoDB Atlas connection is working
echo 3. Backend .env file is properly configured
echo.
echo Press any key to close this window...
pause >nul
