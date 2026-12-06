#requires -Version 5.1
<#
.SYNOPSIS
    Start DocMind locally (production build served by FastAPI).

.DESCRIPTION
    Builds the frontend if needed, then starts the FastAPI server on the
    selected port. The React app and the API are served from the same URL.

.PARAMETER Port
    Port for the DocMind server. Default: 8000.

.PARAMETER Build
    Force a fresh frontend production build before starting.

.PARAMETER Lan
    Listen on all network interfaces (0.0.0.0) so other devices on your
    network can open DocMind. You may need to allow the port in Windows
    Firewall the first time.

.PARAMETER NoBrowser
    Do not open the browser automatically.

.PARAMETER Reload
    Enable uvicorn auto-reload for development.

.EXAMPLE
    .\start-docmind.ps1

.EXAMPLE
    .\start-docmind.ps1 -Port 8080 -Build

.EXAMPLE
    .\start-docmind.ps1 -Lan
#>
[CmdletBinding()]
param(
    [int]$Port = 8000,
    [switch]$Build,
    [switch]$Lan,
    [switch]$NoBrowser,
    [switch]$Reload
)

$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
if (-not $root) { $root = Split-Path -Parent $MyInvocation.MyCommand.Path }

$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$python = Join-Path $backend ".venv\Scripts\python.exe"
$distIndex = Join-Path $frontend "dist\index.html"
$bind = if ($Lan) { "0.0.0.0" } else { "127.0.0.1" }
$url = "http://127.0.0.1:$Port"

function Write-Step($message) {
    Write-Host ""
    Write-Host "==> $message" -ForegroundColor Cyan
}

function Fail($message) {
    Write-Host ""
    Write-Host "ERROR: $message" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $python)) {
    Fail "Python environment not found at $python. Follow the README setup steps first."
}

if (-not (Test-Path (Join-Path $backend ".env"))) {
    Fail "backend\.env is missing. Copy backend\.env.example to backend\.env and set SECRET_KEY."
}

# ---------------------------------------------------------------- frontend
$needsBuild = $Build -or -not (Test-Path $distIndex)
if ($needsBuild) {
    Write-Step "Building the frontend"
    Push-Location $frontend
    try {
        if (-not (Test-Path (Join-Path $frontend "node_modules"))) {
            Write-Host "Installing frontend dependencies..."
            & npm.cmd install --no-audit --no-fund
            if ($LASTEXITCODE -ne 0) { Fail "npm install failed." }
        }
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { Fail "Frontend build failed." }
    } finally {
        Pop-Location
    }
} else {
    Write-Step "Using existing frontend build (use -Build to rebuild)"
}

# ------------------------------------------------------------------- port
$listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -First 1
if ($listener) {
    $proc = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
    $name = if ($proc) { "$($proc.ProcessName) (PID $($proc.Id))" } else { "another process" }
    Write-Host ""
    Write-Host "Port $Port is already in use by $name." -ForegroundColor Yellow
    Write-Host "If DocMind is already running, open $url"
    Write-Host "Otherwise stop that process or choose another port, e.g. .\start-docmind.ps1 -Port 8080"
    exit 1
}

# ------------------------------------------------------------------- start
Write-Step "Starting DocMind on $url"
if ($Lan) {
    $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
        Select-Object -ExpandProperty IPAddress -Unique
    Write-Host "LAN mode: other devices can open:" -ForegroundColor Yellow
    foreach ($ip in $ips) { Write-Host "  http://${ip}:$Port" -ForegroundColor Yellow }
    Write-Host "Allow inbound TCP port $Port in Windows Firewall if prompted."
}

Write-Host "Demo login: demo@docmind.app / demo1234" -ForegroundColor DarkGray
Write-Host "Press Ctrl+C to stop the server." -ForegroundColor DarkGray

if (-not $NoBrowser) {
    Start-Job -ScriptBlock {
        param($target)
        for ($i = 0; $i -lt 60; $i++) {
            try {
                Invoke-WebRequest -UseBasicParsing "$target/api/system/health" -TimeoutSec 2 | Out-Null
                Start-Process $target
                return
            } catch {
                Start-Sleep -Milliseconds 500
            }
        }
    } -ArgumentList $url | Out-Null
}

$uvicornArgs = @("-m", "uvicorn", "app.main:app", "--host", $bind, "--port", "$Port")
if ($Reload) { $uvicornArgs += "--reload" }

Push-Location $backend
try {
    & $python @uvicornArgs
} finally {
    Pop-Location
}
