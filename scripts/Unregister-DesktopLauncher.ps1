$ErrorActionPreference = "Stop"

$classesPath = "HKCU:\Software\Classes"

$registryPaths = @(
    "$classesPath\.postgradapp",
    "$classesPath\PostgradApplication.Launcher"
)

foreach ($path in $registryPaths) {
    if (Test-Path $path) {
        Remove-Item -Path $path -Recurse -Force
    }
}

$desktopDir = [Environment]::GetFolderPath("Desktop")

$desktopLauncher = Join-Path `
    $desktopDir `
    "Postgraduate Applications.postgradapp"

if (Test-Path $desktopLauncher) {
    Remove-Item -LiteralPath $desktopLauncher -Force
}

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

Write-Host "Desktop launcher unregistered successfully." `
    -ForegroundColor Green