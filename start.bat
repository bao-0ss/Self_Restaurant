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
