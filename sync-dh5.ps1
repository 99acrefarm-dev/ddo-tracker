# Mirrors all Dungeon Helper v5 plugin exports into local ddotracker sync folders
# so Chrome/Edge's File System Access API can read them (it blocks %LocalAppData%).

$dhPlugins = Join-Path $env:LOCALAPPDATA "DungeonHelperData\plugins"

function Sync-Folder {
  param(
    [string]$Label,
    [string]$Source,
    [string]$DestName,
    [string[]]$Patterns
  )

  $dest = Join-Path $PSScriptRoot $DestName
  if (-not (Test-Path $Source)) {
    Write-Host "[$Label] Skipped (source not found: $Source)" -ForegroundColor DarkGray
    return
  }

  if (-not (Test-Path $dest)) {
    New-Item -ItemType Directory -Path $dest | Out-Null
  }

  $count = 0
  foreach ($pattern in $Patterns) {
    $files = Get-ChildItem -Path $Source -Filter $pattern -File -Recurse -ErrorAction SilentlyContinue
    foreach ($f in $files) {
      Copy-Item -Path $f.FullName -Destination (Join-Path $dest $f.Name) -Force
      $count++
    }
  }

  Write-Host "[$Label] Copied $count file(s) -> $dest" -ForegroundColor Green
}

Write-Host ""
Write-Host "== Syncing Dungeon Helper v5 plugin exports ==" -ForegroundColor Cyan

Sync-Folder -Label "Trove" `
  -Source (Join-Path $dhPlugins "Trove\Cormyr\BE5CC43D71480B8A90F40BEA3D71F5A53FEE6ED7AFDB8F6327774D39B2D6C670") `
  -DestName "trove-sync" `
  -Patterns @("*.json")

Sync-Folder -Label "MonsterManual" `
  -Source (Join-Path $dhPlugins "DdoMonsterHunter\snapshots") `
  -DestName "manual-sync" `
  -Patterns @("*.json")

Sync-Folder -Label "Fred" `
  -Source (Join-Path $dhPlugins "Fred\builds") `
  -DestName "fred-sync" `
  -Patterns @("*.fredbuild")

Sync-Folder -Label "QuestBonus" `
  -Source (Join-Path $dhPlugins "QuestBonus\snapshots") `
  -DestName "questbonus-sync" `
  -Patterns @("*.jsonl", "*.json")

Write-Host ""
Write-Host "Done! Now click the Sync button in each DDO Tracker tab and select the matching folder under:" -ForegroundColor Cyan
Write-Host "  $PSScriptRoot"
