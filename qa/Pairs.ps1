$ErrorActionPreference="Stop"
$exe=(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot '..\bin') -Filter '*.exe' | Where-Object { $_.Name -like '*-*.exe' } | Select-Object -First 1).FullName
if (-not $exe) {throw "Build the game first."}
$base=Join-Path $env:TEMP 'NightCourierChecks'
$driver=Start-Process -FilePath $exe -ArgumentList '--self-test','--pair=host' -PassThru -WindowStyle Hidden
$hostDir=Join-Path $base $driver.Id
$watch=[Diagnostics.Stopwatch]::StartNew()
$watch.Start()
while (-not $driver.HasExited -and $watch.Elapsed.TotalSeconds -lt 55 -and -not (Test-Path -LiteralPath (Join-Path $hostDir 'test-room.txt'))) {Start-Sleep -Milliseconds 130}
$all=@($driver)
if (Test-Path -LiteralPath (Join-Path $hostDir 'test-room.txt')) {
    $passenger=Start-Process -FilePath $exe -ArgumentList '--self-test',("--pair="+$driver.Id) -PassThru -WindowStyle Hidden
    $all+=$passenger
}
$failed=$false
foreach ($p in $all) {
    if(-not $p.WaitForExit(150000)){throw "Test timeout"}
    $file=Join-Path (Join-Path $base $p.Id) 'check.txt'
    Write-Output ("PID "+$p.Id+" result "+$p.ExitCode)
    Get-Content -LiteralPath $file -Encoding UTF8
    if($p.ExitCode -ne 0){$failed=$true}
}
if($failed -or $all.Length -ne 2){throw 'Room test failed'}
