@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"

rem Cong web; doi neu cong 80 dang bi chiem (vd: set HTTP_PORT=8080 trong file .env)
set "PORT=80"
if exist ".env" for /f "tokens=1,* delims==" %%a in ('findstr /b "HTTP_PORT=" ".env"') do set "PORT=%%b"
set "URL=http://localhost"
if not "%PORT%"=="80" set "URL=http://localhost:%PORT%"

where docker >nul 2>&1
if errorlevel 1 (
    echo [LOI] Chua cai Docker Desktop: https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)

goto start

:ensure_docker
docker info >nul 2>&1
if not errorlevel 1 exit /b 0
echo [..] Docker Desktop chua chay, dang mo...
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
for /l %%i in (1,1,60) do (
    timeout /t 3 /nobreak >nul
    docker info >nul 2>&1 && exit /b 0
)
echo [LOI] Docker Desktop khong khoi dong duoc. Hay mo Docker Desktop thu cong roi thu lai.
pause
exit /b 1

:start
call :ensure_docker
if errorlevel 1 exit /b 1

rem Tao file .env voi mat khau ngau nhien neu chua co (khong dua mat khau vao ma nguon).
rem Viet ngoai khoi ( ) de bien duoc lay gia tri sau khi subroutine chay.
if exist ".env" goto env_ready
echo [..] Chua co file .env, dang tao voi mat khau ngau nhien...
call :random_hex 32 MSSQL_SA_PASSWORD
if errorlevel 1 exit /b 1
call :random_hex 48 JWT_KEY
if errorlevel 1 exit /b 1
>".env.tmp" echo MSSQL_SA_PASSWORD=%MSSQL_SA_PASSWORD%
>>".env.tmp" echo JWT_KEY=%JWT_KEY%
move /y ".env.tmp" ".env" >nul
echo [OK] Da tao file .env. Co the sua mat khau trong do neu muon.
:env_ready

echo.
echo [..] Dang build va khoi dong (lan dau co the mat 5-10 phut)...
docker compose up -d --build --wait
if errorlevel 1 (
    echo.
    echo [LOI] Khoi dong that bai. Trang thai cac container:
    docker compose ps -a
    echo Xem chi tiet loi bang lenh: docker compose logs -f
    pause
    exit /b 1
)

echo.
echo [OK] He thong da san sang: %URL%
echo ----------------------------------------------
echo  Trang chu   : %URL%/index
echo  Kiosk ban   : %URL%/kiosk/A01   (A01 - A06)
echo  Dang nhap   : %URL%/login
echo ----------------------------------------------
echo  Tai khoan (mat khau Demo123!):
echo    kitchen  - Bep
echo    cashier  - Thu ngan
echo    manager  - Giam doc
echo  The thanh vien: MEMBER001
start "" "%URL%/index"
exit /b 0

rem :random_hex <so ky tu hex> <ten bien> — dat ten_bien = chuoi hex ngau nhien (khong can Node.js).
:random_hex
set "%2="
for /f "usebackq delims=" %%h in (`powershell -NoProfile -File "scripts\random-hex.ps1" -Length %1 2^>nul`) do set "%2=%%h"
if not defined %2 (
    echo [LOI] Khong tao duoc mat khau ngau nhien. Tao thu cong file .env theo .env.example.
    pause
    exit /b 1
)
exit /b 0
