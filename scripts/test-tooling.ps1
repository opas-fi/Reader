$ErrorActionPreference = 'Stop'
$readerRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$readerNode = (Get-Command node -CommandType Application).Source
$probeRoot = [IO.Path]::GetFullPath((Join-Path $readerRoot ('../workspace/quran-reader-artifacts/tooling-probes/' + [guid]::NewGuid().ToString('N'))))
New-Item -ItemType Directory -Path $probeRoot -Force | Out-Null
function Invoke-NodeProbe([string[]]$Arguments) {
  $lines = & $readerNode @Arguments 2>&1
  $probeExit = $LASTEXITCODE
  return @{ exitCode = $probeExit; output = ($lines | Out-String) }
}
$badLint = Join-Path $probeRoot 'bad.tsx'
$goodLint = Join-Path $probeRoot 'good.tsx'
[IO.File]::WriteAllText($badLint, @'
import {useState} from 'react';
export default function Broken({enabled}:{enabled:boolean}){
  if(enabled){const [value]=useState(0);return <span>{value}</span>;}
  return null;
}
const holder={set value(value:number){return value;}};
void holder;
'@)
[IO.File]::WriteAllText($goodLint, @'
import {useState} from 'react';
export default function Good(){const [value]=useState(0);return <span>{value}</span>;}
'@)
$linter = Join-Path $readerRoot 'node_modules/oxlint/bin/oxlint'
$lintArguments = @($linter, '--config', (Join-Path $readerRoot '.oxlintrc.json'), '--no-ignore', '--max-warnings', '0', '--format', 'json')
$lintBad = Invoke-NodeProbe -Arguments ($lintArguments + $badLint)
$lintGood = Invoke-NodeProbe -Arguments ($lintArguments + $goodLint)
[IO.File]::WriteAllText((Join-Path $probeRoot 'lint-bad.json'), $lintBad.output)
[IO.File]::WriteAllText((Join-Path $probeRoot 'lint-good.json'), $lintGood.output)
if ($lintBad.exitCode -eq 0 -or $lintBad.output -notmatch 'rules-of-hooks' -or $lintBad.output -notmatch 'no-setter-return') { throw "Lint failed to reject the intended defects: $($lintBad.output)" }
if ($lintGood.exitCode -ne 0) { throw "Lint rejected valid code: $($lintGood.output)" }

$badType = Join-Path $probeRoot 'bad.ts'
$goodType = Join-Path $probeRoot 'good.ts'
[IO.File]::WriteAllText($badType, @'
const wrong:string=null;
function loose(value){return value;}
function unfinished(active:boolean){if(active)return 1;}
class Parent{read(){return 1;}}
class Child extends Parent{read(){return 2;}}
void wrong;void loose;void unfinished;void Child;
'@)
[IO.File]::WriteAllText($goodType, "const value:string='ok';function identity(value:number){return value;}void value;void identity;")
$compiler = Join-Path $readerRoot 'node_modules/typescript/bin/tsc'
$typeResults = @{}
foreach ($scope in @('app', 'node', 'test')) {
  foreach ($kind in @('bad', 'good')) {
    $key = "$scope-$kind"
    $configPath = Join-Path $probeRoot ($key + '.tsconfig.json')
    $config = @{ extends = (Join-Path $readerRoot ("tsconfig.$scope.json")); compilerOptions = @{ types = @(); tsBuildInfoFile = (Join-Path $probeRoot ($key + '.tsbuildinfo')) }; include = @(); exclude = @(); files = @((Join-Path $probeRoot ($kind + '.ts'))) }
    [IO.File]::WriteAllText($configPath, ($config | ConvertTo-Json -Depth 5))
    $typeResults[$key] = Invoke-NodeProbe -Arguments @($compiler, '-p', $configPath, '--pretty', 'false')
    [IO.File]::WriteAllText((Join-Path $probeRoot ('types-' + $key + '.txt')), $typeResults[$key].output)
  }
  $badKey = "$scope-bad"; $goodKey = "$scope-good"
  if ($typeResults[$badKey].exitCode -eq 0) { throw "Strict compilation accepted invalid code in $scope" }
  foreach ($diagnostic in @('TS2322', 'TS7006', 'TS7030', 'TS4114')) {
    if ($typeResults[$badKey].output -notmatch $diagnostic) { throw ('Missing strict diagnostic {0} ({1}): {2}' -f $diagnostic, $scope, $typeResults[$badKey].output) }
  }
  if ($typeResults[$goodKey].exitCode -ne 0) { throw ("Strict compilation rejected valid code in " + $scope + ': ' + $typeResults[$goodKey].output) }
}

# Exercise the actual release command wrapper without running/deploying the app.
$tokens = $null; $parseErrors = $null
$releaseAst = [Management.Automation.Language.Parser]::ParseFile((Join-Path $readerRoot 'scripts/verify-release.ps1'), [ref]$tokens, [ref]$parseErrors)
if ($parseErrors.Count) { throw 'Release script cannot be parsed' }
$wrapper = $releaseAst.Find({ param($node) $node -is [Management.Automation.Language.FunctionDefinitionAst] -and $node.Name -eq 'Invoke-ReaderNpm' }, $true)
if (!$wrapper) { throw 'Release command wrapper missing' }
. ([scriptblock]::Create($wrapper.Extent.Text))
$fakeNpm = Join-Path $probeRoot 'failing-npm.ps1'
[IO.File]::WriteAllText($fakeNpm, '& $readerNode -e "process.exit(19)"')
$readerNpm = $fakeNpm
$failurePropagated = $false
try { Invoke-ReaderNpm -NpmArguments @('run', 'lint') }
catch { if ($_.Exception.Message -like '*Verification failed: npm run lint (exit 19)*') { $failurePropagated = $true } else { throw } }
if (!$failurePropagated) { throw 'Release verification swallowed a failing lint command' }

# Import the actual Playwright config in native Node, without launching a browser.
$previewProbe = Join-Path $probeRoot 'preview-policy.mjs'
[IO.File]::WriteAllText($previewProbe, @'
import {pathToFileURL} from 'node:url';
const mode=process.argv[3];
delete process.env.CI;delete process.env.READER_TEST_BASE_URL;
process.env.READER_TEST_PRODUCTION=mode==='production'?'1':'0';
const {default:config}=await import(pathToFileURL(process.argv[2]).href);
if(config.webServer.reuseExistingServer!==(mode!=='production'))throw Error('Wrong preview-server reuse policy');
'@)
foreach ($mode in @('production','development')) {
  $policyResult = Invoke-NodeProbe -Arguments @($previewProbe, (Join-Path $readerRoot 'playwright.config.ts'), $mode)
  if ($policyResult.exitCode -ne 0) { throw "Preview ownership policy failed: $($policyResult.output)" }
}
$report = @{ createdAt = [DateTime]::UtcNow.ToString('o'); probes = $probeRoot; lintRejectsDefects = $true; lintAcceptsValidCode = $true; strictRejectsDefects = $true; strictAcceptsValidCode = $true; strictScopes = @('app', 'node', 'test'); releasePropagatesFailure = $true; productionPreviewRequiresFreshServer = $true }
$reportPath = Join-Path $readerRoot '../workspace/quran-reader-artifacts/reports/r12-tooling-probes.json'
New-Item -ItemType Directory -Path (Split-Path -Parent $reportPath) -Force | Out-Null
[IO.File]::WriteAllText($reportPath, ($report | ConvertTo-Json -Depth 4))
Write-Host "Tooling probes passed: lint, strict types and release failure propagation. Evidence: $reportPath"
exit 0
