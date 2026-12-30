# 확인이 끝난 노트를 깃허브에 올림
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
git add .
$changed = git -c core.quotepath=false diff --cached --name-only
if ($changed) {
    Write-Host '올릴 파일:' -ForegroundColor Cyan
    $changed | ForEach-Object { Write-Host ('  ' + $_) }
    git commit -m ('노트 정리 ' + (Get-Date -Format 'yyyy-MM-dd'))
    if ($LASTEXITCODE -ne 0) { Write-Host '커밋 실패. 위 메시지를 확인해줘.' -ForegroundColor Red; exit 1 }
}
git push
if ($LASTEXITCODE -ne 0) { Write-Host '업로드 실패. 위 메시지를 확인해줘.' -ForegroundColor Red; exit 1 }
Write-Host '깃허브에 올렸어!' -ForegroundColor Green
