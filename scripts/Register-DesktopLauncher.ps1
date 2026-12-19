$ErrorActionPreference = "Stop"

$launcherPath = Join-Path `
    $PSScriptRoot `
    "Launch-App.ps1"

$startIcon = Join-Path `
    $PSScriptRoot `
    "icons\start.ico"

$stopIcon = Join-Path `
    $PSScriptRoot `
    "icons\stop.ico"

$powershellPath = Join-Path `
    $env:SystemRoot `
    "System32\WindowsPowerShell\v1.0\powershell.exe"

# Verify required files

foreach ($path in @(
    $launcherPath,
    $startIcon,
    $stopIcon,
    $powershellPath
)) {
    if (-not (Test-Path $path -PathType Leaf)) {
        throw "Required file not found: $path"
    }
}

# Define registry paths

$classesPath = "HKCU:\Software\Classes"

$extension = ".postgradapp"
$progId = "PostgradApplication.Launcher"

$extensionPath = Join-Path $classesPath $extension
$progIdPath = Join-Path $classesPath $progId

function Set-RegistryDefault {
    param(
        [string] $Path,
        [string] $Value
    )

    New-Item -Path $Path -Force | Out-Null

    Set-Item -Path $Path -Value $Value
}

# Register the file extension

Set-RegistryDefault `
    -Path $extensionPath `
    -Value $progId

# Register the application file type

Set-RegistryDefault `
    -Path $progIdPath `
    -Value "Postgraduate Applications Launcher"

New-ItemProperty `
    -Path $progIdPath `
    -Name "NeverShowExt" `
    -PropertyType String `
    -Value "" `
    -Force | Out-Null

# Default desktop icon

Set-RegistryDefault `
    -Path "$progIdPath\DefaultIcon" `
    -Value "`"$startIcon`",0"

# Default double-click action

Set-RegistryDefault `
    -Path "$progIdPath\shell" `
    -Value "open"

# Start action

$openPath = "$progIdPath\shell\open"

Set-RegistryDefault `
    -Path $openPath `
    -Value "Open"

New-ItemProperty `
    -Path $openPath `
    -Name "Icon" `
    -PropertyType String `
    -Value "`"$startIcon`",0" `
    -Force | Out-Null

$startCommand = `
    "`"$powershellPath`" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$launcherPath`" -Action Start"

Set-RegistryDefault `
    -Path "$openPath\command" `
    -Value $startCommand

# Stop action

$stopPath = "$progIdPath\shell\stop"

Set-RegistryDefault `
    -Path $stopPath `
    -Value "Stop application"

New-ItemProperty `
    -Path $stopPath `
    -Name "Icon" `
    -PropertyType String `
    -Value "`"$stopIcon`",0" `
    -Force | Out-Null

$stopCommand = `
    "`"$powershellPath`" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$launcherPath`" -Action Stop"

Set-RegistryDefault `
    -Path "$stopPath\command" `
    -Value $stopCommand

# Create the desktop launcher

$desktopDir = [Environment]::GetFolderPath("Desktop")

$desktopLauncher = Join-Path `
    $desktopDir `
    "Postgraduate Applications.postgradapp"

if (-not (Test-Path $desktopLauncher)) {
    New-Item `
        -ItemType File `
        -Path $desktopLauncher | Out-Null
}

# Notify Windows of the association change

if (-not ("PostgradApplication.Shell" -as [type])) {
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

namespace PostgradApplication {
    public static class Shell {
        [DllImport("shell32.dll")]
        public static extern void SHChangeNotify(
            uint eventId,
            uint flags,
            IntPtr item1,
            IntPtr item2
        );
    }
}
"@
}

[PostgradApplication.Shell]::SHChangeNotify(
    0x08000000,
    0,
    [IntPtr]::Zero,
    [IntPtr]::Zero
)

Write-Host ""
Write-Host "Desktop launcher registered successfully." `
    -ForegroundColor Green

Write-Host $desktopLauncher