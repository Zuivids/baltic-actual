@echo off
rem ============================================================
rem  Baltic Actual - start the local dev stack
rem    1. MariaDB (Docker)      2. Spring Boot backend :8080
rem    3. Angular dev server :3000 (the whole site: home, /shop, /shooting-range, /admin)
rem  Admin credentials come from config.local.bat (see the .example file).
rem ============================================================
setlocal EnableExtensions
cd /d "%~dp0"
title Baltic Actual - start

if exist "%~dp0config.local.bat" call "%~dp0config.local.bat"

rem ---- Maven: project-local copy first, then PATH
set "MVN=%~dp0.tools\apache-maven-3.9.9\bin\mvn.cmd"
if exist "%MVN%" goto mvn_ok
where mvn >nul 2>&1
if errorlevel 1 (
  set "FAILMSG=Maven not found. Expected .tools\apache-maven-3.9.9 or mvn on PATH."
  goto fail
)
set "MVN=mvn"
:mvn_ok

where npm >nul 2>&1
if errorlevel 1 (
  set "FAILMSG=Node/npm not found on PATH."
  goto fail
)

docker info >nul 2>&1
if errorlevel 1 (
  set "FAILMSG=Docker is not running. Start Docker Desktop and run this again."
  goto fail
)

rem ---- 1. Database
echo [1/3] Starting MariaDB container...
docker compose -f "backend\docker-compose.yml" up -d
if errorlevel 1 (
  set "FAILMSG=docker compose failed."
  goto fail
)
set /a tries=0
:waitdb
rem real login + query: a bare ping succeeds early during first-run init, before the user exists
docker exec baltic-mariadb mariadb -h 127.0.0.1 -ubaltic -pbaltic_dev baltic_shop -e "SELECT 1" >nul 2>&1
if not errorlevel 1 goto db_ok
set /a tries+=1
if %tries% geq 45 (
  set "FAILMSG=MariaDB did not become ready in time."
  goto fail
)
timeout /t 2 /nobreak >nul
goto waitdb
:db_ok
echo       database ready.

rem ---- 2. Backend
curl -s -o nul http://localhost:8080/api/products
if not errorlevel 1 (
  echo [2/3] Backend already running on :8080, skipping.
  goto frontend
)
if not defined ADMIN_PASSWORD (
  echo.
  echo [NOTE] ADMIN_PASSWORD is not set. If the database is new, no admin account
  echo        will be created. Copy config.local.bat.example to config.local.bat.
  echo.
)
rem dev profile = Flyway also loads db/dev-seed (sample products). Never set in a deploy build.
set "SPRING_PROFILES_ACTIVE=dev"
echo [2/3] Starting backend in its own window (dev profile, sample data via Flyway)...
start "BalticShop-Backend" /d "%~dp0backend" cmd /k "title BalticShop-Backend & "%MVN%" spring-boot:run"
set /a tries=0
:waitbe
curl -s -o nul http://localhost:8080/api/products
if not errorlevel 1 goto be_ok
set /a tries+=1
if %tries% geq 60 (
  set "FAILMSG=Backend did not start in time. Check the BalticShop-Backend window."
  goto fail
)
timeout /t 2 /nobreak >nul
goto waitbe
:be_ok
echo       backend ready.

rem ---- 3. Frontend
:frontend
curl -s -o nul http://localhost:3000/
if errorlevel 1 goto fe_free
rem something answers on 3000: it is ours only if it also proxies the backend API
curl -sf -o nul http://localhost:3000/api/products
if not errorlevel 1 (
  echo [3/3] Frontend already running on :3000, skipping.
  goto done
)
set "FAILMSG=Port 3000 is already used by something else, probably the old static site (serve). Close it and run start.bat again."
goto fail
:fe_free
if not exist "frontend\node_modules" (
  echo       installing frontend packages, first run only...
  pushd frontend
  call npm ci
  popd
)
echo [3/3] Starting Angular dev server in its own window...
start "BalticShop-Frontend" /d "%~dp0frontend" cmd /k "title BalticShop-Frontend & npm start"
set /a tries=0
:waitfe
curl -sf -o nul http://localhost:3000/api/products
if not errorlevel 1 goto done
set /a tries+=1
if %tries% geq 60 (
  set "FAILMSG=Frontend did not start in time. Check the BalticShop-Frontend window."
  goto fail
)
timeout /t 2 /nobreak >nul
goto waitfe

:done
echo.
echo  Site:   http://localhost:3000
echo  Shop:   http://localhost:3000/shop
echo  Admin:  http://localhost:3000/admin   (no link on the site, URL only)
echo.
echo  Run stop.bat to shut everything down. Data is kept.
start "" "http://localhost:3000"
endlocal
exit /b 0

:fail
echo.
echo [ERROR] %FAILMSG%
echo.
pause
endlocal
exit /b 1
