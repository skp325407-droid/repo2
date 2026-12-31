# Builds the PlateBuilder React SPA and packages it into an installable Android APK.
$ErrorActionPreference = 'Stop'
$template = Split-Path -Parent $PSScriptRoot
$android = Join-Path $template 'android'
$www = Join-Path $android 'app\src\main\assets\www'
$dist = Join-Path $template 'dist'
$apkOut = Join-Path $template 'apk\platebuilder-1.0.0.apk'

Push-Location $template
try {
  Write-Output '==> Building web app (npm run build)'
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'Web build failed' }

  Write-Output '==> Syncing dist/ into Android assets'
  if (Test-Path $www) { Remove-Item -LiteralPath $www -Recurse -Force }
  New-Item -ItemType Directory -Force -Path $www | Out-Null
  Copy-Item -Path (Join-Path $dist '*') -Destination $www -Recurse -Force

  $sdk = $env:ANDROID_HOME
  if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
  if (-not $sdk) {
    $known = 'D:\devtools\Android\Sdk'
    if (Test-Path $known) { $sdk = $known }
  }
  if (-not $sdk) { throw 'Android SDK not found. Set ANDROID_HOME or ANDROID_SDK_ROOT.' }
  $localProps = Join-Path $android 'local.properties'
  "sdk.dir=$($sdk -replace '\\','/')" | Set-Content -LiteralPath $localProps -Encoding ascii

  $gradlew = Join-Path $android 'gradlew.bat'
  if (Test-Path $gradlew) {
    $gradle = $gradlew
  } else {
    $cached = Get-ChildItem 'D:\devtools\gradle\wrapper\dists\gradle-9.5.0-all' -Filter 'gradle.bat' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($cached) {
      $gradle = $cached.FullName
    } else {
      $cmd = Get-Command gradle.bat -ErrorAction SilentlyContinue
      if (-not $cmd) { throw 'Gradle not found and no wrapper available.' }
      $gradle = $cmd.Source
    }
  }

  Write-Output "==> Building APK with $gradle"
  Push-Location $android
  try {
    & $gradle assembleRelease --no-daemon
    if ($LASTEXITCODE -ne 0) { throw 'Gradle assembleRelease failed' }
  } finally {
    Pop-Location
  }

  $built = Join-Path $android 'app\build\outputs\apk\release\app-release.apk'
  if (-not (Test-Path $built)) { throw "Expected APK not found at $built" }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $apkOut) | Out-Null
  Copy-Item -LiteralPath $built -Destination $apkOut -Force
  $webApk = Join-Path $template 'public\PlateBuilder.apk'
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $webApk) | Out-Null
  Copy-Item -LiteralPath $built -Destination $webApk -Force
  $size = [Math]::Round((Get-Item $apkOut).Length / 1MB, 2)
  Write-Output "==> APK ready: $apkOut ($size MB)"
  Write-Output "==> Web download ready: $webApk"
} finally {
  Pop-Location
}
