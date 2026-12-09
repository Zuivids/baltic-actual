@echo off
rem ============================================================
rem  Baltic Actual - build a production release into .\deploy
rem    - builds the Angular app (production mode)
rem    - embeds it in the Spring Boot jar (one jar serves site + API)
rem    - validates Flyway migrations first; they are packaged in the jar and applied on start
rem      (or on demand with: run.bat migrate). Dev sample data is never activated.
rem    - writes deploy\shop.jar, deploy\run.bat and deploy\prod.env.example
rem  Copy the deploy folder to your server (needs Java 21 + MariaDB).
rem  This script does not upload anything and does not touch your dev database.
rem ============================================================
setlocal EnableExtensions
cd /d "%~dp0"
title Baltic Actual - deploy build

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

echo [1/5] Checking Flyway migrations...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\check-migrations.ps1"
if errorlevel 1 (
  set "FAILMSG=Flyway migration check failed. Fix the files in backend\src\main\resources\db\migration."
  goto fail
)

echo [2/5] Building Angular app (production)...
pushd frontend
call npm ci
if errorlevel 1 ( popd & set "FAILMSG=npm ci failed." & goto fail )
call npm run build -- --configuration production
if errorlevel 1 ( popd & set "FAILMSG=Angular build failed." & goto fail )
popd

echo [3/5] Embedding Angular build into the backend...
if exist "backend\src\main\resources\static" rmdir /s /q "backend\src\main\resources\static"
mkdir "backend\src\main\resources\static"
xcopy /e /i /y /q "frontend\dist\frontend\browser" "backend\src\main\resources\static" >nul
if errorlevel 1 (
  set "FAILMSG=Could not copy the Angular build."
  goto fail
)

echo [4/5] Packaging backend jar...
pushd backend
call "%MVN%" -B -q -DskipTests clean package
set "BUILD_RC=%errorlevel%"
popd
rem the embedded copy is only needed inside the jar; remove it from the source tree
rmdir /s /q "backend\src\main\resources\static" 2>nul
if not "%BUILD_RC%"=="0" (
  set "FAILMSG=Maven build failed."
  goto fail
)

echo [5/5] Assembling deploy folder...
if exist "deploy" rmdir /s /q "deploy"
mkdir "deploy"
set "JAR_FOUND="
for %%f in ("backend\target\shop-*.jar") do (
  copy /y "%%f" "deploy\shop.jar" >nul
  set "JAR_FOUND=1"
)
if not defined JAR_FOUND (
  set "FAILMSG=Jar not found in backend\target."
  goto fail
)

(
  echo # Copy to prod.env, fill in real values, keep it private. Never commit it.
  echo DB_URL=jdbc:mariadb://localhost:3306/baltic_shop
  echo DB_USER=baltic
  echo DB_PASSWORD=CHANGE_ME
  echo # Created only on first start with an empty database. Password needs 12+ characters.
  echo ADMIN_USERNAME=admin
  echo ADMIN_PASSWORD=CHANGE_ME_LONG_PASSWORD
  echo # Where uploaded product images are stored. Back this folder up.
  echo UPLOAD_DIR=./uploads
  echo # Set to true when served over HTTPS, which it should be.
  echo COOKIE_SECURE=true
  echo # Not needed when the site and API are served by this one jar.
  echo CORS_ORIGINS=
) > "deploy\prod.env.example"

(
  echo @echo off
  echo rem Runs the shop. Needs Java 21 and a prod.env next to this file.
  echo rem   run.bat          start the site and API; Flyway migrations apply automatically first
  echo rem   run.bat migrate  apply pending Flyway migrations only, then exit ^(no web server^)
  echo setlocal EnableExtensions
  echo cd /d "%%~dp0"
  echo if not exist prod.env ^(
  echo   echo prod.env missing. Copy prod.env.example to prod.env and fill it in.
  echo   exit /b 1
  echo ^)
  echo for /f "usebackq eol=# tokens=1,* delims==" %%%%a in ^("prod.env"^) do set "%%%%a=%%%%b"
  echo if /i "%%~1"=="migrate" goto migrate
  echo java -jar shop.jar
  echo exit /b %%errorlevel%%
  echo :migrate
  echo java -jar shop.jar --spring.main.web-application-type=none
  echo exit /b %%errorlevel%%
) > "deploy\run.bat"

echo.
echo Done. Release is in: %~dp0deploy
echo   shop.jar          single jar, serves the site and the API on port 8080
echo   run.bat           loads prod.env and starts the jar
echo   prod.env.example  required settings
echo.
echo Put HTTPS in front (reverse proxy) before exposing it publicly.
endlocal
exit /b 0

:fail
echo.
echo [ERROR] %FAILMSG%
echo.
pause
endlocal
exit /b 1
