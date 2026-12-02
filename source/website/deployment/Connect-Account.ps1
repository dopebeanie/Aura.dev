param(
    [Parameter(Mandatory=$true)][string]$AccountUrl,
    [string]$PagesDirectory = (Join-Path $PSScriptRoot 'github-pages')
)
$ErrorActionPreference='Stop'
$uri=[Uri]$AccountUrl
if($uri.Scheme -ne 'https' -or $uri.UserInfo -or $uri.Query -or $uri.Fragment){throw 'Use the real HTTPS account URL, without credentials, query or fragment.'}
if($uri.AbsolutePath -ne '/account/'){throw 'The account URL must end with /account/.'}
if(-not (Test-Path -LiteralPath (Join-Path $PagesDirectory 'index.html'))){throw 'Set -PagesDirectory to the prepared github-pages folder.'}
$utf8=New-Object Text.UTF8Encoding($false)
$path=Join-Path $PagesDirectory 'account-config.json'
[IO.File]::WriteAllText($path,(@{accountUrl=$uri.AbsoluteUri} | ConvertTo-Json),$utf8)
$readback=Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json
if($readback.accountUrl -ne $uri.AbsoluteUri){throw 'Account configuration verification failed.'}
Write-Output ('Account service connected in prepared Pages files: '+$readback.accountUrl)
Write-Output 'Publish this folder with Publish-Pages.ps1. This command does not deploy or publish anything.'
