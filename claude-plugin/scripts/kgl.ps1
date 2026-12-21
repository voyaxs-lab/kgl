# kgl launcher for Windows; started by kgl.cmd. Same behaviour as the POSIX sh launcher `kgl`:
#   1. kgl.exe on PATH (not from this folder)   2. %LOCALAPPDATA%\kgl\<version>\kgl.exe
#   3. download release v<version> of voyaxs-lab/kgl-tools (public, plain HTTPS, no login, no token), check it
#      against SHA256SUMS, unpack into the cache   4. else a message on stderr and exit 127.
# <version> is the "version" of ..\.claude-plugin\plugin.json. Nothing is written outside the cache.
#   kgl.cmd --launcher-info   print source=, bin=, version=, target=, cache= instead of running kgl
# Environment: KGL_CACHE_DIR (cache base), KGL_LAUNCHER_REPO (default voyaxs-lab/kgl-tools); tests only:
#   KGL_LAUNCHER_BASE_URL (default https://github.com), KGL_LAUNCHER_RELEASE_DIR (directory with the release assets), KGL_LAUNCHER_SKIP_PATH=1.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$repo = if ($env:KGL_LAUNCHER_REPO) { $env:KGL_LAUNCHER_REPO } else { 'voyaxs-lab/kgl-tools' }
$baseUrl = if ($env:KGL_LAUNCHER_BASE_URL) { $env:KGL_LAUNCHER_BASE_URL.TrimEnd('/') } else { 'https://github.com' }
$selfDir = Split-Path -Parent $MyInvocation.MyCommand.Path

function Fail([string]$message) {
  [Console]::Error.WriteLine("kgl launcher: $message")
  exit 127
}

$info = $false
$passArgs = @($args)
if ($passArgs.Count -gt 0 -and $passArgs[0] -eq '--launcher-info') {
  $info = $true
  $passArgs = @($passArgs | Select-Object -Skip 1)
}

# Only x86_64 windows is released.
$arch = $env:PROCESSOR_ARCHITEW6432
if (-not $arch) { $arch = $env:PROCESSOR_ARCHITECTURE }
$target = 'win32-x64'
$cacheBase = if ($env:KGL_CACHE_DIR) { $env:KGL_CACHE_DIR }
  elseif ($env:LOCALAPPDATA) { Join-Path $env:LOCALAPPDATA 'kgl' }
  else { Join-Path $env:USERPROFILE 'AppData\Local\kgl' }

function Run([string]$source, [string]$bin, [string]$version) {
  if ($info) {
    "source=$source`nbin=$bin`nversion=$version`ntarget=$target`ncache=$cacheBase"
    exit 0
  }
  & $bin @passArgs
  exit $LASTEXITCODE
}

# 1. kgl.exe on PATH
if (-not $env:KGL_LAUNCHER_SKIP_PATH) {
  foreach ($c in @(Get-Command kgl.exe -All -CommandType Application -ErrorAction SilentlyContinue)) {
    if ((Split-Path -Parent $c.Source) -ne $selfDir) { Run 'path' $c.Source '' }
  }
}

# version: one source, the plugin manifest
$pluginJson = Join-Path $selfDir '..\.claude-plugin\plugin.json'
if (-not (Test-Path $pluginJson)) { Fail "cannot read the plugin version: $pluginJson is missing" }
$version = (Get-Content -Raw $pluginJson | ConvertFrom-Json).version
if (-not $version -or $version -notmatch '^[0-9A-Za-z.+-]+$') { Fail "no usable `"version`" in $pluginJson" }
if ($arch -ne 'AMD64') {
  Fail "no prebuilt kgl for windows/$arch (the release has x64 only). See $baseUrl/$repo/releases"
}

# 2. cache
$cacheDir = Join-Path $cacheBase $version
$bin = Join-Path $cacheDir 'kgl.exe'
if (Test-Path $bin) { Run 'cache' $bin $version }

# 3. download
$tag = "v$version"
$releaseUrl = "$baseUrl/$repo/releases/download/$tag"
$archive = "kgl-$version-$target.zip"
$null = New-Item -ItemType Directory -Force -Path $cacheBase
$tmp = Join-Path $cacheBase (".tmp." + [guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Path $tmp
try {
  $dl = Join-Path $tmp 'dl'
  $null = New-Item -ItemType Directory -Path $dl
  $fetchError = ''
  $ok = $false
  if ($env:KGL_LAUNCHER_RELEASE_DIR) {
    try {
      Copy-Item (Join-Path $env:KGL_LAUNCHER_RELEASE_DIR $archive), (Join-Path $env:KGL_LAUNCHER_RELEASE_DIR 'SHA256SUMS') $dl
      $ok = $true
    } catch { $fetchError = "no $archive and SHA256SUMS in $($env:KGL_LAUNCHER_RELEASE_DIR)" }
  } else {
    try {
      foreach ($name in @('SHA256SUMS', $archive)) {
        Invoke-WebRequest -UseBasicParsing -Uri "$releaseUrl/$name" -OutFile (Join-Path $dl $name)
      }
      $ok = $true
    } catch { $fetchError = "cannot download $releaseUrl/...: $($_.Exception.Message)" }
  }
  if (-not $ok) {
    [Console]::Error.WriteLine("kgl launcher: no kgl binary: it is not on PATH, not cached, and the download failed.")
    [Console]::Error.WriteLine("  $fetchError")
    [Console]::Error.WriteLine("  The release is public: $baseUrl/$repo/releases/tag/$tag (no login needed). To install by hand:")
    [Console]::Error.WriteLine("    - download $archive and SHA256SUMS from that page, check the archive with SHA256SUMS")
    [Console]::Error.WriteLine("      (Get-FileHash -Algorithm SHA256), unpack it, and put the folder (kgl, kgl-lsp, kgl-codemap together) on PATH")
    exit 127
  }

  $pattern = '^([0-9a-fA-F]{64}) +\*?' + [regex]::Escape($archive) + '$'
  $expected = $null
  foreach ($l in Get-Content (Join-Path $dl 'SHA256SUMS')) {
    if ($l -match $pattern) { $expected = $Matches[1].ToLower(); break }
  }
  if (-not $expected) { Fail "SHA256SUMS of release $tag has no entry for $archive" }
  $actual = (Get-FileHash -Algorithm SHA256 (Join-Path $dl $archive)).Hash.ToLower()
  if ($actual -ne $expected) { Fail "checksum mismatch for $archive (expected $expected, got $actual); nothing was installed" }

  $out = Join-Path $tmp 'out'
  Expand-Archive -LiteralPath (Join-Path $dl $archive) -DestinationPath $out -Force
  $src = Join-Path $out "kgl-$version-$target"
  foreach ($prog in @('kgl.exe', 'kgl-lsp.exe', 'kgl-codemap.exe')) {
    if (-not (Test-Path (Join-Path $src $prog))) { Fail "$archive does not hold $prog (kgl, kgl-lsp and kgl-codemap must sit together); nothing was installed" }
  }
  if (-not (Test-Path $bin)) {
    if (Test-Path $cacheDir) { Remove-Item -Recurse -Force $cacheDir }
    try { Move-Item $src $cacheDir } catch { if (-not (Test-Path $bin)) { Fail "cannot install into $cacheDir" } }
  }
} finally {
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
[Console]::Error.WriteLine("kgl $version is under the KGL Freeware License 1.0: $(Join-Path $cacheDir 'LICENSE.md') (also https://github.com/voyaxs-lab/kgl-tools/blob/main/LICENSE.md)")
Run 'download' $bin $version
