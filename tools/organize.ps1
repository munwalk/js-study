# memo.md 정리 -> 커밋 -> 푸시
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$header = '여기 아래에 아무렇게나 쓰기 (오타, 반말, 순서 다 상관없음)'

# 깔려 있는 Claude Code 중 제일 최신 버전을 고름
$found = @(Get-Command claude -All -ErrorAction SilentlyContinue | Where-Object { $_.Source } | ForEach-Object { $_.Source })
$found += Join-Path $env:USERPROFILE '.local\bin\claude.exe'
$found += Join-Path $env:APPDATA 'npm\claude.ps1'
$claude = $null
$best = [version]'0.0.0'
foreach ($c in ($found | Select-Object -Unique)) {
    if (-not (Test-Path -LiteralPath $c)) { continue }
    if ($c -notmatch '\.(exe|ps1|cmd)$') { continue }
    $out = (& $c --version | Out-String)
    if ($out -match '(\d+\.\d+\.\d+)') {
        $v = [version]$Matches[1]
        Write-Host ('찾음: ' + $v + '  ' + $c) -ForegroundColor DarkGray
        if ($v -gt $best) { $best = $v; $claude = $c }
    }
}
if (-not $claude) { Write-Host 'Claude Code가 안 깔려 있어. 먼저 설치해줘.' -ForegroundColor Red; exit 1 }
if ($best -lt [version]'2.1.0') { Write-Host ('Claude Code가 옛날 버전이야 (' + $best + '). claude update 치고 다시 해줘.') -ForegroundColor Red; exit 1 }

$memo = ''
if (Test-Path -LiteralPath 'memo.md') { $memo = [string](Get-Content -LiteralPath 'memo.md' -Raw -Encoding UTF8) }
if (-not $memo.Replace($header, '').Trim()) { Write-Host 'memo.md가 비어 있어. 쓰고 저장한 다음 다시 눌러줘.' -ForegroundColor Yellow; exit 0 }

# 원본 메모는 항상 백업
New-Item -ItemType Directory -Force -Path 'memo-backup' | Out-Null
Copy-Item -LiteralPath 'memo.md' -Destination ('memo-backup\' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.md')

$before = (git status --porcelain -uall -- notes programmers | Out-String) + (git diff -- notes programmers | Out-String)
Write-Host '정리하는 중... 1~2분 걸릴 수 있어' -ForegroundColor Cyan
& $claude -p 'Read tools/organize.md and follow it exactly.' --permission-mode dontAsk --allowedTools 'Edit(notes/**)' 'Edit(programmers/**)'
if ($LASTEXITCODE -ne 0) { Write-Host '정리 실패. 메모는 그대로 있어.' -ForegroundColor Red; exit 1 }
$after = (git status --porcelain -uall -- notes programmers | Out-String) + (git diff -- notes programmers | Out-String)
if ($before -eq $after) { Write-Host '바뀐 노트가 없어서 멈췄어. 메모는 그대로 있어.' -ForegroundColor Yellow; exit 1 }

[System.IO.File]::WriteAllText((Join-Path (Get-Location).Path 'memo.md'), $header + "`r`n`r`n")

git add .
git commit -m ('노트 정리 ' + (Get-Date -Format 'yyyy-MM-dd'))
if ($LASTEXITCODE -ne 0) { Write-Host '커밋 실패. 위 메시지를 확인해줘.' -ForegroundColor Red; exit 1 }
git push
if ($LASTEXITCODE -ne 0) { Write-Host '노트는 저장됐는데 업로드 실패. git push만 다시 해줘.' -ForegroundColor Red; exit 1 }
Write-Host '끝! 1~2분 뒤 사이트에 반영돼.' -ForegroundColor Green
