@echo off
echo Starting Export and Temperature features migration...
echo.

echo Generating Prisma client...
npx prisma generate

echo.
echo Running migration script...
node migrate-export.js

echo.
echo Migration complete!
pause
