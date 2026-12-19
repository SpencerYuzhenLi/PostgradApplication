param(
    [ValidateSet("Start", "Stop")]
    [string] $Action = "Start"
)

$ErrorActionPreference = "Stop"

try {
    $scriptPath = Join-Path `
        $PSScriptRoot `
        "$Action-App.ps1"

    & $scriptPath
}
catch {
    Add-Type -AssemblyName System.Windows.Forms

    [System.Windows.Forms.MessageBox]::Show(
        $_.Exception.Message,
        "Postgraduate Applications",
        [System.Windows.Forms.MessageBoxButtons]::OK,
        [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null

    exit 1
}