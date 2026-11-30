# Self-elevate to administrator if not already
if (!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Start-Process powershell.exe -ArgumentList ("-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"") -Verb RunAs
    exit
}

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "      MENGAKTIFKAN VIRTUAL MACHINE PLATFORM & WSL       " -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Sedang mengaktifkan fitur Windows... Mohon tunggu..." -ForegroundColor Yellow

Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -All -NoRestart
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart
wsl --set-default-version 2

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "[BERHASIL] Fitur Virtualisasi sudah aktif!" -ForegroundColor Green
Write-Host "Silakan RESTART (Nyalakan Ulang) laptop Anda sekarang." -ForegroundColor White
Write-Host "Setelah menyala kembali, buka Docker Desktop lalu klik run-docker.bat." -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Green
Read-Host "Tekan Enter untuk keluar..."
