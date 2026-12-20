$ErrorActionPreference='Stop'
$version=(Get-Content native/Cargo.toml | Select-String '^version\s*=' | Select-Object -First 1).Line.Split('"')[1]
$work=Join-Path $env:RUNNER_TEMP 'native-build'
New-Item -Type Directory -Path $work | Out-Null
# Old clients require a managed version identity. Only the Rust payload is installed.
$compat="[assembly:System.Reflection.AssemblyVersion(""$version.0"")] class Upgrade { static void Main(){System.Windows.Forms.MessageBox.Show(""Use Check for updates in Afterdark Wallpapers to install this package."");} }"
$compat | Set-Content "$work\Compatibility.cs" -Encoding ascii
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /r:System.Windows.Forms.dll "/out:$work\AfterdarkWallpapers.exe" "$work\Compatibility.cs"
if($LASTEXITCODE){throw 'Compatibility assembly failed'}
Push-Location native
cargo test --locked --release
if($LASTEXITCODE){throw 'Native tests failed'}
cargo build --locked --release
if($LASTEXITCODE){throw 'Native build failed'}
rustc --edition 2021 apply.rs -O -o "$work\Apply.exe"
if($LASTEXITCODE){throw 'Installer build failed'}
Pop-Location
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::Open("$pwd\Afterdark.zip",'Create')
try {
 foreach($entry in 'AfterdarkWallpapers.exe','Apply.exe','ui/index.html','ui/atomic.js','ui/batch1.js','ui/batch1.json'){
   $inputPath=if($entry -like '*.exe'){"$work\$entry"}else{"$pwd\$entry"}
   [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$inputPath,$entry) | Out-Null
 }
}finally{$zip.Dispose()}
if((Get-Item Afterdark.zip).Length -gt 33554432){throw 'Legacy updater size limit exceeded'}
(Get-FileHash Afterdark.zip -Algorithm SHA256).Hash | Set-Content Afterdark.sha256 -Encoding ascii
$install="$work\Previous installation"
gh release download v1.1.179 -p Afterdark.zip -D "$work"
if($LASTEXITCODE){throw 'Missing previous release'}
[IO.Compression.ZipFile]::ExtractToDirectory("$work\Afterdark.zip",$install)
$prior=(Get-FileHash "$install\AfterdarkWallpapers.exe").Hash
New-Item -ItemType Directory "$install\Wallpapers" | Out-Null
'fixture' | Set-Content "$install\Wallpapers\preserve.txt"
# Run the previous updater's actual local validation logic against the new archive.
$legacy=Get-Content Updates.cs -Raw
$body=$legacy.Substring($legacy.IndexOf(' static void Prepare('))
$body=$body.Substring($body.IndexOf(' using(var sha='),$body.IndexOf(' VerifyOwner();')-$body.IndexOf(' using(var sha='))
$validator="using System; using System.IO; using System.IO.Compression; using System.Security.Cryptography; public class ValidatePackage { public static void Prepare(Version version,string dir,string hash,byte[] payload){ $body } }"
Add-Type -TypeDefinition $validator -ReferencedAssemblies System.IO.Compression,System.Core,System
$env:AFTERDARK_MIGRATION_TEST='1'
# First install the published native application over the legacy fixture.
$previous="$work\published"
gh release download v2.0.0 -p Afterdark.zip -p Afterdark.sha256 -D "$previous"
if($LASTEXITCODE){throw 'Previous native release missing'}
$id=[Guid]::NewGuid().ToString('N')
$stage="$install\update-$id"
[ValidatePackage]::Prepare([Version]'2.0.0',$stage,(Get-Content "$previous\Afterdark.sha256" -Raw).Trim(),[IO.File]::ReadAllBytes("$previous\Afterdark.zip"))
Copy-Item "$stage\Apply.exe" "$stage\ApplyRunner.exe"
$child=Start-Process "$stage\ApplyRunner.exe" -ArgumentList "0 $id" -PassThru
if(!$child.WaitForExit(95000)){throw 'Previous release timed out'}
$child.Refresh()
if($child.ExitCode -ne 0 -or (Get-Content "$install\native-started.txt" -Raw) -ne '2.0.0'){throw 'Previous release startup failed'}
$prior=(Get-FileHash "$install\AfterdarkWallpapers.exe").Hash
foreach($broken in $true,$false){
 $id=[Guid]::NewGuid().ToString('N')
 $stage="$install\update-$id"
 [ValidatePackage]::Prepare([Version]$version,$stage,(Get-Content Afterdark.sha256 -Raw).Trim(),[IO.File]::ReadAllBytes("$pwd\Afterdark.zip"))
 if($broken){'invalid' | Set-Content "$stage\ui\batch1.json"}
 Copy-Item "$stage\Apply.exe" "$stage\ApplyRunner.exe"
 $child=Start-Process "$stage\ApplyRunner.exe" -ArgumentList "0 $id" -PassThru
 if(!$child.WaitForExit(95000)){throw 'Upgrade timed out'}
 $child.Refresh()
 if($broken){
   if($child.ExitCode -eq 0 -or (Get-FileHash "$install\AfterdarkWallpapers.exe").Hash -ne $prior -or !(Test-Path "$install\smoke-error.txt")){throw 'Rollback failed'}
   Remove-Item "$install\smoke-error.txt"
 }else{
   if($child.ExitCode -ne 0){Get-Content "$stage\ApplyRunner.error.txt","$install\smoke-error.txt" -ErrorAction SilentlyContinue;throw 'Native startup failed'}
   if((Get-Content "$install\native-started.txt" -Raw) -ne $version){throw 'Missing startup marker'}
   if((Get-FileHash "$install\AfterdarkWallpapers.exe").Hash -ne (Get-FileHash native/target/release/afterdark-wallpapers.exe).Hash){throw 'Incorrect installed payload'}
 }
 if((Get-Content "$install\Wallpapers\preserve.txt") -ne 'fixture'){throw 'User file changed'}
}
Write-Host "Upgrade from 1.1.179 through 2.0.0 to $version, startup and rollback passed"
