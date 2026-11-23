$ErrorActionPreference = 'Stop'
$workspace = Split-Path $PSScriptRoot -Parent
$pgBin = Split-Path (Get-Command initdb -ErrorAction Stop).Source
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('CaptionlyDatabaseTest-' + [guid]::NewGuid().ToString('N'))
$port = Get-Random -Minimum 55000 -Maximum 59000
$started = $false
Push-Location $workspace
try {
  & (Join-Path $pgBin 'initdb.exe') -D $testRoot -U postgres -A trust --no-locale --encoding=UTF8 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Could not initialize the temporary test database.' }
  # Wait for pg_ctl itself, not the long-running server child it starts.
  $startArgs = @('-D', ('"' + $testRoot + '"'), '-l', ('"' + (Join-Path $testRoot 'server.log') + '"'), '-o', ('"-h 127.0.0.1 -p ' + $port + '"'), '-w', 'start')
  Start-Process -FilePath (Join-Path $pgBin 'pg_ctl.exe') -ArgumentList $startArgs -WindowStyle Hidden
  $started = $true
  $ready = $false
  for ($attempt = 0; $attempt -lt 40; $attempt++) {
    & (Join-Path $pgBin 'pg_isready.exe') -h 127.0.0.1 -p $port -U postgres | Out-Null
    if ($LASTEXITCODE -eq 0) { $ready = $true; break }
    Start-Sleep -Milliseconds 250
  }
  if (!$ready) { throw 'Could not start the temporary test database.' }
  $psqlArgs = @('-h', '127.0.0.1', '-p', "$port", '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q')
  & (Join-Path $pgBin 'psql.exe') @psqlArgs -f tests/database-bootstrap.sql
  if ($LASTEXITCODE -ne 0) { throw 'Database bootstrap failed.' }
  foreach ($migration in (Get-ChildItem -LiteralPath supabase/migrations -Filter '*.sql' | Sort-Object Name)) {
    & (Join-Path $pgBin 'psql.exe') @psqlArgs -f $migration.FullName
    if ($LASTEXITCODE -ne 0) { throw "Migration failed: $($migration.Name)" }
  }
  $env:CAPTION_TEST_PORT = "$port"
  $env:CAPTION_TEST_PSQL = Join-Path $pgBin 'psql.exe'
  node --test tests/caption-database.test.cjs
  if ($LASTEXITCODE -ne 0) { throw 'Caption database tests failed.' }
} finally {
  if ($started) { & (Join-Path $pgBin 'pg_ctl.exe') -D $testRoot -m immediate -w stop | Out-Null }
  Remove-Item Env:CAPTION_TEST_PORT, Env:CAPTION_TEST_PSQL -ErrorAction SilentlyContinue
  Pop-Location
  # Only remove the uniquely named cluster created by this test runner.
  $resolved = [IO.Path]::GetFullPath($testRoot)
  $tempPrefix = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\') + '\CaptionlyDatabaseTest-'
  if ($resolved.StartsWith($tempPrefix, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $resolved)) {
    Remove-Item -LiteralPath $resolved -Recurse -Force
  }
}
