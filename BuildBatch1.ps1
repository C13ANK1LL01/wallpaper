$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$games=[ordered]@{
  '2668510'='Red Dead Redemption'
  '1030830'='Mafia II: Definitive Edition'
  '360430'='Mafia III: Definitive Edition'
  '243470'='Watch Dogs'
  '2239550'='Watch Dogs: Legion'
}
$manifest=@()
foreach($id in $games.Keys){
  $catalog=Invoke-RestMethod "https://store.steampowered.com/api/appdetails?appids=$id&filters=screenshots&cc=gb&l=english"
  if(!$catalog.$id.success){throw "Steam screenshots missing for $id"}
  $index=0
  foreach($shot in $catalog.$id.data.screenshots){
    if($index -ge 4){break}
    $url=[string]$shot.path_full
    $thumb=[string]$shot.path_thumbnail
    $uri=[uri]$url
    $tu=[uri]$thumb
    if($uri.Scheme -ne 'https' -or $uri.Host -ne 'shared.akamai.steamstatic.com' -or
       !$uri.AbsolutePath.StartsWith("/store_item_assets/steam/apps/$id/") -or
       !$uri.AbsolutePath.EndsWith('.jpg') -or
       $tu.Scheme -ne 'https' -or $tu.Host -ne $uri.Host -or
       !$tu.AbsolutePath.StartsWith("/store_item_assets/steam/apps/$id/")){continue}
    $dest=Join-Path $env:RUNNER_TEMP "batch-$id-$index.jpg"
    try{
      Invoke-WebRequest $url -UseBasicParsing -OutFile $dest -TimeoutSec 30
      $img=[Drawing.Image]::FromFile($dest)
      try{$w=$img.Width;$h=$img.Height}finally{$img.Dispose()}
      if($w -lt 960 -or $h -lt 540 -or [math]::Abs($w/$h-16.0/9.0) -gt 0.035){continue}
      $index++
      $manifest+=@{id=-([int]$id*100+$index);name="Screenshot $($index.ToString('00'))";
        game=$games[$id];thumb=$thumb;url=$url;
        sha256=(Get-FileHash $dest -Algorithm SHA256).Hash.ToLowerInvariant();width=$w;height=$h}
      Write-Host "$($games[$id]) Screenshot $index verified: $w x $h"
    }catch{Write-Warning $_.Exception.Message}
  }
  if($index -lt 2){throw "Incomplete verified screenshots for $($games[$id]): $index"}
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
Write-Host "Batch 1 verified: $($manifest.Count) screenshots / 5 games"
