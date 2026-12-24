$ErrorActionPreference='Stop'
$exe=$env:AD_WP_EXE
$icon=$env:AD_WP_ICON
$backup=Join-Path (Split-Path -Parent $icon) 'Shortcut backups'
$desktop=[Environment]::GetFolderPath('DesktopDirectory')
$pins=Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar'
if($env:AD_WP_FIXTURE){
    $desktop=Join-Path $env:AD_WP_FIXTURE 'Desktop'
    $pins=Join-Path $env:AD_WP_FIXTURE 'Pins'
}
$shell=New-Object -ComObject WScript.Shell
function Update-WallpaperLinks {
    foreach($dir in @($desktop,$pins)){
        if(!$dir -or !(Test-Path -LiteralPath $dir)){continue}
        foreach($file in Get-ChildItem -LiteralPath $dir -Filter '*.lnk' -File){
            try {$link=$shell.CreateShortcut($file.FullName)} catch {continue}
            if($link.TargetPath -ne $exe){continue}
            if($link.IconLocation -eq "$icon,0"){continue}
            [void][IO.Directory]::CreateDirectory($backup)
            $copy=Join-Path $backup ([guid]::NewGuid().ToString()+'.lnk')
            Copy-Item -LiteralPath $file.FullName -Destination $copy
            $link.IconLocation="$icon,0"
            $link.Save()
            $check=$shell.CreateShortcut($file.FullName)
            if($check.TargetPath -ne $exe -or $check.IconLocation -notlike '*aurora-205.ico*'){throw 'Shortcut verification failed'}
        }
    }
}
if($env:AD_WP_FIXTURE){
    foreach($dir in @($desktop,$pins)){
        [void][IO.Directory]::CreateDirectory($dir)
        foreach($name in 'wall','other'){
            $test=$shell.CreateShortcut((Join-Path $dir "$name.lnk"))
            $test.TargetPath=if($name -eq 'wall'){$exe}else{"$env:WINDIR\explorer.exe"}
            $test.Arguments='--preserve'
            $test.Save()
        }
    }
}
Update-WallpaperLinks
if($env:AD_WP_FIXTURE){
    foreach($dir in @($desktop,$pins)){
        $a=$shell.CreateShortcut((Join-Path $dir 'wall.lnk'))
        $b=$shell.CreateShortcut((Join-Path $dir 'other.lnk'))
        if($a.IconLocation -notlike '*aurora-205.ico*' -or $a.Arguments -ne '--preserve' -or $b.IconLocation -like '*aurora-205.ico*'){throw 'Unexpected icon or arguments'}
    }
    if(@(Get-ChildItem -LiteralPath $backup).Count -ne 2){throw 'Missing backups'}
}
