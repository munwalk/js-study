# 내 컴퓨터에서만 보이는 미리 보기 (http://localhost:5180)
$root = Split-Path -Parent $PSScriptRoot
$url = 'http://localhost:5180/js-study/'
function Test-Preview {
    try { Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false }
}
if (Test-Preview) { return }
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { Write-Host 'Node.js(npm)를 못 찾아서 미리 보기는 건너뛸게.' -ForegroundColor Yellow; return }
if (-not (Test-Path -LiteralPath (Join-Path $root 'node_modules\vitepress'))) {
    Write-Host '처음이라 미리 보기 도구를 설치하는 중...' -ForegroundColor Cyan
    Push-Location -LiteralPath $root
    npm.cmd ci
    Pop-Location
}
Start-Process -FilePath 'cmd.exe' -ArgumentList '/k', 'title JS Note Preview && npm run dev' -WorkingDirectory $root -WindowStyle Minimized
foreach ($i in 1..30) {
    Start-Sleep -Seconds 1
    if (Test-Preview) { Start-Process $url; return }
}
Write-Host '미리 보기가 안 켜졌어. 작업 표시줄의 JS Note Preview 창을 확인해줘.' -ForegroundColor Yellow
