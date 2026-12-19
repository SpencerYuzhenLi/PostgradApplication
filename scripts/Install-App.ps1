$ErrorActionPreference = "Stop"

. "$PSScriptRoot\AppProcess.ps1"

$mutex = Enter-AppLock

try {
    $projectDir = Split-Path -Parent $PSScriptRoot
    $backendDir = Join-Path $projectDir "backend"

    $appDir = Join-Path $env:LOCALAPPDATA "PostgradApplication"

    $sourceJar = Join-Path $backendDir `
        "target\PostgradApplication-1.0-SNAPSHOT.jar"

    $installedJar = Join-Path $appDir "application.jar"

    if (Get-NetTCPConnection `
            -LocalPort 8080 `
            -State Listen `
            -ErrorAction SilentlyContinue) {
        throw "Stop the running application before installing an update."
    }

    New-Item `
        -ItemType Directory `
        -Force `
        -Path $appDir | Out-Null

    Write-Host "Building Postgraduate Applications..."

    Push-Location $backendDir

    try {
        mvn clean package -Pstandalone

        if ($LASTEXITCODE -ne 0) {
            throw "Application build failed."
        }
    }
    finally {
        Pop-Location
    }

    if (-not (Test-Path $sourceJar)) {
        throw "Executable JAR was not generated."
    }

    Copy-Item `
        -Path $sourceJar `
        -Destination $installedJar `
        -Force

    Write-Host ""
    Write-Host "Application installed successfully." `
        -ForegroundColor Green

    Write-Host $installedJar
}
finally {
    Exit-AppLock $mutex
}