param([switch]$BuildOnly)
$ErrorActionPreference='Stop'
$dest=if(Test-Path D:\){'D:\Afterdark Wallpapers'}else{Join-Path $env:LOCALAPPDATA 'Afterdark Wallpapers'}
Write-Host "Installing Afterdark Wallpapers in $dest"
$work=Join-Path $env:TEMP ([guid]::NewGuid().ToString())
New-Item -Type Directory $work -Force | Out-Null
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$v='1.0.2903.40'
Write-Host 'Getting Microsoft WebView2 from NuGet...'
Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$v/microsoft.web.webview2.$v.nupkg" -OutFile "$work\sdk.zip" -UseBasicParsing
Expand-Archive "$work\sdk.zip" "$work\sdk"
Copy-Item "$work\sdk\lib\net462\Microsoft.Web.WebView2.Core.dll","$work\sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll","$work\sdk\runtimes\win-x64\native\WebView2Loader.dll" $work
$compiler="$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $compiler /nologo /target:winexe /platform:x64 /win32icon:icon.ico "/out:$work\AfterdarkWallpapers.exe" "/reference:$work\Microsoft.Web.WebView2.Core.dll" "/reference:$work\Microsoft.Web.WebView2.WinForms.dll" /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.IO.Compression.dll /reference:System.Web.Extensions.dll App.cs Updates.cs Batch1.cs Wallpaper4k.cs ImageEnhancement.cs
if($LASTEXITCODE -ne 0){throw 'Build failed. Please share the compiler message.'}
& $compiler /nologo /target:winexe /platform:x64 "/out:$work\Apply.exe" /reference:System.Windows.Forms.dll Apply.cs
if($LASTEXITCODE -ne 0){throw 'Updater build failed.'}
if($BuildOnly){return}
New-Item -Type Directory $dest -Force | Out-Null
Copy-Item "$work\*.dll","$work\*.exe",'.\ui','.\Wallpapers' -Destination $dest -Recurse -Force
$shell=New-Object -ComObject WScript.Shell
foreach($place in 'Desktop','Programs'){
$shortcut=$shell.CreateShortcut((Join-Path ($shell.SpecialFolders.Item($place)) 'Afterdark Wallpapers.lnk'))
$shortcut.TargetPath="$dest\AfterdarkWallpapers.exe"
$shortcut.WorkingDirectory=$dest
$shortcut.Save()
}
Remove-Item -LiteralPath $work -Recurse -Force
Start-Process "$dest\AfterdarkWallpapers.exe"
