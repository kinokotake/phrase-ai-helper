# Builds prompts.json and the public download zip (dist/phrase-ai-helper.zip).
# Run after bumping "version" in manifest.json, then commit and push.
#   powershell -File tools/release.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot
node (Join-Path $root "tools/build.js")

$files = "manifest.json", "background.js", "content.js", "prompts.js", "options.html", "options.js", "config.js", "README.md"
$stage = Join-Path ([IO.Path]::GetTempPath()) "pah-release/phrase-ai-helper"
Remove-Item -Recurse -Force (Split-Path $stage) -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $stage | Out-Null
foreach ($f in $files) { Copy-Item (Join-Path $root $f) $stage }

# The public zip never carries the company endpoint; colleagues already have it saved in their settings.
$config = Join-Path $stage "config.js"
(Get-Content $config -Encoding UTF8) -replace 'DEFAULT_BASE_URL = ".*";', 'DEFAULT_BASE_URL = "";' | Set-Content $config -Encoding UTF8

New-Item -ItemType Directory -Force (Join-Path $root "dist") | Out-Null
$zip = Join-Path $root "dist/phrase-ai-helper.zip"
Compress-Archive -Path $stage -DestinationPath $zip -Force
Write-Host "dist/phrase-ai-helper.zip ready"
