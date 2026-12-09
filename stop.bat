@echo off
rem ============================================================
rem  Baltic Actual - stop the local dev stack started by start.bat
rem  Stops the Angular + backend processes and the MariaDB container.
rem  Your data is KEPT (the database volume is never removed here).
rem ============================================================
setlocal EnableExtensions
cd /d "%~dp0"
title Baltic Actual - stop

echo [1/3] Closing frontend and backend windows...
taskkill /FI "WINDOWTITLE eq BalticShop-Frontend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq BalticShop-Backend*" /T /F >nul 2>&1
rem also match by command line, in case a window title was changed or is unavailable
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter 'Name=''cmd.exe''' | Where-Object { $_.CommandLine -match 'title BalticShop-' } | ForEach-Object { taskkill /PID $_.ProcessId /T /F | Out-Null }"

echo [2/3] Freeing ports 3000 and 8080 if this project still holds them...
rem Only processes that belong to this project are stopped. Anything else on those ports
rem (for example the old static site run with serve) is left alone.
powershell -NoProfile -Command "foreach ($p in 3000,8080) { Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $c = (Get-CimInstance Win32_Process -Filter ('ProcessId=' + $_.OwningProcess)).CommandLine; if ($c -match 'baltic-actual|@angular|spring-boot|shop\.jar') { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } else { Write-Host ('      port ' + $p + ' is used by another program, left running') } } }"

echo [3/3] Stopping MariaDB container...
docker info >nul 2>&1
if errorlevel 1 (
  echo       Docker is not running, nothing to stop.
) else (
  docker compose -f "backend\docker-compose.yml" stop
)

echo.
echo Stopped. Data is kept; run start.bat to bring it back.
endlocal
exit /b 0
