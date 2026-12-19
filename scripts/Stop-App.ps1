$ErrorActionPreference = "Stop"

. "$PSScriptRoot\AppProcess.ps1"

$mutex = Enter-AppLock

try {
    $appDir = Get-AppDirectory
    $pidPath = Join-Path $appDir "application.pid"

    $appUrl = "http://127.0.0.1:8080"

    $serverProcess = Get-AppPortOwner

    if ($null -eq $serverProcess) {
        Remove-Item $pidPath -ErrorAction SilentlyContinue

        Write-Host "Application is not running."
        return
    }

    if (-not (Test-AppProcess $serverProcess)) {
        throw "Port 8080 is occupied by another application."
    }

    $serverProcessId = $serverProcess.ProcessId

    $runningProcess = Get-Process `
        -Id $serverProcessId `
        -ErrorAction Stop

    Write-Host "Stopping Postgraduate Applications..."

    $headers = @{
        "X-Shutdown-Token" = Get-ShutdownToken
    }

    try {
        $response = Invoke-WebRequest `
            -Uri "$appUrl/api/lifecycle/shutdown" `
            -Method Post `
            -Headers $headers `
            -UseBasicParsing `
            -TimeoutSec 10

        if ($response.StatusCode -ne 202) {
            throw "Unexpected shutdown response."
        }
    }
    catch {
        $runningProcess.Refresh()

        if (-not $runningProcess.HasExited) {
            throw
        }
    }
    finally {
        $headers.Clear()
    }

    if (-not $runningProcess.WaitForExit(60000)) {
        throw "Graceful shutdown timed out. Check the application logs."
    }

    if ($null -ne (Get-AppPortOwner)) {
        throw "Port 8080 is still occupied."
    }

    Remove-Item $pidPath -ErrorAction SilentlyContinue

    Write-Host "Application stopped successfully." `
        -ForegroundColor Green
}
finally {
    Exit-AppLock $mutex
}