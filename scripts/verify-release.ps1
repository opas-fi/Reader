param([uri]$BaseUrl)
$ErrorActionPreference = 'Stop'
if ($BaseUrl -and $BaseUrl.Scheme -notin @('http', 'https')) { throw 'BaseUrl must use HTTP or HTTPS' }
$readerRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$readerNode = (Get-Command node -CommandType Application).Source
$readerNodeMajor = & $readerNode -p 'process.versions.node.split(".")[0]'
if ($LASTEXITCODE -ne 0 -or $readerNodeMajor -ne '24') { throw 'Release verification requires Node 24, matching package.json engines and the tested toolchain.' }
$readerNpm = if ($IsWindows) { 'npm.cmd' } else { 'npm' }
$previousProduction = $env:READER_TEST_PRODUCTION
$previousBaseUrl = $env:READER_TEST_BASE_URL
function Invoke-ReaderNpm([string[]]$NpmArguments) {
  & $readerNpm @NpmArguments
  if ($LASTEXITCODE -ne 0) { throw "Verification failed: npm $($NpmArguments -join ' ') (exit $LASTEXITCODE)" }
}
$identityRoot = Join-Path $readerRoot ('../workspace/quran-reader-artifacts/release-verification/' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $identityRoot -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $readerRoot '../workspace/quran-reader-artifacts/reports') -Force | Out-Null
$sourceIdentity = Join-Path $identityRoot 'source.json'
$buildIdentity = Join-Path $identityRoot 'build.json'
$releaseReceipt = Join-Path $identityRoot 'verified-release.json'
Push-Location -LiteralPath $readerRoot
try {
  & $readerNode scripts/release-identity.mjs source $sourceIdentity
  if ($LASTEXITCODE -ne 0) { throw 'Release source identity capture failed' }
  Invoke-ReaderNpm -NpmArguments @('run', 'check:docs')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:docs')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:mobile-audit')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:highlighting-profile')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:release-acceptance')
  Invoke-ReaderNpm -NpmArguments @('run', 'lint')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:types')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:tooling')
  Invoke-ReaderNpm -NpmArguments @('run', 'metadata:pages:check')
  Invoke-ReaderNpm -NpmArguments @('run', 'metadata:reflections:check')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:reflection-catalog')
  Invoke-ReaderNpm -NpmArguments @('run', 'check:audio:ayah')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:packaging')
  Invoke-ReaderNpm -NpmArguments @('run', 'test:coverage:100', '--', '--maxWorkers=1', '--reporter=default', '--reporter=json', '--outputFile=../workspace/quran-reader-artifacts/reports/vitest-results.json')
  Invoke-ReaderNpm -NpmArguments @('run', 'build')
  & $readerNode scripts/release-identity.mjs build $buildIdentity
  if ($LASTEXITCODE -ne 0) { throw 'Release build identity capture failed' }
  $env:READER_TEST_PRODUCTION = '1'
  if ($BaseUrl) { $env:READER_TEST_BASE_URL = $BaseUrl.AbsoluteUri }
  else { Remove-Item Env:READER_TEST_BASE_URL -ErrorAction SilentlyContinue }
  Invoke-ReaderNpm -NpmArguments @('run', 'test:e2e', '--', '--workers=1')
  if ($BaseUrl) { Invoke-ReaderNpm -NpmArguments @('run', 'assess:home', '--', '--url', $BaseUrl.AbsoluteUri) }
  else { Invoke-ReaderNpm -NpmArguments @('run', 'assess:home') }
  & $readerNode scripts/release-identity.mjs verify $sourceIdentity $buildIdentity $releaseReceipt
  if ($LASTEXITCODE -ne 0) { throw 'Release source/build changed during verification' }
  Invoke-ReaderNpm -NpmArguments @('run', 'rehearse:rollback', '--', '--receipt', $releaseReceipt)
  Copy-Item -LiteralPath $releaseReceipt -Destination (Join-Path $readerRoot '../workspace/quran-reader-artifacts/reports/verified-release.json')
  Write-Host 'Code/build/browser checks passed for paired verse-MP3 playback. Audible and deployed HTTPS/media acceptance remain separate. Old chapter-timing audit flags are historical diagnostics.'
}
finally {
  if ($null -eq $previousProduction) { Remove-Item Env:READER_TEST_PRODUCTION -ErrorAction SilentlyContinue }
  else { $env:READER_TEST_PRODUCTION = $previousProduction }
  if ($null -eq $previousBaseUrl) { Remove-Item Env:READER_TEST_BASE_URL -ErrorAction SilentlyContinue }
  else { $env:READER_TEST_BASE_URL = $previousBaseUrl }
  Pop-Location
}
