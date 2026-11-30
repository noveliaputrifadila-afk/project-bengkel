@echo off
title Aktifkan Virtual Machine Platform untuk Docker Desktop
echo ========================================================
echo       AKTIFKAN FITUR VIRTUAL MACHINE PLATFORM (WSL)
echo ========================================================
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo.
    echo [PENTING] Script ini membutuhkan izin Administrator!
    echo.
    echo Silakan TUTUP jendela ini, lalu:
    echo 1. KLIK KANAN file "aktifkan-wsl-docker.bat"
    echo 2. Pilih "Run as administrator" (Jalankan sebagai administrator)
    echo.
    echo ========================================================
    pause
    exit /b 1
)

echo Sedang mengaktifkan Virtual Machine Platform dan WSL...
echo Mohon tunggu sebentar...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -All -NoRestart; Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart; wsl --set-default-version 2"

echo.
echo ========================================================
echo [SELESAI!] Fitur Virtualisasi sudah berhasil diaktifkan.
echo.
echo Silakan RESTART (Nyalakan Ulang) laptop Anda sekarang
echo agar sistem Windows menerapkan perubahannya.
echo.
echo Setelah laptop menyala kembali:
echo 1. Buka aplikasi "Docker Desktop" (akan langsung berjalan normal)
echo 2. Double-click file "run-docker.bat"
echo ========================================================
pause
