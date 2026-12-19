$source = Join-Path $env:LOCALAPPDATA "DungeonHelperData\plugins\Trove\Cormyr\BE5CC43D71480B8A90F40BEA3D71F5A53FEE6ED7AFDB8F6327774D39B2D6C670"
$dest = Join-Path $PSScriptRoot "trove-sync"

if (-not (Test-Path $source)) {
  Write-Host "ERROR: Trove source folder not found at:" -ForegroundColor Red
  Write-Host "  $source"
  exit 1
}

if (-not (Test-Path $dest)) {
  New-Item -ItemType Directory -Path $dest | Out-Null
}

$files = Get-ChildItem -Path $source -Filter "*.json" -File
$count = 0
foreach ($f in $files) {
  Copy-Item -Path $f.FullName -Destination (Join-Path $dest $f.Name) -Force
  $count++
}

Write-Host ""
Write-Host "Copied $count Trove JSON file(s) to:" -ForegroundColor Green
Write-Host "  $dest"
Write-Host ""
Write-Host "Now click 'Sync Trove' in the DDO Tracker web app!" -ForegroundColor Cyan
