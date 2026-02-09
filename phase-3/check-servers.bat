@echo off
echo Checking if servers are running...
echo.

echo Checking Backend (port 8001)...
curl -s http://localhost:8001/docs > nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend is running on http://localhost:8001
) else (
    echo [FAIL] Backend is NOT running
    echo Please run: start-backend.bat
)

echo.
echo Checking Frontend (port 3000)...
curl -s http://localhost:3000 > nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Frontend is running on http://localhost:3000
) else (
    echo [FAIL] Frontend is NOT running
    echo Please run: start-frontend.bat
)

echo.
pause
