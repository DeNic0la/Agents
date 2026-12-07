# Installer parity, the Windows half: installs a copy of this repo plus the fixture in
# tests\fixtures\parity\ into a temporary home with install.ps1 (run by the edition that
# runs this script), and writes what it installed as sorted "kind<TAB>source<TAB>target"
# lines (tests\parity_list.py). tests/parity.sh does the same with install.sh; the lists
# must be identical, and CI diffs them. Files are symlinked or copied, whichever the
# machine allows; the list shows both as "link".
#
# -Copies runs install.ps1 in copy mode (AGENTS_NO_SYMLINKS=1) and fails unless it really
# copied files. Only install.ps1 has a copy mode (install.sh always symlinks), so the copy
# list is compared with the same Linux list as the link one: a copy must list as the link
# it stands in for, and parity_list.py reads the copies from ~/.agents/.copies to do that.
#
#   pwsh -File tests\parity.ps1 [-Copies] [-Out FILE]     (default: standard output)
[CmdletBinding()]
param([string]$Out = '', [switch]$Copies)

$ErrorActionPreference = 'Stop'
$Repo = Split-Path $PSScriptRoot
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('agents-parity-' + [System.IO.Path]::GetRandomFileName())
$PsExe = (Get-Process -Id $PID).Path

try {
    $RepoCopy = Join-Path $Tmp 'repo'
    $HomeDir = Join-Path $Tmp 'home'
    New-Item -ItemType Directory -Path $RepoCopy, (Join-Path $HomeDir '.agents\local') | Out-Null
    Get-ChildItem -LiteralPath $Repo -Force | Where-Object Name -ne '.git' | Copy-Item -Destination $RepoCopy -Recurse -Force
    Get-ChildItem -LiteralPath (Join-Path $Repo 'tests\fixtures\parity') -Force | Copy-Item -Destination $RepoCopy -Recurse -Force
    [System.IO.File]::WriteAllText((Join-Path $HomeDir '.agents\local\environment'), "parity`n")

    foreach ($v in 'CLAUDE_CONFIG_DIR', 'CODEX_HOME', 'COPILOT_HOME', 'AGENTS_NO_SYMLINKS') {
        [Environment]::SetEnvironmentVariable($v, $null)
    }
    $env:AGENTS_BIN_DIR = Join-Path $Tmp 'bin'
    if ($Copies) { $env:AGENTS_NO_SYMLINKS = '1' }

    $ErrorActionPreference = 'Continue'   # 5.1 turns stderr into an exception under 'Stop'
    $log = @(& $PsExe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $RepoCopy 'install.ps1') -HomeDir $HomeDir 2>&1 | ForEach-Object { "$_" })
    $code = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($code -ne 0 -or ($log -match '^(backup|warning)')) { $log | Write-Host; throw 'install.ps1 failed or warned' }

    if ($Copies -and -not (Test-Path -LiteralPath (Join-Path $HomeDir '.agents\.copies'))) { throw 'copy mode copied nothing (no ~/.agents/.copies)' }

    $ErrorActionPreference = 'Continue'
    $list = @(& python (Join-Path $Repo 'tests\parity_list.py') $RepoCopy $HomeDir)
    if ($LASTEXITCODE -ne 0) { throw 'parity_list.py failed' }
    $ErrorActionPreference = 'Stop'
    if ($list -cnotcontains "skill-built`tpreset/skills/parity-adapter`t.claude/skills/parity-adapter") { throw 'the list lacks the built fixture skill parity-adapter' }
    $text = ($list -join "`n") + "`n"
    if ($Out) { [System.IO.File]::WriteAllText([System.IO.Path]::GetFullPath($Out), $text) } else { Write-Host -NoNewline $text }
} finally {
    if (Test-Path -LiteralPath $Tmp) { Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
