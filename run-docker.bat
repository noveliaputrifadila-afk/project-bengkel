@echo off
title Menjalankan BengkelKu (Microservices)
echo ========================================================
echo               BENGKELKU - STARTUP SCRIPT
echo ========================================================
echo Memeriksa instalasi Docker...
docker --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker belum terdeteksi di PATH sistem.
    echo Pastikan instalasi Docker Desktop sudah selesai.
    pause
    exit /b 1
)

echo Memeriksa status Docker Engine...
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ========================================================
    echo [PERHATIAN] Aplikasi Docker Desktop belum berjalan!
    echo.
    echo Silakan buka aplikasi "Docker Desktop" dari Start Menu
    echo atau Desktop Anda, dan tunggu sampai icon Docker di pojok
    echo kanan bawah bertuliskan "Docker Desktop is running".
    echo ========================================================
    echo.
    echo Mencoba membuka Docker Desktop untuk Anda...
    start "" "%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe" >nul 2>&1
    echo.
    echo Menunggu Docker Engine aktif (sedang proses startup)...
    :WAIT_DOCKER
    timeout /t 5 /nobreak >nul
    docker info >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        echo Masih menunggu Docker Engine menyala... (Pastikan klik 'Accept' jika muncul perjanjian di layar Docker)
        goto WAIT_DOCKER
    )
    echo Docker Engine sudah AKTIF dan SIAP!
    echo ========================================================
)

echo.
echo Menjalankan 7 container microservices via Docker Compose...
echo - MySQL Database (customer_vehicle_db, service_management_db, notification_db)
echo - RabbitMQ Message Broker
echo - Customer dan Vehicle Service (Port 3001)
echo - Service Management Service (Port 3002)
echo - Notification Service (Port 3003)
echo - API Gateway (Port 3000)
echo - Frontend Web (Port 8080)
echo ========================================================
echo.
docker compose up --build
pause
