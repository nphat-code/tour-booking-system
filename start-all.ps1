param(
    [switch]$Seed,
    [switch]$NoBrowser
)

$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  VIETWANDER - MICROSERVICES LAUNCHER (7 SERVICES)   " -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan

# 0. Start Docker infra (Redis, Zipkin, RabbitMQ) if Docker is available
$dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
if ($dockerCmd) {
    Write-Host "[INFO] Starting Docker infra (Redis, Zipkin, RabbitMQ)..." -ForegroundColor Cyan
    docker compose up -d
} else {
    Write-Host "[WARN] docker command not found in PATH. Make sure Docker Desktop is running if you want Redis/Zipkin/RabbitMQ." -ForegroundColor Yellow
}

# 1. Check PostgreSQL service
$pgSvc = Get-Service -Name "*postgres*" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($pgSvc) {
    if ($pgSvc.Status -ne "Running") {
        Write-Host "[WARN] PostgreSQL ($($pgSvc.Name)) is $($pgSvc.Status). Starting..." -ForegroundColor Yellow
        try { Start-Service $pgSvc.Name } catch { Write-Host "[ERR] Please start PostgreSQL service manually as Administrator." -ForegroundColor Red }
    } else {
        Write-Host "[OK] PostgreSQL ($($pgSvc.Name)) is Running." -ForegroundColor Green
    }
} else {
    Write-Host "[WARN] No local PostgreSQL Windows service detected. Make sure PostgreSQL is running on port 5432." -ForegroundColor Yellow
}

# 2. Optional: Re-seed rich demo dataset
if ($Seed) {
    $psql = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\psql.exe" -ErrorAction SilentlyContinue | Select-Object -Last 1 -ExpandProperty FullName
    if ($psql) {
        Write-Host "[INFO] Seeding demo dataset from database\seed_rich.sql..." -ForegroundColor Cyan
        $env:PGPASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "postgres" }
        $env:PGCLIENTENCODING = "UTF8"
        & $psql -U postgres -h localhost -p 5432 -v ON_ERROR_STOP=1 -f (Join-Path $root "database\seed_rich.sql")
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[OK] Demo dataset seeded successfully." -ForegroundColor Green
        } else {
            Write-Host "[ERR] Failed to seed database (exit code $LASTEXITCODE)." -ForegroundColor Red
        }
    } else {
        Write-Host "[WARN] psql.exe not found; skipping -Seed." -ForegroundColor Yellow
    }
}

# 3. Helper to launch each service in its own titled PowerShell window
function Start-ServiceWindow($title, $workDir, $cmd) {
    $psCmd = "`$Host.UI.RawUI.WindowTitle = '$title'; Set-Location '$workDir'; $cmd"
    Start-Process powershell.exe -ArgumentList @("-NoExit", "-Command", $psCmd)
    Write-Host "[STARTED] $title" -ForegroundColor Green
}

# Start Eureka Discovery Server first
Start-ServiceWindow "Discovery Server Eureka (:8761)" $root ".\mvnw.cmd -pl discovery-server spring-boot:run"
Write-Host "Waiting for Eureka Discovery Server (:8761)..." -ForegroundColor Cyan
$eurekaDeadline = (Get-Date).AddSeconds(40)
while ((Get-Date) -lt $eurekaDeadline) {
    if ((Test-NetConnection -ComputerName localhost -Port 8761 -WarningAction SilentlyContinue).TcpTestSucceeded) { break }
    Start-Sleep -Seconds 2
}

Start-ServiceWindow "User Service (:8081)"         $root ".\mvnw.cmd -pl user-service spring-boot:run"
Start-ServiceWindow "Tour Service (:8082)"         $root ".\mvnw.cmd -pl tour-service spring-boot:run"
Start-ServiceWindow "Booking Service (:8083)"      $root ".\mvnw.cmd -pl booking-service spring-boot:run"
Start-ServiceWindow "Notification Service (:8084)" $root ".\mvnw.cmd -pl notification-service spring-boot:run"
Start-ServiceWindow "API Gateway (:8080)"          $root ".\mvnw.cmd -pl api-gateway spring-boot:run"
Start-ServiceWindow "Frontend Vite (:5173)"        (Join-Path $root "frontend") "npm run dev"

Write-Host ""
Write-Host "Waiting for API Gateway (:8080) and Frontend (:5173) to become ready..." -ForegroundColor Cyan

$deadline = (Get-Date).AddSeconds(60)
$gwReady = $false
$feReady = $false
while ((Get-Date) -lt $deadline -and (-not $gwReady -or -not $feReady)) {
    if (-not $gwReady) {
        $gwReady = (Test-NetConnection -ComputerName localhost -Port 8080 -WarningAction SilentlyContinue).TcpTestSucceeded
    }
    if (-not $feReady) {
        $feReady = (Test-NetConnection -ComputerName localhost -Port 5173 -WarningAction SilentlyContinue).TcpTestSucceeded
    }
    if (-not $gwReady -or -not $feReady) { Start-Sleep -Seconds 2 }
}

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "  SYSTEM READY!" -ForegroundColor Green
Write-Host "  Frontend     : http://localhost:5173" -ForegroundColor White
Write-Host "  API Gateway  : http://localhost:8080" -ForegroundColor White
Write-Host "  Eureka UI    : http://localhost:8761" -ForegroundColor Cyan
Write-Host "  Zipkin UI    : http://localhost:9411" -ForegroundColor Cyan
Write-Host "  RabbitMQ UI  : http://localhost:15672 (guest/guest)" -ForegroundColor Cyan
Write-Host "  Swagger UIs  : :8081 | :8082 | :8083 | :8084 /swagger-ui.html" -ForegroundColor Gray
Write-Host "  ---------------------------------------------------" -ForegroundColor DarkGray
Write-Host "  Admin Demo  : admin@tourapp.com / admin123" -ForegroundColor Yellow
Write-Host "  Member Demo : minh.nguyen@vietwander.vn / 123456" -ForegroundColor Yellow
Write-Host "  Stop All    : .\stop-all.ps1" -ForegroundColor Gray
Write-Host "=====================================================" -ForegroundColor Green

if (-not $NoBrowser -and $feReady) {
    Start-Process "http://localhost:5173"
}

