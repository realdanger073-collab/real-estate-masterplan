param(
  [Parameter(Mandatory=$true)][ValidateSet('encrypt','verify','decrypt')][string]$Mode,
  [Parameter(Mandatory=$true)][string]$InputFile,
  [string]$OutputFile
)
$ErrorActionPreference='Stop'
$folder=Join-Path $env:LOCALAPPDATA 'Awaed\Backups'
if (!(Test-Path -LiteralPath $folder -PathType Container)) {
  throw "Create the private folder first and restrict its NTFS permissions: $folder"
}
if ($Mode -ne 'verify' -and !$OutputFile) {throw 'OutputFile is required.'}
$secure=Read-Host 'Backup passphrase (20+ characters; stored separately)' -AsSecureString
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  $OutputEncoding=[System.Text.UTF8Encoding]::new($false)
  $argsForNode=@((Join-Path $PSScriptRoot 'private-backup.mjs'),$Mode,(Join-Path $folder $InputFile))
  if($OutputFile){$argsForNode+=(Join-Path $folder $OutputFile)}
  $plain | & node @argsForNode
  if($LASTEXITCODE -ne 0){throw 'Backup operation failed.'}
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  $secure.Dispose()
  $plain=$null
}
