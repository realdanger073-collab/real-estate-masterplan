[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$ref='kjajmbhuntdouhockaao'
$root=Join-Path $env:LOCALAPPDATA 'Awaed\Backups'
$dir=Get-Item -LiteralPath $root
$acl=Get-Acl -LiteralPath $root
$sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
if(!$dir.PSIsContainer -or ($dir.Attributes -band [IO.FileAttributes]::ReparsePoint) -or !$acl.AreAccessRulesProtected -or @($acl.Access|Where-Object{$_.AccessControlType -eq 'Allow' -and @($sid,'S-1-5-18') -notcontains $_.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value}).Count){throw 'Private folder check failed'}
$bin=Join-Path $env:LOCALAPPDATA 'Awaed\Tools\PostgreSQL-17.12\bin'
$psql=Join-Path $bin 'psql.exe'
$dump=Join-Path $bin 'pg_dump.exe'
$restore=Join-Path $bin 'pg_restore.exe'
$crypto=Join-Path $PSScriptRoot 'private-backup.mjs'
foreach($p in @($psql,$dump,$restore,$crypto)){if(!(Test-Path -LiteralPath $p -PathType Leaf)){throw 'Missing local prerequisite'}}
$cert=Read-Host 'Path to SSL CA certificate downloaded from PREVIEW project database settings (no quotes)'
$cert=(Resolve-Path -LiteralPath $cert).Path
$x=New-Object Security.Cryptography.X509Certificates.X509Certificate2($cert)
if($x.NotAfter -le (Get-Date) -or $x.NotBefore -gt (Get-Date)){throw 'CA certificate validity check failed'}
$secure=Read-Host 'Paste short-lived scoped Management API token for PREVIEW only' -AsSecureString
$enc=Read-Host 'Choose separate backup passphrase (20+ characters)' -AsSecureString
if($enc.Length -lt 20){$secure.Dispose();$enc.Dispose();throw 'Passphrase too short'}
$ptr=[IntPtr]::Zero;$ep=[IntPtr]::Zero
$token=$null;$pass=$null;$headers=$null;$role=$null;$pool=$null;$uri=$null
$run=Join-Path $root ('preview-token-test-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $run|Out-Null
$plain=Join-Path $run 'public-schema.dump';$recovered=Join-Path $run 'schema.check';$encrypted=$plain+'.awaed.enc'
$report=[ordered]@{project=$ref;productionChanged=$false;temporaryRoleIssued=$false;tlsVerified=$false;readOnlyConfirmed=$false;schemaDumpVerified=$false;actualDataBackup=$false;restoreTested=$false;status='FAILED';stage='local_preflight'}
$names=@('PGPASSWORD','PGPASSFILE','PGSSLMODE','PGSSLROOTCERT','PGOPTIONS','PGCONNECT_TIMEOUT','PGSERVICE','PGSERVICEFILE')
$old=@{};foreach($n in $names){$old[$n]=[Environment]::GetEnvironmentVariable($n,'Process')}
try{
 $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure);$token=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 $ep=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($enc);$pass=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ep)
 $headers=@{Authorization=('Bearer '+$token)}
 $report.stage='pooler_config'
 $pool=Invoke-RestMethod -Uri "https://api.supabase.com/v1/projects/$ref/config/database/pooler" -Headers $headers -Method Get -TimeoutSec 20 -MaximumRedirection 0
 $primary=@($pool|Where-Object {$_.database_type -eq 'PRIMARY'})
 if(!$primary.Count){throw 'No primary pooler configuration'}
 $uri=[uri]($primary[0].connection_string)
 if($uri.Host -notmatch '^[a-z0-9-]+\.pooler\.supabase\.com$' -or !$uri.UserInfo.Contains($ref)){throw 'Pooler project validation failed'}
 $server=$uri.Host
 $report.stage='issue_read_only_role'
 $role=Invoke-RestMethod -Uri "https://api.supabase.com/v1/projects/$ref/cli/login-role" -Method Post -Headers $headers -ContentType 'application/json' -Body '{"read_only":true}' -TimeoutSec 20 -MaximumRedirection 0
 if(!$role.password -or $role.role -notmatch '^[a-zA-Z0-9_]+$' -or [int64]$role.ttl_seconds -lt 30){throw 'Unexpected temporary role response'}
 $report.temporaryRoleIssued=$true;$report.ttlSeconds=[int64]$role.ttl_seconds
 $dbUser="$($role.role).$ref"
 foreach($n in @('PGPASSFILE','PGSERVICE','PGSERVICEFILE')){[Environment]::SetEnvironmentVariable($n,$null,'Process')}
 $env:PGPASSWORD=$role.password;$env:PGSSLMODE='verify-full';$env:PGSSLROOTCERT=$cert;$env:PGOPTIONS='-c default_transaction_read_only=on';$env:PGCONNECT_TIMEOUT='15'
 $args=@('--host',$server,'--port','5432','--username',$dbUser,'--dbname','postgres','--no-password')
 $report.stage='native_tls_read_only'
 $q=& $psql @args -X -A -t -v ON_ERROR_STOP=1 -c "select current_setting('transaction_read_only')" 2>$null
 if($LASTEXITCODE -ne 0 -or ($q|Out-String).Trim() -ne 'on'){throw 'Native TLS read-only connection failed'}
 $report.tlsVerified=$true;$report.readOnlyConfirmed=$true
 $report.stage='schema_only_export'
 & $dump @args --schema=public --schema-only --format=custom --lock-wait-timeout=10s --file=$plain 2>$null
 if($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $plain) -or (Get-Item -LiteralPath $plain).Length -eq 0){throw 'Native schema export failed'}
 $env:PGPASSWORD=$null
 $report.stage='encrypt_and_verify'
 $OutputEncoding=[Text.UTF8Encoding]::new($false)
 $pass| & node $crypto encrypt $plain $encrypted
 if($LASTEXITCODE -ne 0){throw 'Encryption failed'}
 $pass| & node $crypto verify $encrypted
 if($LASTEXITCODE -ne 0){throw 'Authentication failed'}
 $pass| & node $crypto decrypt $encrypted $recovered
 if($LASTEXITCODE -ne 0){throw 'Recovery failed'}
 if((Get-FileHash $plain -Algorithm SHA256).Hash -ne (Get-FileHash $recovered -Algorithm SHA256).Hash){throw 'Recovery mismatch'}
 & $restore --list $recovered|Out-Null
 if($LASTEXITCODE -ne 0){throw 'Archive listing failed'}
 $report.schemaDumpVerified=$true;$report.encryptedBytes=(Get-Item $encrypted).Length;$report.sha256=(Get-FileHash $encrypted -Algorithm SHA256).Hash.ToLowerInvariant();$report.status='PREVIEW_SCHEMA_OK';$report.stage='complete'
}catch{
 # Never print API response bodies, credentials, connection URIs, or exception details.
 Write-Host ('Test stopped at stage: '+$report.stage) -ForegroundColor Yellow
 if($_.Exception.Response -and $_.Exception.Response.StatusCode){$report.httpStatus=[int]$_.Exception.Response.StatusCode}
}finally{
 foreach($n in $names){[Environment]::SetEnvironmentVariable($n,$old[$n],'Process')}
 foreach($p in @($plain,$recovered)){if(Test-Path -LiteralPath $p){Remove-Item -LiteralPath $p -Force}}
 $token=$null;$pass=$null;$headers=$null;$role=$null;$pool=$null;$uri=$null
 if($ptr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)}
 if($ep -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ep)}
 $secure.Dispose();$enc.Dispose()
 $report.checkedUtc=(Get-Date).ToUniversalTime().ToString('o')
 $report|ConvertTo-Json|Set-Content -Encoding UTF8 -LiteralPath (Join-Path $run 'result.json')
 $report|ConvertTo-Json|Set-Content -Encoding UTF8 -LiteralPath (Join-Path $root 'preview-native-token-result.json')
 Write-Host $report.status
}
