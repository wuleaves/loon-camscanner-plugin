# Fill OWNER/REPO placeholders in CamScanner.plugin with your real GitHub path.
# Usage:  pwsh -File tools\set-repo.ps1 -Owner yourname -Repo yourrepo
param(
    [Parameter(Mandatory = $true)][string]$Owner,
    [Parameter(Mandatory = $true)][string]$Repo,
    [string]$Branch = "main"
)

$ErrorActionPreference = "Stop"
$root   = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$plugin = Join-Path $root "CamScanner.plugin"
$raw    = "https://raw.githubusercontent.com/$Owner/$Repo/$Branch"

$txt = [System.IO.File]::ReadAllText($plugin)
$txt = [regex]::Replace($txt, '#!homepage=.*', "#!homepage=https://github.com/$Owner/$Repo")
$txt = [regex]::Replace($txt, '#!icon=.*',     "#!icon=$raw/icon.png")
[System.IO.File]::WriteAllText($plugin, $txt, (New-Object System.Text.UTF8Encoding($false)))

# README install link
$readme = Join-Path $root "README.md"
if (Test-Path $readme) {
    $rt = [System.IO.File]::ReadAllText($readme)
    $rt = $rt.Replace("https://raw.githubusercontent.com/OWNER/REPO/main/CamScanner.plugin",
                      "$raw/CamScanner.plugin")
    [System.IO.File]::WriteAllText($readme, $rt, (New-Object System.Text.UTF8Encoding($false)))
}

Write-Host "plugin raw : $raw/CamScanner.plugin"
Write-Host "icon raw   : $raw/icon.png"
Write-Host ""
Write-Host "--- header now ---"
Get-Content $plugin -TotalCount 6
