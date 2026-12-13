[CmdletBinding()]
param([string]$PgBin,[string]$SessionPoolerHost,[Parameter(Mandatory=$true)][string]$RootCertificate)
$ErrorActionPreference='Stop'
$project='vactyvjgpemngcjnzadr'
$folder=Join-Path $env:LOCALAPPDATA 'Awaed\Backups'
$root=Get-Item -LiteralPath $folder -ErrorAction Stop
if(!$root.PSIsContainer -or ($root.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Backup folder must be a private local directory.'}
$acl=Get-Acl -LiteralPath $folder
$operator=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$approved=@($operator,'S-1-5-18')
if(!$acl.AreAccessRulesProtected -or @($acl.Access|Where-Object{$_.AccessControlType -eq 'Allow' -and $approved -notcontains $_.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value}).Count -gt 0){throw 'Backup directory permissions are not restricted.'}
$certificate=(Resolve-Path -LiteralPath $RootCertificate).Path
if(!(Test-Path -LiteralPath $certificate -PathType Leaf)){throw 'Use the trusted CA certificate downloaded from the production project dashboard.'}
function Find-PgTool([string]$name){
 if($PgBin){$file=Join-Path $PgBin ($name+'.exe');if(!(Test-Path -LiteralPath $file -PathType Leaf)){throw "Missing PostgreSQL client: $name"};return (Resolve-Path -LiteralPath $file).Path}
 $cmd=Get-Command $name -CommandType Application -ErrorAction SilentlyContinue|Select-Object -First 1
 if(!$cmd){throw "Missing PostgreSQL client: $name. Install a supported official PostgreSQL client first."}
 return $cmd.Source
}
$dump=Find-PgTool 'pg_dump'
$dumpall=Find-PgTool 'pg_dumpall'
$restore=Find-PgTool 'pg_restore'
foreach($tool in @($dump,$dumpall,$restore)){
 $version=& $tool --version
 if($LASTEXITCODE -ne 0 -or $version -notmatch 'PostgreSQL\)\s+(\d+)' -or [int]$Matches[1] -lt 17){throw 'PostgreSQL client version 17 or later is required.'}
}
Get-Command node -CommandType Application -ErrorAction Stop|Out-Null
if($SessionPoolerHost){
 if($SessionPoolerHost -notmatch '^[a-z0-9-]+\.pooler\.supabase\.com$'){throw 'Enter the session pooler hostname from the production project Connect panel, without credentials.'}
 $server=$SessionPoolerHost
 $dbUser="postgres.$project"
}else{
 $server="db.$project.supabase.co"
 $dbUser='postgres'
}
$id='production-'+(Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssZ')+'-'+[guid]::NewGuid().ToString('N').Substring(0,8)
$run=Join-Path $folder $id
New-Item -ItemType Directory -Path $run -ErrorAction Stop|Out-Null
$archive=Join-Path $run 'database.dump'
$roles=Join-Path $run 'roles.sql'
$owned=@($archive,$roles)
$envNames=@('PGSSLMODE','PGSSLROOTCERT','PGOPTIONS','PGCONNECT_TIMEOUT','PGPASSWORD','PGPASSFILE')
$old=@{}
foreach($name in $envNames){$old[$name]=[Environment]::GetEnvironmentVariable($name,'Process')}
$secure=$null;$ptr=[IntPtr]::Zero;$pass=$null;$succeeded=$false
try{
 $secure=Read-Host 'Enter a unique backup encryption passphrase (20+ characters); keep it separately' -AsSecureString
 if($secure.Length -lt 20){throw 'Backup passphrase must have at least 20 characters.'}
 $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
 $pass=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 $env:PGSSLMODE='verify-full';$env:PGSSLROOTCERT=$certificate
 $env:PGOPTIONS='-c default_transaction_read_only=on'
 $env:PGCONNECT_TIMEOUT='15'
 Remove-Item Env:PGPASSWORD,Env:PGPASSFILE -ErrorAction SilentlyContinue
 $common=@('--host',$server,'--port','5432','--username',$dbUser,'--password')
 Write-Host 'Exporting database in read-only mode. Enter the production database password at the PostgreSQL prompt.'
 & $dump @common --dbname postgres --format custom --file $archive --lock-wait-timeout 10s
 if($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $archive -PathType Leaf)){throw 'Database dump failed; no backup acceptance.'}
 Write-Host 'Exporting role definitions (without role passwords).'
 & $dumpall @common --database postgres --roles-only --no-role-passwords --file $roles
 if($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $roles -PathType Leaf)){throw 'Role export failed; no backup acceptance.'}
 $records=@()
 $crypto=Join-Path $PSScriptRoot 'private-backup.mjs'
 $OutputEncoding=[Text.UTF8Encoding]::new($false)
 foreach($source in @($archive,$roles)){
  if((Get-Item -LiteralPath $source).Length -le 0){throw 'Empty export.'}
  $encrypted=$source+'.awaed.enc'
  $recovered=$source+'.check'
  $owned+=$recovered
  $pass| & node $crypto encrypt $source $encrypted
  if($LASTEXITCODE -ne 0){throw 'Encryption failed.'}
  $pass| & node $crypto verify $encrypted
  if($LASTEXITCODE -ne 0){throw 'Encrypted backup verification failed.'}
  $pass| & node $crypto decrypt $encrypted $recovered
  if($LASTEXITCODE -ne 0){throw 'Recovery decryption failed.'}
  if((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $recovered -Algorithm SHA256).Hash){throw 'Recovered file does not match source.'}
  if($source -eq $archive){
   & $restore --list $recovered | Out-Null
   if($LASTEXITCODE -ne 0){throw 'Recovered archive cannot be parsed by pg_restore.'}
  }
  $records+=@{file=(Split-Path -Leaf $encrypted);encryptedBytes=(Get-Item -LiteralPath $encrypted).Length;sha256=(Get-FileHash -LiteralPath $encrypted -Algorithm SHA256).Hash.ToLowerInvariant();decryptionVerified=$true}
 }
 $result=@{project=$project;createdUtc=(Get-Date).ToUniversalTime().ToString('o');files=$records;archiveListVerified=$true;databaseRestoreTested=$false;storageObjectsIncluded=$false;rolePasswordsIncluded=$false;productionChanges=$false}
 $result|ConvertTo-Json -Depth 5|Set-Content -LiteralPath (Join-Path $run 'verification.json') -Encoding UTF8
 $succeeded=$true
 Write-Host "Encrypted files verified in $run. A full isolated database restore is still required."
}finally{
 try{
  foreach($file in $owned){if(Test-Path -LiteralPath $file -PathType Leaf){Remove-Item -LiteralPath $file -Force -ErrorAction Stop}}
 }finally{
  foreach($name in $envNames){[Environment]::SetEnvironmentVariable($name,$old[$name],'Process')}
  if($ptr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)}
  if($secure){$secure.Dispose()}
  $pass=$null
 }
 if(!$succeeded){Write-Warning 'Backup incomplete; do not use any partial encrypted files as an accepted backup.'}
}
