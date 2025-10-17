@echo off
echo ======================================
echo Prisma Client Generator
echo ======================================
echo.
echo IMPORTANT: Before continuing, please:
echo 1. Close your backend server if it's running
echo 2. Close any other Node.js processes
echo.
echo Press any key to continue or Ctrl+C to cancel...
pause > nul

echo.
echo Generating Prisma client...
npx prisma generate
if %ERRORLEVEL% NEQ 0 (
  echo.
  echo ======================================
  echo ERROR: Failed to generate Prisma client
  echo ======================================
  echo.
  echo Possible solutions:
  echo 1. Make sure your backend server is not running
  echo 2. Close any Node.js processes in Task Manager
  echo 3. Restart your computer if the issue persists
  echo.
) else (
  echo.
  echo ======================================
  echo SUCCESS: Prisma client generated successfully!
  echo ======================================
  echo.
  echo You can now start your backend server.
  echo.
)
pause
