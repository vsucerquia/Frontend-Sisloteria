param(
    [Parameter(Mandatory = $true)]
    [string]$ApiUrl
)

$ApiUrl = $ApiUrl.TrimEnd('/')
$envFile = Join-Path $PSScriptRoot '..\src\environments\environment.prod.ts'

$content = @"
/**
 * Producción (Firebase Hosting).
 * apiUrl configurada con scripts/set-prod-api-url.ps1
 */
export const environment = {
  production: true,
  apiUrl: '$ApiUrl',
};

"@

Set-Content -Path $envFile -Value $content -Encoding utf8
Write-Host "environment.prod.ts actualizado: apiUrl = $ApiUrl"
