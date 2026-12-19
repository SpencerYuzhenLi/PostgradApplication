$ErrorActionPreference = "Stop"

. "$PSScriptRoot\AppProcess.ps1"

$appDir = Get-AppDirectory
$jarPath = Get-AppJarPath

$configPath = Join-Path $appDir "database.json"
$passwordPath = Join-Path $appDir "database-password.enc"
$pidPath = Join-Path $appDir "application.pid"

$logDir = Join-Path $appDir "logs"

$appUrl = "http://127.0.0.1:8080"

$mutex = Enter-AppLock

try {
    # Check for an existing application instance

    $serverProcess = Get-AppPortOwner

    if ($null -ne $serverProcess) {
        if (-not (Test-AppProcess $serverProcess)) {
            throw "Port 8080 is occupied by another application."
        }

        if (-not (Test-AppReady)) {
            throw "The application is running but is not responding."
        }

        Save-AppProcess $serverProcess

        Start-Process $appUrl

        Write-Host "Application is already running." `
            -ForegroundColor Green

        return
    }

    # Remove stale process information

    Remove-Item $pidPath `
        -ErrorAction SilentlyContinue

    # Verify required files

    foreach ($path in @(
        $jarPath,
        $configPath,
        $passwordPath
    )) {
        if (-not (Test-Path $path -PathType Leaf)) {
            throw "Required file not found: $path"
        }
    }

    $javaPath = Get-JavaExecutable

    # Prepare logging

    New-Item `
        -ItemType Directory `
        -Force `
        -Path $logDir | Out-Null

    $timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss_fff"

    $stdoutLog = Join-Path $logDir "$timestamp-output.log"
    $stderrLog = Join-Path $logDir "$timestamp-error.log"

    # Load database configuration

    $config = Get-Content $configPath -Raw |
        ConvertFrom-Json

    $securePassword = $null

    Write-Host "Starting Postgraduate Applications..."

    try {
        $env:PGHOST = $config.PGHOST
        $env:PGPORT = $config.PGPORT
        $env:PGDATABASE = $config.PGDATABASE
        $env:PGUSER = $config.PGUSER

        $securePassword = (
            Get-Content $passwordPath -Raw
        ).Trim() | ConvertTo-SecureString

        $env:PGPASSWORD = [System.Net.NetworkCredential]::new(
            "",
            $securePassword
        ).Password

        $env:APP_LIFECYCLE_ENABLED = "true"
        $env:APP_LIFECYCLE_SHUTDOWN_TOKEN = Get-ShutdownToken

        $process = Start-Process `
            -FilePath $javaPath `
            -ArgumentList "-jar `"$jarPath`"" `
            -WorkingDirectory $appDir `
            -WindowStyle Hidden `
            -RedirectStandardOutput $stdoutLog `
            -RedirectStandardError $stderrLog `
            -PassThru
    }
    finally {
        Remove-Item Env:PGPASSWORD `
            -ErrorAction SilentlyContinue

        Remove-Item Env:APP_LIFECYCLE_ENABLED `
            -ErrorAction SilentlyContinue

        Remove-Item Env:APP_LIFECYCLE_SHUTDOWN_TOKEN `
            -ErrorAction SilentlyContinue

        if ($null -ne $securePassword) {
            $securePassword.Dispose()
        }
    }

    # Wait for successful startup

    $ready = $false
    $deadline = (Get-Date).AddSeconds(60)

    try {
        while ((Get-Date) -lt $deadline) {
            $process.Refresh()

            if ($process.HasExited) {
                throw "Application exited during startup."
            }

            if (Test-AppReady) {
                $serverProcess = Get-AppPortOwner

                if (
                    (Test-AppProcess $serverProcess) -and
                    $serverProcess.ProcessId -eq $process.Id
                ) {
                    $ready = $true
                    break
                }

                throw "Unexpected application process identity."
            }

            Start-Sleep -Milliseconds 500
        }

        if (-not $ready) {
            throw "Application startup timed out."
        }

        Save-AppProcess $serverProcess
    }
    catch {
        # Clean up only the process started by this invocation

        $process.Refresh()

        if (-not $process.HasExited) {
            $process.Kill()
            $process.WaitForExit()
        }

        Remove-Item $pidPath `
            -ErrorAction SilentlyContinue

        throw "$($_.Exception.Message) Check logs in $logDir"
    }

    # Open the application

    Start-Process $appUrl

    Write-Host "Application PID: $($serverProcess.ProcessId)"

    Write-Host "Application started successfully." `
        -ForegroundColor Green
}
finally {
    Exit-AppLock $mutex
}