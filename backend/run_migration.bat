@echo off
echo Running Prisma migrations...

echo Generating Prisma client...
npx prisma generate

echo Running migration script...
node migrate.js

echo Done!
pause