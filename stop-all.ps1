$ports = @(8761, 8080, 8081, 8082, 8083, 8084, 5173)
Write-Host "Stopping VietWander services on ports: $($ports -join ', ')..." -ForegroundColor Yellow

$killed = 0
foreach ($p in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        if ($c.OwningProcess -and $c.OwningProcess -gt 0) {
            try {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction Stop
                Write-Host "[STOPPED] Port $p (PID $($c.OwningProcess))" -ForegroundColor Green
                $killed++
            } catch {
                Write-Host "[WARN] Could not stop PID $($c.OwningProcess) on port $p" -ForegroundColor DarkYellow
            }
        }
    }
}

if ($killed -eq 0) {
    Write-Host "No running services found on ports 8080-8083 or 5173." -ForegroundColor Gray
} else {
    Write-Host "Done! Stopped $killed process(es)." -ForegroundColor Cyan
}

