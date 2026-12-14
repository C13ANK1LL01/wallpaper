$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName PresentationCore
$games=[ordered]@{
  '2668510'='Red Dead Redemption'
  '1030830'='Mafia II: Definitive Edition'
  '360430'='Mafia III: Definitive Edition'
  '243470'='Watch Dogs'
  '2239550'='Watch Dogs: Legion'
  '220240'='Far Cry 3'
  '298110'='Far Cry 4'
  '2369390'='Far Cry 6'
  '239140'='Dying Light'
  '534380'='Dying Light 2: Stay Human'
  '1888930'='The Last of Us Part I'
  '2531310'='The Last of Us Part II Remastered'
  '9000001'='Alan Wake 2'
  '1693980'='Dead Space Remake'
  '286690'='Metro 2033 Redux'
}
$manifest=@()
foreach($id in $games.Keys){
  if($id -ne '9000001'){$catalog=Invoke-RestMethod "https://store.steampowered.com/api/appdetails?appids=$id&filters=screenshots&cc=gb&l=english"}
  if($id -eq '9000001'){
    $page=Invoke-WebRequest 'https://www.playstation.com/en-gb/games/alan-wake-2/' -UseBasicParsing -TimeoutSec 30
    $screens=@()
    foreach($m in [regex]::Matches($page.Content,'https://gmedia\.playstation\.com/is/image/SIEPDC/[^"''\s<>?]+')){
      $u=$m.Value
      if($u -match '(?i)alan.wake.*(screen|screenshot)' -and $u -notmatch '(?i)(night.springs|lake.house|logo|hero)'){
        $u+='?fmt=jpg&wid=3840'
        $screens+=@([pscustomobject]@{path_full=$u;path_thumbnail=$u})
      }
    }
  }elseif($id -eq '2239550'){
    $legionHash='34defa8d443c27fd4c925b37841e4d3f8c08895b'
    $legionBase="https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2239550/ss_$legionHash"
    $screens=@([pscustomobject]@{path_full=$legionBase+'.1920x1080.jpg';path_thumbnail=$legionBase+'.600x338.jpg'})
    if($catalog.$id.success){$screens+=@($catalog.$id.data.screenshots)}
    $session=New-Object Microsoft.PowerShell.Commands.WebRequestSession
    foreach($cookie in @('birthtime=0','lastagecheckage=1-January-1980','wants_mature_content=1')){
      $pair=$cookie.Split('=',2)
      $session.Cookies.Add((New-Object System.Net.Cookie($pair[0],$pair[1],'/','store.steampowered.com')))
    }
    $page=Invoke-WebRequest "https://store.steampowered.com/app/2239550/Watch_Dogs_Legion/?curator_clanid=37762973&l=english" -WebSession $session -UseBasicParsing -TimeoutSec 30
    $matchesFound=[regex]::Matches($page.Content,'ss_[a-f0-9]{40}')
    foreach($m in $matchesFound){
      $base="https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2239550/"+$m.Value
      $screens+=@([pscustomobject]@{path_full=$base+'.1920x1080.jpg';path_thumbnail=$base+'.600x338.jpg'})
    }
  }else{
    if(!$catalog.$id.success){throw "Steam screenshots missing for $id"}
    $screens=$catalog.$id.data.screenshots
  }
  $seen=@{}
  $index=0
  foreach($shot in $screens){
    if($index -ge 4){break}
    $url=[string]$shot.path_full
    $thumb=[string]$shot.path_thumbnail
    $uri=[uri]$url
    $tu=[uri]$thumb
    if($id -eq '9000001'){
      if($uri.Scheme -ne 'https' -or $uri.Host -notmatch '^gmedia\.playstation\.com){continue}
    }elseif($uri.Scheme -ne 'https' -or $uri.Host -ne 'shared.akamai.steamstatic.com' -or
       !$uri.AbsolutePath.StartsWith("/store_item_assets/steam/apps/$id/") -or
       !$uri.AbsolutePath.EndsWith('.jpg') -or
       $tu.Scheme -ne 'https' -or $tu.Host -ne $uri.Host -or
       !$tu.AbsolutePath.StartsWith("/store_item_assets/steam/apps/$id/")){continue}
    $dest=Join-Path $env:RUNNER_TEMP "batch-$id-$index.jpg"
    try{
      Invoke-WebRequest $url -UseBasicParsing -OutFile $dest -TimeoutSec 30
      if($id -eq '9000001'){
        $stream=[IO.File]::OpenRead($dest)
        try{
          $decoder=[Windows.Media.Imaging.BitmapDecoder]::Create($stream,[Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,[Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
          $w=$decoder.Frames[0].PixelWidth;$h=$decoder.Frames[0].PixelHeight
        }finally{$stream.Dispose()}
      }else{
        $img=[Drawing.Image]::FromFile($dest)
        try{$w=$img.Width;$h=$img.Height}finally{$img.Dispose()}
      }
      if($w -lt 960 -or $h -lt 540 -or [math]::Abs($w/$h-16.0/9.0) -gt 0.035){continue}
      $digest=(Get-FileHash $dest -Algorithm SHA256).Hash.ToLowerInvariant()
      if($seen.ContainsKey($digest)){continue}
      $seen[$digest]=$true
      $index++
      $manifest+=@{id=-([int]$id*100+$index);name="Screenshot $($index.ToString('00'))";
        game=$games[$id];thumb=$thumb;url=$url;
        sha256=(Get-FileHash $dest -Algorithm SHA256).Hash.ToLowerInvariant();width=$w;height=$h}
      Write-Host "$($games[$id]) Screenshot $index verified: $w x $h"
    }catch{Write-Warning $_.Exception.Message}
  }
  $required=if($id -in @('2239550','1888930','2531310','9000001','1693980','286690')){4}else{2}
  if($index -lt $required){throw "Incomplete verified screenshots for $($games[$id]): $index"}
}
if($manifest.Count -lt 10){throw "Expected at least ten verified Batch 1 screenshots"}
$manifest | ConvertTo-Json -Depth 4 | Set-Content ui/batch1.json -Encoding utf8
$js=[IO.File]::ReadAllText("$pwd\ui\batch1.js").Replace('/*BATCH1_SHOTS*/[]',
  [IO.File]::ReadAllText("$pwd\ui\batch1.json").Trim([char]0xFEFF))
[IO.File]::WriteAllText("$pwd\test-batch1.js",$js)
node --check ui/atomic.js
if($LASTEXITCODE){throw 'Base gallery script failed syntax test'}
node --check test-batch1.js
if($LASTEXITCODE){throw 'Batch 1 gallery script failed syntax test'}
$roundtrip=Get-Content ui/batch1.json -Raw | ConvertFrom-Json
if($roundtrip.Count -ne $manifest.Count){throw "Manifest verification failed"}
Write-Host "Batch 1 verified: $($manifest.Count) screenshots / 15 games"
){continue}
    }elseif($uri.Scheme -ne 'https' -or $uri.Host -ne 'shared.akamai.steamstatic.com' -or
       !$uri.AbsolutePath.StartsWith("/store_item_assets/steam/apps/$id/") -or
       !$uri.AbsolutePath.EndsWith('.jpg') -or
       $tu.Scheme -ne 'https' -or $tu.Host -ne $uri.Host -or
       !$tu.AbsolutePath.StartsWith("/store_item_assets/steam/apps/$id/")){continue}
    $dest=Join-Path $env:RUNNER_TEMP "batch-$id-$index.jpg"
    try{
      Invoke-WebRequest $url -UseBasicParsing -OutFile $dest -TimeoutSec 30
      if($id -eq '9000001'){
        $stream=[IO.File]::OpenRead($dest)
        try{
          $decoder=[Windows.Media.Imaging.BitmapDecoder]::Create($stream,[Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,[Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
          $w=$decoder.Frames[0].PixelWidth;$h=$decoder.Frames[0].PixelHeight
        }finally{$stream.Dispose()}
      }else{
        $img=[Drawing.Image]::FromFile($dest)
        try{$w=$img.Width;$h=$img.Height}finally{$img.Dispose()}
      }
      if($w -lt 960 -or $h -lt 540 -or [math]::Abs($w/$h-16.0/9.0) -gt 0.035){continue}
      $digest=(Get-FileHash $dest -Algorithm SHA256).Hash.ToLowerInvariant()
      if($seen.ContainsKey($digest)){continue}
      $seen[$digest]=$true
      $index++
      $manifest+=@{id=-([int]$id*100+$index);name="Screenshot $($index.ToString('00'))";
        game=$games[$id];thumb=$thumb;url=$url;
        sha256=(Get-FileHash $dest -Algorithm SHA256).Hash.ToLowerInvariant();width=$w;height=$h}
      Write-Host "$($games[$id]) Screenshot $index verified: $w x $h"
    }catch{Write-Warning $_.Exception.Message}
  }
  $required=if($id -in @('2239550','1888930','2531310','9000001','1693980','286690')){4}else{2}
  if($index -lt $required){throw "Incomplete verified screenshots for $($games[$id]): $index"}
}
if($manifest.Count -lt 10){throw "Expected at least ten verified Batch 1 screenshots"}
$manifest | ConvertTo-Json -Depth 4 | Set-Content ui/batch1.json -Encoding utf8
$js=[IO.File]::ReadAllText("$pwd\ui\batch1.js").Replace('/*BATCH1_SHOTS*/[]',
  [IO.File]::ReadAllText("$pwd\ui\batch1.json").Trim([char]0xFEFF))
[IO.File]::WriteAllText("$pwd\test-batch1.js",$js)
node --check ui/atomic.js
if($LASTEXITCODE){throw 'Base gallery script failed syntax test'}
node --check test-batch1.js
if($LASTEXITCODE){throw 'Batch 1 gallery script failed syntax test'}
$roundtrip=Get-Content ui/batch1.json -Raw | ConvertFrom-Json
if($roundtrip.Count -ne $manifest.Count){throw "Manifest verification failed"}
Write-Host "Batch 1 verified: $($manifest.Count) screenshots / 14 games"
