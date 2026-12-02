param(
    [string]$PagesDirectory = (Join-Path $PSScriptRoot 'github-pages'),
    [string]$CloneDirectory = (Join-Path (Split-Path -Parent $PSScriptRoot) 'Aura.dev-publish'),
    [switch]$Push
)
$ErrorActionPreference='Stop'
$git=(Get-Command git -ErrorAction Stop).Source
function Invoke-Git([string[]]$GitArguments){ & $git @GitArguments; if($LASTEXITCODE -ne 0){throw ('git failed: '+($GitArguments -join ' '))} }
if(-not (Test-Path -LiteralPath (Join-Path $PagesDirectory 'index.html'))){throw 'The prepared Pages index.html is missing.'}
if(-not (Test-Path -LiteralPath (Join-Path $PagesDirectory '.nojekyll'))){throw 'The prepared .nojekyll file is missing.'}
$files=@(Get-ChildItem -LiteralPath $PagesDirectory -File -Recurse -Force)
foreach($file in $files){if($file.Extension -in @('.exe','.dll','.asi','.pdb') -or $file.Name -like '.env*' -or $file.Name -eq '.dev.vars' -or $file.FullName -match '[\\/](\.git|node_modules|\.wrangler)[\\/]'){throw 'Private files cannot be copied into the public repository.'}}
if(-not (Test-Path -LiteralPath $CloneDirectory)){
    Invoke-Git -GitArguments @('clone','https://github.com/dopebeanie/Aura.dev.git',$CloneDirectory)
}
if(-not (Test-Path -LiteralPath (Join-Path $CloneDirectory '.git'))){throw 'CloneDirectory is not a Git clone. Choose a new directory.'}
Push-Location $CloneDirectory
try{
    $remote=(& $git remote get-url origin).Trim()
    if($LASTEXITCODE -ne 0 -or $remote -notmatch '^https://github\.com/dopebeanie/Aura\.dev(?:\.git)?/?$'){throw 'The repository remote is not the owner-supplied Aura.dev repository.'}
    $branch=(& $git branch --show-current).Trim()
    if($LASTEXITCODE -ne 0 -or $branch -ne 'main'){throw 'Use a clean clone on the main branch before publishing.'}
    $status=@(& $git status --porcelain)
    if($LASTEXITCODE -ne 0 -or $status.Count){throw 'The clone has uncommitted changes. Commit them or choose a fresh CloneDirectory before publishing.'}
    Invoke-Git -GitArguments @('pull','--ff-only','origin','main')
    foreach($entry in Get-ChildItem -LiteralPath $PagesDirectory -Force){Copy-Item -LiteralPath $entry.FullName -Destination $CloneDirectory -Recurse -Force}
    # Leave existing unrelated files and history intact. Old hashed assets are harmless.
    foreach($file in $files){
        $relative=$file.FullName.Substring((Resolve-Path -LiteralPath $PagesDirectory).Path.TrimEnd('\').Length).TrimStart('\').Replace('\','/')
        Invoke-Git -GitArguments @('add','--',$relative)
    }
    Invoke-Git -GitArguments @('diff','--cached','--stat')
    if($Push){
        & $git diff --cached --quiet
        if($LASTEXITCODE -eq 1){Invoke-Git -GitArguments @('commit','-m','Fix Aura.dev Pages paths and add invite access entry')}
        elseif($LASTEXITCODE -ne 0){throw 'Could not inspect staged changes.'}
        Invoke-Git -GitArguments @('push','origin','HEAD:main')
    }else{
        Write-Output 'Prepared and staged. Inspect the diff. Run git commit and git push here, or rerun from a clean clone with -Push.'
    }
}finally{Pop-Location}
