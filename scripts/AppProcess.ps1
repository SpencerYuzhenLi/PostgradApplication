function Get-AppDirectory {
    return Join-Path `
        $env:LOCALAPPDATA `
        "PostgradApplication"
}

function Get-AppJarPath {
    return Join-Path `
        (Get-AppDirectory) `
        "application.jar"
}

function Get-JavaExecutable {
    $javaHome = $env:JAVA_HOME

    if ([string]::IsNullOrWhiteSpace($javaHome)) {
        $javaHome = [Environment]::GetEnvironmentVariable(
            "JAVA_HOME",
            "User"
        )
    }

    if ([string]::IsNullOrWhiteSpace($javaHome)) {
        $javaHome = [Environment]::GetEnvironmentVariable(
            "JAVA_HOME",
            "Machine"
        )
    }

    if ([string]::IsNullOrWhiteSpace($javaHome)) {
        throw "JAVA_HOME is not configured."
    }

    $javaPath = Join-Path $javaHome "bin\java.exe"

    if (-not (Test-Path $javaPath -PathType Leaf)) {
        throw "Java executable not found: $javaPath"
    }

    return $javaPath
}

function Get-AppPortOwner {
    $connections = @(
        Get-NetTCPConnection `
            -LocalPort 8080 `
            -State Listen `
            -ErrorAction SilentlyContinue
    )

    if ($connections.Count -eq 0) {
        return $null
    }

    $ownerIds = @(
        $connections |
            Select-Object `
                -ExpandProperty OwningProcess `
                -Unique
    )

    if ($ownerIds.Count -ne 1) {
        throw "Multiple processes are listening on port 8080."
    }

    return Get-CimInstance `
        Win32_Process `
        -Filter "ProcessId = $($ownerIds[0])"
}

function Test-AppProcess {
    param(
        $Process
    )

    if ($null -eq $Process) {
        return $false
    }

    if ($Process.Name -ne "java.exe") {
        return $false
    }

    $jarPath = Get-AppJarPath

    $escapedJarPath = [regex]::Escape($jarPath)

    $pattern = '(?i)(?:^|\s)-jar\s+(?:"' +
        $escapedJarPath +
        '"|' +
        $escapedJarPath +
        ')(?:\s|$)'

    return (
        $Process.CommandLine -match $pattern
    )
}

function Get-ShutdownToken {
    $tokenPath = Join-Path `
        (Get-AppDirectory) `
        "shutdown-token.enc"

    if (-not (Test-Path $tokenPath -PathType Leaf)) {
        throw "Shutdown token file not found."
    }

    $secureToken = (
        Get-Content $tokenPath -Raw
    ).Trim() | ConvertTo-SecureString

    try {
        return [System.Net.NetworkCredential]::new(
            "",
            $secureToken
        ).Password
    }
    finally {
        $secureToken.Dispose()
    }
}

function Test-AppReady {
    try {
        $response = Invoke-WebRequest `
            -Uri "http://127.0.0.1:8080/api/programmes" `
            -UseBasicParsing `
            -TimeoutSec 2

        return ($response.StatusCode -eq 200)
    }
    catch {
        return $false
    }
}

function Save-AppProcess {
    param(
        $Process
    )

    if (-not (Test-AppProcess $Process)) {
        throw "Cannot record an unverified application process."
    }

    $pidPath = Join-Path `
        (Get-AppDirectory) `
        "application.pid"

    $Process.ProcessId | Set-Content `
        -Path $pidPath `
        -NoNewline
}

function Enter-AppLock {
    $mutex = [System.Threading.Mutex]::new(
        $false,
        "Local\PostgradApplication.Lifecycle"
    )

    try {
        try {
            $acquired = $mutex.WaitOne(90000)
        }
        catch [System.Threading.AbandonedMutexException] {
            $acquired = $true
        }

        if (-not $acquired) {
            throw "Another application lifecycle operation is in progress."
        }

        return $mutex
    }
    catch {
        $mutex.Dispose()
        throw
    }
}

function Exit-AppLock {
    param(
        [System.Threading.Mutex] $Mutex
    )

    try {
        $Mutex.ReleaseMutex()
    }
    finally {
        $Mutex.Dispose()
    }
}