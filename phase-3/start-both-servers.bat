@echo off
echo ==========================================
echo Starting Backend and Frontend Servers
echo ==========================================
echo.

echo Starting Backend Server (Port 8001)...
start "Backend Server" cmd /k "cd backend && python -m uvicorn main:app --reload --port 8001"

timeout /t 5 /nobreak > nul

echo Starting Frontend Server (Port 3000)...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo ==========================================
echo Servers are starting...
echo ==========================================
echo.
echo Backend: http://localhost:8001
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8001/docs
echo.
echo Wait 10-15 seconds for servers to fully start.
echo Then run: check-servers.bat
echo.
pause
