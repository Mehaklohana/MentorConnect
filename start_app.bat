@echo off
title MentorConnect Platform
echo ===================================================
echo           Starting MentorConnect Platform
echo ===================================================
echo.

cd /d "%~dp0"

REM 1. Check if PostgreSQL is running; if not, start it
tasklist /FI "IMAGENAME eq postgres.exe" 2>NUL | find /I /N "postgres.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] PostgreSQL service is already running.
) else (
    echo [*] Starting PostgreSQL server...
    if exist "C:\Users\Techenzo\pgsql\bin\pg_ctl.exe" (
        "C:\Users\Techenzo\pgsql\bin\pg_ctl.exe" -D "C:\Users\Techenzo\pgsql\data" -l "C:\Users\Techenzo\pgsql\pg.log" start
        timeout /t 2 >nul
    ) else (
        echo [WARNING] PostgreSQL binary not found at C:\Users\Techenzo\pgsql\bin\pg_ctl.exe
    )
)

REM 2. Start the Node.js server
echo [*] Starting MentorConnect API on http://localhost:3000 ...
start "MentorConnect Server" node server.js

REM 3. Open in browser
timeout /t 2 >nul
start http://localhost:3000

echo.
echo ===================================================
echo   Application running at: http://localhost:3000
echo ===================================================
echo.
pause
