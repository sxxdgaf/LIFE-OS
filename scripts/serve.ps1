# LifeOS local development server
# Usage: .\scripts\serve.ps1 [port]
# Example: .\scripts\serve.ps1 8080

param(
    [int]$Port = 7700
)

$SrcDir = Join-Path $PSScriptRoot "..\src" | Resolve-Path

Write-Host ""
Write-Host "  LifeOS Dev Server" -ForegroundColor Cyan
Write-Host "  http://localhost:$Port" -ForegroundColor Green
Write-Host ""
Write-Host "  Serving from: $SrcDir" -ForegroundColor Gray
Write-Host "  Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host ""

Set-Location $SrcDir

# Check for Python
$python = $null
if (Get-Command python3 -ErrorAction SilentlyContinue) {
    $python = "python3"
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
    $python = "python"
}

if ($python) {
    & $python -m http.server $Port
} elseif (Get-Command npx -ErrorAction SilentlyContinue) {
    npx serve . --port $Port
} else {
    Write-Host "Error: No suitable server found." -ForegroundColor Red
    Write-Host "Install Python 3 or Node.js, then re-run this script." -ForegroundColor Yellow
    exit 1
}
