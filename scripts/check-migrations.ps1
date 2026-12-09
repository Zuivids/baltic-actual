# Validates Flyway versioned migrations before a release build.
# Exit code 0 = OK, 1 = problem (message printed).
param([string]$Dir = (Join-Path $PSScriptRoot '..\backend\src\main\resources\db\migration'))

$ErrorActionPreference = 'Stop'
if (-not (Test-Path $Dir)) { Write-Host "Migration folder not found: $Dir"; exit 1 }

$files = Get-ChildItem $Dir -Filter *.sql -File | Sort-Object Name
if ($files.Count -eq 0) { Write-Host 'No migrations found.'; exit 1 }

$versions = @{}
$bad = $false
foreach ($f in $files) {
    if ($f.Name -match '^V(\d+(?:\.\d+)*)__(.+)\.sql$') {
        $v = [version]($Matches[1] -replace '^(\d+)$', '$1.0')
        if ($versions.ContainsKey($v.ToString())) {
            Write-Host "Duplicate version $($Matches[1]): $($versions[$v.ToString()]) and $($f.Name)"
            $bad = $true
        }
        $versions[$v.ToString()] = $f.Name
        if ((Get-Content $f.FullName -Raw).Trim().Length -eq 0) {
            Write-Host "Empty migration: $($f.Name)"; $bad = $true
        }
    } else {
        Write-Host "Bad file name (expected V<n>__<description>.sql): $($f.Name)"
        $bad = $true
    }
}
if ($bad) { exit 1 }

Write-Host "Flyway migrations OK ($($files.Count)):"
$files | ForEach-Object { Write-Host "  $($_.Name)" }
exit 0
