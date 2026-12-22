# Build an upload-ready GitHub repo zip.
# Layout inside the zip (repo root):
#   CamScanner.plugin          <- Loon reads this raw URL
#   icon.png
#   README.md
#   install.txt
#   scripts/*.js
#   _test.js
#   tools/*.py .ps1            <- dev helpers, safe to ship
param(
    [string]$OutName = "loon-camscanner-plugin.zip"
)

$ErrorActionPreference = "Stop"
$root    = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$stage   = Join-Path $root "_dist\repo"
$zipPath = Join-Path $root "_dist\$OutName"

if (Test-Path (Join-Path $root "_dist")) { Remove-Item (Join-Path $root "_dist") -Recurse -Force }
New-Item -ItemType Directory -Path $stage -Force | Out-Null

$keep = @("CamScanner.plugin", "icon.png", "README.md", "install.txt", "_test.js")
foreach ($f in $keep) {
    $src = Join-Path $root $f
    if (Test-Path $src) { Copy-Item $src (Join-Path $stage $f) -Force }
}
foreach ($d in @("scripts", "tools")) {
    $src = Join-Path $root $d
    if (Test-Path $src) { Copy-Item $src (Join-Path $stage $d) -Recurse -Force }
}

# .gitignore
@"
_dist/
*.bak
.DS_Store
"@ | Set-Content -Path (Join-Path $stage ".gitignore") -Encoding UTF8

Compress-Archive -Path (Join-Path $stage "*") -DestinationPath $zipPath -CompressionLevel Optimal

Write-Host "== staged files =="
Get-ChildItem $stage -Recurse -File | ForEach-Object {
    "{0,8}  {1}" -f $_.Length, $_.FullName.Substring($stage.Length + 1)
}
Write-Host ""
Write-Host "== zip =="
"{0}  {1} bytes" -f $zipPath, (Get-Item $zipPath).Length
