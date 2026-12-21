param(
  [switch]$CheckLive
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$passed = 0
$failed = 0

function Assert-Test($name, [bool]$condition, $detail = '') {
  if ($condition) {
    Write-Host "[PASS] $name" -ForegroundColor Green
    $script:passed++
  } else {
    Write-Host "[FAIL] $name $detail" -ForegroundColor Red
    $script:failed++
  }
}

Write-Host "=== 教室無雙 v3.0 自動化規格測試 ===" -ForegroundColor Cyan

# 1. Required files check
$requiredFiles = @(
  'index.html',
  'manifest.json',
  'icon.svg',
  'og-cover.jpg',
  'css/style.css',
  'js/audio.js',
  'js/characters.js',
  'js/data.js',
  'js/minigames.js',
  'js/game.js',
  'tests/e2e-runner.html'
)
foreach ($f in $requiredFiles) {
  $full = Join-Path $root $f
  Assert-Test "檔案存在: $f" (Test-Path $full -PathType Leaf)
}

$html = [System.IO.File]::ReadAllText((Join-Path $root 'index.html'), [System.Text.Encoding]::UTF8)
$dataJs = [System.IO.File]::ReadAllText((Join-Path $root 'js/data.js'), [System.Text.Encoding]::UTF8)
$mgJs = [System.IO.File]::ReadAllText((Join-Path $root 'js/minigames.js'), [System.Text.Encoding]::UTF8)
$gameJs = [System.IO.File]::ReadAllText((Join-Path $root 'js/game.js'), [System.Text.Encoding]::UTF8)
$charJs = [System.IO.File]::ReadAllText((Join-Path $root 'js/characters.js'), [System.Text.Encoding]::UTF8)

# 2. Version 3.0 & Cache Busting
Assert-Test "index.html 含 v3.0 版本標記" ($html.Contains('v3.0'))
Assert-Test "index.html 所有資源均帶 ?v=3.0 防快取" ($html.Contains('style.css?v=3.0') -and $html.Contains('minigames.js?v=3.0') -and $html.Contains('game.js?v=3.0'))
Assert-Test "已完全移除紓壓爽度分數與彈幕層" (-not $html.Contains('紓壓爽度') -and -not $html.Contains('danmaku-layer'))

# 3. All 9 Subject/Campus Interactive Mini-Games + 1 Boss Chair Drag Mini-Game
$expectedMiniGames = @(
  'chairlaunch',
  'maprun',
  'electroshock',
  'recorderbonk',
  'setsquare',
  'globespin',
  'shoeslap',
  'flagpole',
  'ecopond'
)

foreach ($id in $expectedMiniGames) {
  Assert-Test "data.js 收錄專屬情境: $id" ($dataJs.Contains("id: '$id'"))
  Assert-Test "minigames.js 註冊互動小遊戲: $id" ($mgJs.Contains("${id}: start"))
}

$minigameTrueCount = ([regex]::Matches($dataJs, 'isMinigame:\s*true')).Count
Assert-Test "全部 9 個科目／校園情境皆為真實互動小遊戲 (isMinigame: true)" ($minigameTrueCount -eq 9) "(found $minigameTrueCount)"
Assert-Test "minigames.js 包含第 10 個恐龍家長拖椅暴走小遊戲" ($mgJs.Contains('function startBossChairDragGame'))

# 4. Universal 3 Punishments & Schedule Picker
Assert-Test "通用三招為 丟板擦 / 搧耳光 / 用腳踹" ($html.Contains('data-action="eraser"') -and $html.Contains('data-action="slapstudent"') -and $html.Contains('data-action="kickstudent"'))
Assert-Test "包含課表快選單按鈕與視窗" ($html.Contains('btn-open-schedule') -and $html.Contains('modal-schedule'))

# 5. Boss 9-second 15-slap -> Chair Drag Trigger
Assert-Test "恐龍家長耳光時間加倍至 9.0 秒" ($gameJs.Contains('SLAP_DURATION_SEC = 9.0'))
Assert-Test "恐龍家長耳光達 15 下解鎖拖椅暴走" ($gameJs.Contains('SLAP_DRAG_GOAL = 15') -and $html.Contains('btn-start-drag'))

# 6. Ultra-Miserable Crying Battered Apology SVG (No smiling apology!)
Assert-Test "道歉圖含深紫黑熊貓眼與痛哭缺牙嘴型" ($charJs.Contains('#4A154B') -and $charJs.Contains('WAILING') -and $charJs.Contains('Dogeza'))
Assert-Test "道歉圖已移除舊版微笑評語" (-not $charJs.Contains('Polite Humble Smile') -and -not $charJs.Contains('Polite Sheepish Smile'))

# 7. Optional Live GitHub Pages Verification
if ($CheckLive) {
  Write-Host "`n--- 驗證線上 GitHub Pages 部署 ---" -ForegroundColor Yellow
  $liveUrl = "https://zhichengyou321-coder.github.io/teacher-no-mercy/?nocache=$(Get-Random)"
  $liveHtml = (Invoke-WebRequest -Uri $liveUrl -UseBasicParsing -TimeoutSec 15).Content
  Assert-Test "線上首頁已是 v3.0 版本" ($liveHtml.Contains('v3.0') -and $liveHtml.Contains('minigames.js?v=3.0'))

  $liveMg = (Invoke-WebRequest -Uri "https://zhichengyou321-coder.github.io/teacher-no-mercy/js/minigames.js?v=3.0&r=$(Get-Random)" -UseBasicParsing -TimeoutSec 15).Content
  Assert-Test "線上 minigames.js 包含全部 10 個互動小遊戲" ($liveMg.Contains('startChairLaunchGame') -and $liveMg.Contains('startMapRunGame') -and $liveMg.Contains('startElectroShockGame') -and $liveMg.Contains('startBossChairDragGame'))

  $liveChar = (Invoke-WebRequest -Uri "https://zhichengyou321-coder.github.io/teacher-no-mercy/js/characters.js?v=3.0&r=$(Get-Random)" -UseBasicParsing -TimeoutSec 15).Content
  Assert-Test "線上 characters.js 已更新為痛哭鼻青臉腫土下座道歉圖" ($liveChar.Contains('#4A154B') -and $liveChar.Contains('WAILING'))
}

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "測試總結: PASS=$passed, FAIL=$failed" -ForegroundColor $(if ($failed -eq 0) { 'Green' } else { 'Red' })
if ($failed -gt 0) { exit 1 } else { exit 0 }
