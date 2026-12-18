$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName PresentationCore

# A temporary CDN timeout must not invalidate an otherwise pinned catalogue.
# Download to a partial file, retry only transient failures, and let the original
# URL, SHA-256, preview and 4K rendering checks run unchanged after success.
function Get-BuildImage {
  param([Parameter(Mandatory=$true)][string]$Uri,
        [Parameter(Mandatory=$true)][string]$Destination)
  $partial=$Destination+'.partial'
  for($attempt=1;$attempt -le 3;$attempt++){
    try{
      Remove-Item -LiteralPath $partial -Force -ErrorAction SilentlyContinue
      Invoke-WebRequest -Uri $Uri -UseBasicParsing -OutFile $partial -TimeoutSec 60 -ErrorAction Stop
      if(!(Test-Path -LiteralPath $partial -PathType Leaf) -or (Get-Item -LiteralPath $partial).Length -le 0){
        throw "Empty image response from $Uri"
      }
      Move-Item -LiteralPath $partial -Destination $Destination -Force -ErrorAction Stop
      return
    }catch{
      $status=$null
      if($_.Exception.Response){
        try{$status=[int]$_.Exception.Response.StatusCode}catch{$status=$null}
      }
      if($attempt -eq 3 -or ($status -and $status -ne 408 -and $status -ne 429 -and $status -lt 500)){
        throw
      }
      Write-Warning "Temporary image download failure (attempt $attempt/3): $Uri. Retrying."
      Start-Sleep -Seconds (2*$attempt)
    }finally{
      Remove-Item -LiteralPath $partial -Force -ErrorAction SilentlyContinue
    }
  }
}

$games=[ordered]@{
  '1812450'="Bellwright"
  '440900'="Conan Exiles"
  '221100'="DayZ"
  '1203620'="Enshrouded"
  '768200'="Smalland: Survive the Wilds"
  '495420'="State of Decay 2: Juggernaut Edition"
  '1604030'="V Rising"
  '2457220'="Avowed"
  '1997660'="GreedFall II"
  '962130'="Grounded"
  '2661300'="Grounded 2"
  '1928980'="Nightingale"
  '1371980'="No Rest for the Wicked"
  '1920490'="The Outer Worlds: Spacer's Choice Edition"
  '1154030'="Titan Quest II"
  '2344520'="Diablo IV"
  '1430190'="Killing Floor 3"
  '1971870'="Mortal Kombat 1"
  '976310'="Mortal Kombat 11"
  '973580'="Sniper Ghost Warrior Contracts"
  '1338770'="Sniper Ghost Warrior Contracts 2"
  '544750'="Soulcalibur VI"
  '1164940'="Trepang2"
  '916440'="Anno 1800"
  '2096600'="Crysis 2 Remastered"
  '2096610'="Crysis 3 Remastered"
  '1715130'="Crysis Remastered"
  '2688950'="Planet Coaster 2"
  '1643320'="S.T.A.L.K.E.R. 2: Heart of Chornobyl"
  '1465360'="SnowRunner"
  '835960'="The Talos Principle 2"
  '397540'="Borderlands 3"
  '1285190'="Borderlands 4"
  '1240440'="Halo Infinite"
  '2074920'="The First Descendant"
  '365590'="Tom Clancy's The Division"
  '2221490'="Tom Clancy's The Division 2"
  '1361210'="Warhammer 40,000: Darktide"
  '2183900'="Warhammer 40,000: Space Marine 2"
  '1139900'="Ghostrunner"
  '2144740'="Ghostrunner 2"
  '1325200'="Nioh 2 - Complete Edition"
  '617290'="Remnant: From the Ashes"
  '1029690'="Sniper Elite 5"
  '2169200'="Sniper Elite: Resistance"
  '1172380'="Star Wars Jedi: Fallen Order"
  '1448440'="Wo Long: Fallen Dynasty"
  '1888160'="Armored Core VI: Fires of Rubicon"
  '1903340'="Clair Obscur: Expedition 33"
  '1627720'="Lies of P"
  '1174180'="Red Dead Redemption 2"
  '1282100'="Remnant II"
  '2138710'="Sifu"
  '1449110'="The Outer Worlds 2"
  '2680010'="The First Berserker: Khazan"
  '752590'="A Plague Tale: Innocence"
  '108710'="Alan Wake"
  '474960'="Quantum Break"
  '234140'="Mad Max"
  '307690'="Sleeping Dogs: Definitive Edition"
  '205100'="Dishonored"
  '403640'="Dishonored 2"
  '480490'="Prey"
  '2840770'="Avatar: Frontiers of Pandora"
  '242760'="The Forest"
  '1326470'="Sons of the Forest"
  '489830'="The Elder Scrolls V: Skyrim Special Edition"
  '1293830'="Forza Horizon 4"
  '1551360'="Forza Horizon 5"
  '2440510'="Forza Motorsport"
  '2698940'="The Crew Motorfest"
  '214490'="Alien: Isolation"
  '238320'="Outlast"
  '414700'="Outlast 2"
  '1544020'="The Callisto Protocol"
  '1086940'="Baldur's Gate 3"
  '374320'="Dark Souls III"
  '1245620'="Elden Ring"
  '814380'="Sekiro: Shadows Die Twice"
  '1259420'='Days Gone'
  '1091500'='Cyberpunk 2077'
  '1182900'='A Plague Tale: Requiem'
  '2461850'="Hellblade II: Senua's Saga"
  '3008130'='Dying Light: The Beast'
  '371660'='Far Cry Primal'
  '412020'='Metro Exodus'
  '203160'='Tomb Raider (2013)'
  '552520'='Far Cry 5'
  '1030840'='Mafia: Definitive Edition'
  '356190'='Middle-earth: Shadow of War'
  '447040'='Watch Dogs 2'
  '9000020'='Saints Row (2006)'
  '8190'='Just Cause 2'
  '379430'='Kingdom Come: Deliverance'
  '241930'='Middle-earth: Shadow of Mordor'
  '9480'='Saints Row 2'
  '55230'='Saints Row: The Third'
  '206420'='Saints Row IV: Re-Elected'
  '301910'='Saints Row: Gat out of Hell'
  '2561580'='Horizon Zero Dawn Remastered'
  '2420110'='Horizon Forbidden West'
  '1817070'="Marvel's Spider-Man Remastered"
  '1817190'="Marvel's Spider-Man: Miles Morales"
  '225540'='Just Cause 3'
  '517630'='Just Cause 4'
  '978300'='Saints Row: The Third Remastered'
  '742420'='Saints Row (2022)'
  '9000019'='Minions'
  '9000018'="Assassin's Creed Valhalla: Tombs of the Fallen"
  '9000017'="Assassin's Creed Valhalla: A Fated Encounter"
  '9000016'="Assassin's Creed Odyssey: Those Who Are Treasured"
  '9000015'="Assassin's Creed Brotherhood: The Da Vinci Disappearance"
  '9000014'="Assassin's Creed Valhalla: The Forgotten Saga"
  '9000013'="Assassin's Creed Unity: Dead Kings"
  '9000012'="Assassin's Creed Mirage: Valley of Memory"
  '3362550'="Assassin's Creed Shadows: Claws of Awaji"
  '9000011'="Assassin's Creed Odyssey: Myth and Legend"
  '9000010'="Assassin's Creed Origins: Journey Through Egypt"
  '9000009'="Assassin's Creed Black Flag Resynced: Caribbean Shores"
  '9000008'="Assassin's Creed Brotherhood: Renaissance Rome"
  '9000007'="Assassin's Creed Mirage: Streets of Baghdad"
  '9000006'="Assassin's Creed III Remastered: Across the Frontier"
  '9000005'="Assassin's Creed Chronicles: Russia - Red Silhouettes"
  '9000004'="Assassin's Creed Chronicles: India - Palace Shadows"
  '660080'="Assassin's Creed Origins: Season Pass"
  '937890'="Assassin's Creed Odyssey: Season Pass"
  '407475'="Assassin's Creed Syndicate: London Stories"
  '9000003'="Assassin's Creed Syndicate: Victorian London"
  '2210740'="Assassin's Creed Valhalla: Season Pass"
  '3230650'="Assassin's Creed Mirage: Deluxe Pack"
  '3362570'="Assassin's Creed Shadows: Premium Starter Pack"
  '227132'="Assassin's Creed III: The Tyranny of King Washington"
  '201881'="Assassin's Creed Revelations: Mediterranean Traveler Map Pack"
  '201882'="Assassin's Creed Revelations: The Lost Archive"
  '208491'="Assassin's Creed III: The Hidden Secrets Pack"
  '227129'="Assassin's Creed III: The Battle Hardened Pack"
  '227130'="Assassin's Creed III: The Infamy"
  '227131'="Assassin's Creed III: The Betrayal"
  '452960'="Assassin's Creed Syndicate: The Dreadful Crimes"
  '201877'="Assassin's Creed Revelations: The Ancestors Character Pack"
  '2210142'="Assassin's Creed Valhalla: Wrath of the Druids"
  '2210141'="Assassin's Creed Valhalla: The Siege of Paris"
  '2210140'="Assassin's Creed Valhalla: Dawn of Ragnar$([char]0xF6)k"
  '405080'="Assassin's Creed Syndicate: Jack the Ripper"
  '662350'="Assassin's Creed Origins: The Hidden Ones"
  '662351'="Assassin's Creed Origins: The Curse of the Pharaohs"
  '937891'="Assassin's Creed Odyssey: Legacy of the First Blade"
  '937892'="Assassin's Creed Odyssey: The Fate of Atlantis"
  '2208920'="Assassin's Creed Valhalla"
  '3035570'="Assassin's Creed Mirage"
  '3159330'="Assassin's Creed Shadows"
  '3751950'="Assassin's Creed Black Flag Resynced"
  '359610'="Assassin's Creed Chronicles: India"
  '359600'="Assassin's Creed Chronicles: Russia"
  '289650'="Assassin's Creed Unity"
  '311560'="Assassin's Creed Rogue"
  '368500'="Assassin's Creed Syndicate"
  '354380'="Assassin's Creed Chronicles: China"
  '2215200'='LEGO Batman: Legacy of the Dark Knight'
  '911400'="Assassin's Creed III Remastered"
  '260210'="Assassin's Creed Liberation HD"
  '242050'="Assassin's Creed IV Black Flag"
  '277590'="Assassin's Creed Freedom Cry"
  '15100'="Assassin's Creed"
  '33230'="Assassin's Creed II"
  '48190'="Assassin's Creed Brotherhood"
  '201870'="Assassin's Creed Revelations"
  '498240'='Batman: The Telltale Series'
  '675260'='Batman: The Enemy Within'
  '21000'='LEGO Batman'
  '213330'='LEGO Batman 2'
  '313690'='LEGO Batman 3'
  '35140'='Batman: Arkham Asylum'
  '200260'='Batman: Arkham City'
  '209000'='Batman: Arkham Origins'
  '267490'='Batman: Arkham Origins Blackgate'
  '208650'='Batman: Arkham Knight'
  '1659420'='Uncharted: Legacy of Thieves Collection'
  '391220'='Rise of the Tomb Raider'
  '750920'='Shadow of the Tomb Raider'
  '2358720'='Black Myth: Wukong'
  '990080'='Hogwarts Legacy'
  '1771300'='Kingdom Come: Deliverance II'
  '2677660'='Indiana Jones and the Great Circle'
  '2651280'="Marvel's Spider-Man 2"
  '1238810'='Battlefield V'
  '1517290'='Battlefield 2042'
  '9000001'='Alan Wake 2'
  '1716740'='Starfield'
  '1238840'='Battlefield 1'
  '1238820'='Battlefield 3'
  '1238860'='Battlefield 4'
  '379720'='DOOM (2016)'
  '782330'='DOOM Eternal'
  '3017860'='DOOM: The Dark Ages'
  '1593500'='God of War'
  '2322010'="God of War Ragnar$([char]0xF6)k"
  '292030'='The Witcher 3: Wild Hunt'
  '870780'='Control'
  '1850570'='Death Stranding'
  '1237970'='Titanfall 2'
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
  '1693980'='Dead Space Remake'
  '286690'='Metro 2033 Redux'
  '287390'='Metro: Last Light Redux'
  '2215430'='Ghost of Tsushima'
  '9000002'='Ghost of Yotei'
  '460930'='Ghost Recon Wildlands'
  '2231380'='Ghost Recon Breakpoint'
  '582160'="Assassin's Creed Origins"
  '812140'="Assassin's Creed Odyssey"
}
$newGames=@('359610','359600','582160','812140','289650','311560','368500','354380','2215200','911400','260210','242050','277590','15100','33230','48190','201870','498240','675260','21000','213330','313690','35140','200260','209000','267490','208650','1659420','391220','750920','2358720','990080','1771300','2677660','2651280','9000001','1238810','1517290','1716740','1238840','1238820','1238860','2215430','9000002','379720','782330','3017860','1593500','2322010','292030','870780','1850570','1237970')
# These curated collections have fixed titles and IDs. The full-size originals
# are pinned by SHA256; native 4K sources are preferred when available.
$curatedIds=@('911400','260210','213330','311560','1237970','1238860','1850570','990080','21000','1593500','220240','239140','243470','286690','287390','298110','360430','460930','534380','1030830','1693980','1888930','2231380','2369390','2531310','2668510','292030','379720','391220','750920','782330','870780','1238810','1238820','1238840','1517290','1659420','1716740','1771300','2215430','2322010','2358720','2651280','2677660','3017860','15100','33230','48190','201870','242050','277590','289650','354380','368500','35140','200260','208650','313690','498240','675260','2215200','1812450','440900','221100','1203620','768200','495420','1604030','2457220','1997660','962130','2661300','1928980','1371980','1920490','1154030','2344520','1430190','1971870','976310','973580','1338770','544750','1164940','916440','2096600','2096610','1715130','2688950','1643320','1465360','835960','397540','1285190','1240440','2074920','365590','2221490','1361210','2183900','1139900','2144740','1325200','617290','1029690','2169200','1172380','1448440','1888160','1903340','1627720','1174180','1282100','2138710','1449110','2680010','752590','108710','474960','234140','307690','205100','403640','480490','2840770','242760','1326470','489830','1293830','1551360','2440510','2698940','214490','238320','414700','1544020','1086940','374320','1245620','814380','1259420','1091500','1182900','2461850','3008130','371660','412020','203160','552520','1030840','356190','447040','9000020','8190','379430','241930','9480','55230','206420','301910','2561580','2420110','1817070','1817190','225540','517630','978300','742420','2239550','9000019','9000018','9000017','9000016','9000015','9000014','9000013','9000012','3362550','9000011','9000010','9000009','9000008','9000007','9000006','9000005','9000004','660080','937890','407475','9000003','2210740','3230650','3362570','227132','201881','201882','208491','227129','227130','227131','452960','201877','2210142','2210141','2210140','405080','662350','662351','937891','937892','2208920','3035570','3159330','3751950','359610','359600','582160','812140')
$collectionSources=@{
  '9000011'='937892'
  '9000010'='582160'
  '9000009'='3751950'
  '9000008'='48190'
  '9000003'='368500'
  '9000004'='359610'
  '9000005'='359600'
  '9000006'='911400'
  '9000007'='3035570'
}
$assassins=Get-Content (Join-Path $PSScriptRoot 'catalog/assassins-creed.json') -Raw | ConvertFrom-Json
$movies=Get-Content (Join-Path $PSScriptRoot 'catalog/minions.json') -Raw | ConvertFrom-Json
# Keep the original Watch Dogs: Legion v1.1.131 IDs stable when Steam changes screenshot order.
$legion=Get-Content (Join-Path $PSScriptRoot 'catalog/watch-dogs-legion.json') -Raw | ConvertFrom-Json
# Assign first: Windows PowerShell 5.1 emits a single array object from ConvertFrom-Json.
$openWorld=Get-Content (Join-Path $PSScriptRoot 'catalog/open-world.json') -Raw | ConvertFrom-Json
$playstation=Get-Content (Join-Path $PSScriptRoot 'catalog/playstation.json') -Raw | ConvertFrom-Json
$saints=Get-Content (Join-Path $PSScriptRoot 'catalog/saints-row.json') -Raw | ConvertFrom-Json
$moreGames=Get-Content (Join-Path $PSScriptRoot 'catalog/classic-open-world.json') -Raw | ConvertFrom-Json
$seriesGames=Get-Content (Join-Path $PSScriptRoot 'catalog/series-games.json') -Raw | ConvertFrom-Json
$adventureGames=Get-Content (Join-Path $PSScriptRoot 'catalog/adventure-games.json') -Raw | ConvertFrom-Json
$cinematicGames=Get-Content (Join-Path $PSScriptRoot 'catalog/cinematic-games.json') -Raw | ConvertFrom-Json
$rpgGames=Get-Content (Join-Path $PSScriptRoot 'catalog/rpg-games.json') -Raw | ConvertFrom-Json
$horrorGames=Get-Content (Join-Path $PSScriptRoot 'catalog/horror-games.json') -Raw | ConvertFrom-Json
$racingGames=Get-Content (Join-Path $PSScriptRoot 'catalog/racing-games.json') -Raw | ConvertFrom-Json
$survivalGames=Get-Content (Join-Path $PSScriptRoot 'catalog/survival-games.json') -Raw | ConvertFrom-Json
$actionGames=Get-Content (Join-Path $PSScriptRoot 'catalog/action-games.json') -Raw | ConvertFrom-Json
$nativeGames=Get-Content (Join-Path $PSScriptRoot 'catalog/native-4k-games.json') -Raw | ConvertFrom-Json
$nextGames=Get-Content (Join-Path $PSScriptRoot 'catalog/next-action-games.json') -Raw | ConvertFrom-Json
$shooterGames=Get-Content (Join-Path $PSScriptRoot 'catalog/shooter-games.json') -Raw | ConvertFrom-Json
$sceneryGames=Get-Content (Join-Path $PSScriptRoot 'catalog/scenery-games.json') -Raw | ConvertFrom-Json
$combatGames=Get-Content (Join-Path $PSScriptRoot 'catalog/combat-games.json') -Raw | ConvertFrom-Json
$survivalRpgGames=Get-Content (Join-Path $PSScriptRoot 'catalog/survival-rpg-games.json') -Raw | ConvertFrom-Json
$moreSurvivalGames=Get-Content (Join-Path $PSScriptRoot 'catalog/more-survival-games.json') -Raw | ConvertFrom-Json
$expandedSurvivalGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-survival-games.json') -Raw | ConvertFrom-Json
$expandedCombatGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-combat-scenery-games.json') -Raw | ConvertFrom-Json
$expandedActionGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-action-games.json') -Raw | ConvertFrom-Json
$expandedAdventureGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-adventure-racing-games.json') -Raw | ConvertFrom-Json
$expandedOpenWorldGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-open-world-games.json') -Raw | ConvertFrom-Json
$expandedAssassinsBatman=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-assassins-batman.json') -Raw | ConvertFrom-Json
$expandedLegacyGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-legacy-games.json') -Raw | ConvertFrom-Json
$expandedClassicGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-classic-games.json') -Raw | ConvertFrom-Json
$expandedStorefrontGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-storefront-games.json') -Raw | ConvertFrom-Json
$expandedXboxGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-xbox-games.json') -Raw | ConvertFrom-Json
$expandedFiveGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-five-wallpaper-games.json') -Raw | ConvertFrom-Json
$expandedFollowupGames=Get-Content (Join-Path $PSScriptRoot 'catalog/expanded-followup-games.json') -Raw | ConvertFrom-Json
$curated=@($expandedFollowupGames)+@($expandedFiveGames)+@($expandedXboxGames)+@($expandedStorefrontGames)+@($expandedClassicGames)+@($expandedLegacyGames)+@($expandedAssassinsBatman)+@($expandedOpenWorldGames)+@($expandedAdventureGames)+@($expandedActionGames)+@($expandedCombatGames)+@($expandedSurvivalGames)+@($moreSurvivalGames)+@($survivalRpgGames)+@($combatGames)+@($sceneryGames)+@($shooterGames)+@($nextGames)+@($nativeGames)+@($actionGames)+@($survivalGames)+@($racingGames)+@($horrorGames)+@($rpgGames)+@($cinematicGames)+@($assassins)+@($movies)+@($legion)+@($openWorld)+@($playstation)+@($saints)+@($moreGames)+@($seriesGames)+@($adventureGames)
# Exact source and preview pairs for the v1.1.169 gallery additions.
$gallerySources=@{
  '-27759007'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23946-2670_0001.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23946-2670_0001.jpg')
  '-27759008'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23946-2670_0002.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23946-2670_0002.jpg')
  '-27759009'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23956-2670_0004.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23956-2670_0004.jpg')
  '-27759010'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23956-2670_0006.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23956-2670_0006.jpg')
  '-28965007'=@('https://www.gematsu.com/wp-content/uploads/2015/01/zp-163838_Assassins-Creed-Unity_2015_01-06-15_001.jpg','https://www.gematsu.com/wp-content/uploads/2015/01/zp-163838_Assassins-Creed-Unity_2015_01-06-15_001-480x270.jpg')
  '-28965008'=@('https://www.gematsu.com/wp-content/uploads/2015/01/zp-163837_Assassins-Creed-Unity_2015_01-06-15_003.jpg','https://www.gematsu.com/wp-content/uploads/2015/01/zp-163837_Assassins-Creed-Unity_2015_01-06-15_003-480x270.jpg')
  '-28965009'=@('https://www.gematsu.com/wp-content/uploads/2014/10/zp-42592_Assassins-Creed-Unity_2014_10-06-14_001.jpg','https://www.gematsu.com/wp-content/uploads/2014/10/zp-42592_Assassins-Creed-Unity_2014_10-06-14_001-480x270.jpg')
  '-28965010'=@('https://www.gematsu.com/wp-content/uploads/2014/10/zp-42587_Assassins-Creed-Unity_2014_10-06-14_002.jpg','https://www.gematsu.com/wp-content/uploads/2014/10/zp-42587_Assassins-Creed-Unity_2014_10-06-14_002-480x270.jpg')
  '-35438007'=@('https://www.gematsu.com/wp-content/uploads/2015/03/zp-93327_Assassins-Creed-Chronicles-China_2015_03-31-15_001.jpg','https://www.gematsu.com/wp-content/uploads/2015/03/zp-93327_Assassins-Creed-Chronicles-China_2015_03-31-15_001-480x270.jpg')
  '-35438008'=@('https://www.gematsu.com/wp-content/uploads/2015/03/zp-93324_Assassins-Creed-Chronicles-China_2015_03-31-15_005.jpg','https://www.gematsu.com/wp-content/uploads/2015/03/zp-93324_Assassins-Creed-Chronicles-China_2015_03-31-15_005-480x270.jpg')
  '-35438009'=@('https://www.gematsu.com/wp-content/uploads/2015/03/zp-93323_Assassins-Creed-Chronicles-China_2015_03-31-15_007.jpg','https://www.gematsu.com/wp-content/uploads/2015/03/zp-93323_Assassins-Creed-Chronicles-China_2015_03-31-15_007-480x270.jpg')
  '-35438010'=@('https://www.gematsu.com/wp-content/uploads/2014/09/zp-57857_Assassins-Creed-Chronicles-China_2014_09-22-14_001.jpg','https://www.gematsu.com/wp-content/uploads/2014/09/zp-57857_Assassins-Creed-Chronicles-China_2014_09-22-14_001-480x270.jpg')
  '-97830007'=@('https://www.gematsu.com/wp-content/uploads/2020/04/zp-267736_Saints-Row-The-Third-Remastered_2020_04-06-20_001-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2020/04/zp-267736_Saints-Row-The-Third-Remastered_2020_04-06-20_001-scaled-480x270.jpg')
  '-97830008'=@('https://www.gematsu.com/wp-content/uploads/2020/04/zp-267732_Saints-Row-The-Third-Remastered_2020_04-06-20_003-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2020/04/zp-267732_Saints-Row-The-Third-Remastered_2020_04-06-20_003-scaled-480x270.jpg')
  '-97830009'=@('https://www.gematsu.com/wp-content/uploads/2020/04/zp-267737_Saints-Row-The-Third-Remastered_2020_04-06-20_005-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2020/04/zp-267737_Saints-Row-The-Third-Remastered_2020_04-06-20_005-scaled-480x270.jpg')
  '-97830010'=@('https://www.gematsu.com/wp-content/uploads/2020/04/zp-267734_Saints-Row-The-Third-Remastered_2020_04-06-20_006-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2020/04/zp-267734_Saints-Row-The-Third-Remastered_2020_04-06-20_006-scaled-480x270.jpg')
  '-222149007'=@('https://www.gematsu.com/wp-content/uploads/2018/06/zp-92258_The-Division-2_2018_06-11-18_001-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2018/06/zp-92258_The-Division-2_2018_06-11-18_001-scaled-480x270.jpg')
  '-222149008'=@('https://www.gematsu.com/wp-content/uploads/2018/06/zp-92260_The-Division-2_2018_06-11-18_003-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2018/06/zp-92260_The-Division-2_2018_06-11-18_003-scaled-480x270.jpg')
  '-222149009'=@('https://www.gematsu.com/wp-content/uploads/2018/06/zp-92253_The-Division-2_2018_06-11-18_004-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2018/06/zp-92253_The-Division-2_2018_06-11-18_004-scaled-480x270.jpg')
  '-222149010'=@('https://www.gematsu.com/wp-content/uploads/2018/08/zp-44844_The-Division-2_2018_08-21-18_008-scaled.jpg','https://www.gematsu.com/wp-content/uploads/2018/08/zp-44844_The-Division-2_2018_08-21-18_008-scaled-480x270.jpg')
  '-21333007'=@('https://worthplaying.com/wpimages/l/e/legobatman2/335154.jpg','https://worthplaying.com/wpimages/l/e/legobatman2/335154.jpg')
  '-21333008'=@('https://worthplaying.com/wpimages/l/e/legobatman2/335153.jpg','https://worthplaying.com/wpimages/l/e/legobatman2/335153.jpg')
  '-21333009'=@('https://worthplaying.com/wpimages/l/e/legobatman2/335149.jpg','https://worthplaying.com/wpimages/l/e/legobatman2/335149.jpg')
  '-21333010'=@('https://worthplaying.com/wpimages/l/e/legobatman2/335144.jpg','https://worthplaying.com/wpimages/l/e/legobatman2/335144.jpg')
  '-26021008'=@('https://www.gematsu.com/wp-content/uploads/2014/01/zp-171716_Assassins-Creed-Liberation-HD_2014_01-15-14_002.jpg','https://www.gematsu.com/wp-content/uploads/2014/01/zp-171716_Assassins-Creed-Liberation-HD_2014_01-15-14_002-480x270.jpg')
  '-26021009'=@('https://www.gematsu.com/wp-content/uploads/2014/01/zp-171712_Assassins-Creed-Liberation-HD_2014_01-15-14_004.jpg','https://www.gematsu.com/wp-content/uploads/2014/01/zp-171712_Assassins-Creed-Liberation-HD_2014_01-15-14_004-480x270.jpg')
  '-26021010'=@('https://www.gematsu.com/wp-content/uploads/2014/01/zp-171714_Assassins-Creed-Liberation-HD_2014_01-15-14_005.jpg','https://www.gematsu.com/wp-content/uploads/2014/01/zp-171714_Assassins-Creed-Liberation-HD_2014_01-15-14_005-480x270.jpg')
  '-24205008'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23439-2670_0001.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23439-2670_0001.jpg')
  '-24205009'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23439-2670_0003.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23439-2670_0003.jpg')
  '-24205010'=@('https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23439-2670_0009.jpg','https://images.gamersyde.com/image_assassin_s_creed_iv_black_flag-23439-2670_0009.jpg')
  '-51763008'=@('https://cdn2.unrealengine.com/Diesel/productv2/just-cause-4-reloaded/home/EGS_AvalancheStudios_JustCause4Reloaded_G1A_05-1920x1080-c152fd1213d98fa891fafafe3b6ef1eeb3b405a8.jpg','https://cdn2.unrealengine.com/Diesel/productv2/just-cause-4-reloaded/home/EGS_AvalancheStudios_JustCause4Reloaded_G1A_05-1920x1080-c152fd1213d98fa891fafafe3b6ef1eeb3b405a8.jpg?resize=1&w=640&h=360')
  '-51763009'=@('https://cdn2.unrealengine.com/Diesel/productv2/just-cause-4-reloaded/home/EGS_AvalancheStudios_JustCause4Reloaded_G1A_08-1920x1080-2ef6d7dd09d28377f6af72e007d2dcaf270de8b7.jpg','https://cdn2.unrealengine.com/Diesel/productv2/just-cause-4-reloaded/home/EGS_AvalancheStudios_JustCause4Reloaded_G1A_08-1920x1080-2ef6d7dd09d28377f6af72e007d2dcaf270de8b7.jpg?resize=1&w=640&h=360')
  '-51763010'=@('https://cdn2.unrealengine.com/Diesel/productv2/just-cause-4-reloaded/home/EGS_AvalancheStudios_JustCause4Reloaded_G1A_09-1920x1080-c75075bc0022a03f44a0944d8a1ab92320864435.jpg','https://cdn2.unrealengine.com/Diesel/productv2/just-cause-4-reloaded/home/EGS_AvalancheStudios_JustCause4Reloaded_G1A_09-1920x1080-c75075bc0022a03f44a0944d8a1ab92320864435.jpg?resize=1&w=640&h=360')
  '-244051008'=@('https://www.gematsu.com/wp-content/uploads/2023/06/Forza-Motorsport_2023_06-11-23_006.jpg','https://www.gematsu.com/wp-content/uploads/2023/06/Forza-Motorsport_2023_06-11-23_006-480x270.jpg')
  '-244051009'=@('https://www.gematsu.com/wp-content/uploads/2023/06/Forza-Motorsport_2023_06-11-23_007.jpg','https://www.gematsu.com/wp-content/uploads/2023/06/Forza-Motorsport_2023_06-11-23_007-480x270.jpg')
  '-244051010'=@('https://www.gematsu.com/wp-content/uploads/2023/01/Forza-Motorsport-2023_2023_01-25-23_005.jpg','https://www.gematsu.com/wp-content/uploads/2023/01/Forza-Motorsport-2023_2023_01-25-23_005-480x270.jpg')
  '-36559008'=@('https://images.gamersyde.com/image_tom_clancy_s_the_division-30941-2751_0001.jpg','https://images.gamersyde.com/image_tom_clancy_s_the_division-30941-2751_0001.jpg')
  '-36559009'=@('https://images.gamersyde.com/image_tom_clancy_s_the_division-30941-2751_0004.jpg','https://images.gamersyde.com/image_tom_clancy_s_the_division-30941-2751_0004.jpg')
  '-36559010'=@('https://images.gamersyde.com/image_tom_clancy_s_the_division-30941-2751_0006.jpg','https://images.gamersyde.com/image_tom_clancy_s_the_division-30941-2751_0006.jpg')
  '-124044008'=@('https://www.gematsu.com/wp-content/uploads/2020/07/zp-274002_Halo-Infinite_2020_07-23-20_004.jpg','https://www.gematsu.com/wp-content/uploads/2020/07/zp-274002_Halo-Infinite_2020_07-23-20_004-480x270.jpg')
  '-124044009'=@('https://www.gematsu.com/wp-content/uploads/2020/07/zp-273998_Halo-Infinite_2020_07-23-20_005.jpg','https://www.gematsu.com/wp-content/uploads/2020/07/zp-273998_Halo-Infinite_2020_07-23-20_005-480x270.jpg')
  '-124044010'=@('https://www.gematsu.com/wp-content/uploads/2021/06/Halo-Infinite_2021_06-13-21_004.jpg','https://www.gematsu.com/wp-content/uploads/2021/06/Halo-Infinite_2021_06-13-21_004-480x270.jpg')
  '-58216008'=@('https://www.gematsu.com/wp-content/uploads/2017/06/zp-47112_Assassins-Creed-Origins_2017_06-11-17_003.jpg','https://www.gematsu.com/wp-content/uploads/2017/06/zp-47112_Assassins-Creed-Origins_2017_06-11-17_003-480x270.jpg')
  '-58216009'=@('https://www.gematsu.com/wp-content/uploads/2017/10/zp-120297_Assassins-Creed-Origins_2017_10-10-17_004.jpg','https://www.gematsu.com/wp-content/uploads/2017/10/zp-120297_Assassins-Creed-Origins_2017_10-10-17_004-480x270.jpg')
  '-58216010'=@('https://www.gematsu.com/wp-content/uploads/2017/06/zp-47096_Assassins-Creed-Origins_2017_06-11-17_005.jpg','https://www.gematsu.com/wp-content/uploads/2017/06/zp-47096_Assassins-Creed-Origins_2017_06-11-17_005-480x270.jpg')
  '-22024009'=@('https://www.gematsu.com/wp-content/uploads/2012/10/zp-229478_Far-Cry-3_2012_10-23-12_001.jpg','https://www.gematsu.com/wp-content/uploads/2012/10/zp-229478_Far-Cry-3_2012_10-23-12_001-480x270.jpg')
  '-22024010'=@('https://cdn2.unrealengine.com/Diesel/productv2/far-cry-3/home/FC3_DSV_SCREENSHOT_4-1920x1080-2cdc696be6805db1b56a9a657c10185a50384de3.jpg','https://cdn2.unrealengine.com/Diesel/productv2/far-cry-3/home/FC3_DSV_SCREENSHOT_4-1920x1080-2cdc696be6805db1b56a9a657c10185a50384de3.jpg?resize=1&w=640&h=360')
  '-24347009'=@('https://www.gematsu.com/wp-content/uploads/2014/04/zp-124048_Watch-Dogs_2014_04-23-14_006.jpg','https://www.gematsu.com/wp-content/uploads/2014/04/zp-124048_Watch-Dogs_2014_04-23-14_006-480x270.jpg')
  '-24347010'=@('https://www.gematsu.com/wp-content/uploads/2014/07/zp-124035_Watch-Dogs_2014_07-01-14_001.jpg','https://www.gematsu.com/wp-content/uploads/2014/07/zp-124035_Watch-Dogs_2014_07-01-14_001-480x270.jpg')
  '-28739009'=@('https://cdn2.unrealengine.com/Diesel/product/speedwell/home/MLL-Redux_Screenshot_05-1920x1080-59b629dc22502aa039e565a1771ccb707ee9e134.jpg','https://cdn2.unrealengine.com/Diesel/product/speedwell/home/MLL-Redux_Screenshot_05-1920x1080-59b629dc22502aa039e565a1771ccb707ee9e134.jpg?resize=1&w=640&h=360')
  '-28739010'=@('https://image.api.playstation.com/vulcan/ap/rnd/202610/0908/cb4c63958454dd2d8845a699fd89c6546fdbb349f49607b9.jpg','https://image.api.playstation.com/vulcan/ap/rnd/202610/0908/cb4c63958454dd2d8845a699fd89c6546fdbb349f49607b9.jpg?w=640&h=360')
  '-3514009'=@('https://www.gematsu.com/wp-content/uploads/2009/08/zp-168746_Batman-Arkham-Asylum_2008_09-12-08_03.jpg','https://www.gematsu.com/wp-content/uploads/2009/08/zp-168746_Batman-Arkham-Asylum_2008_09-12-08_03-480x270.jpg')
  '-3514010'=@('https://www.gematsu.com/wp-content/uploads/2009/08/zp-168736_Batman-Arkham-Asylum_2008_09-12-08_04.jpg','https://www.gematsu.com/wp-content/uploads/2009/08/zp-168736_Batman-Arkham-Asylum_2008_09-12-08_04-480x270.jpg')
  '-246185009'=@('https://images.gamersyde.com/image_senua_s_saga_hellblade_ii-45186-4396_0005.jpg','https://images.gamersyde.com/image_senua_s_saga_hellblade_ii-45186-4396_0005.jpg')
  '-246185010'=@('https://images.gamersyde.com/image_hellblade_senua_s_sacrifice-44046-3053_0002.jpg','https://images.gamersyde.com/image_hellblade_senua_s_sacrifice-44046-3053_0002.jpg')
  '-10871009'=@('https://www.gematsu.com/wp-content/uploads/2010/03/zp-142188_Alan-Wake_2010_03-16-10_01.jpg','https://www.gematsu.com/wp-content/uploads/2010/03/zp-142188_Alan-Wake_2010_03-16-10_01-480x270.jpg')
  '-10871010'=@('https://www.gematsu.com/wp-content/uploads/2010/04/zp-142175_Alan-Wake_2010_04-16-10_08.jpg','https://www.gematsu.com/wp-content/uploads/2010/04/zp-142175_Alan-Wake_2010_04-16-10_08-480x270.jpg')
  '-146536009'=@('https://cdn2.unrealengine.com/egs-snowrunner5yearanniversaryedition-saberinteractive-editions-g1a-10-1920x1080-add335803233.jpg','https://cdn2.unrealengine.com/egs-snowrunner5yearanniversaryedition-saberinteractive-editions-g1a-10-1920x1080-add335803233.jpg?resize=1&w=640&h=360')
  '-146536010'=@('https://cdn2.unrealengine.com/egs-snowrunner5yearanniversaryedition-saberinteractive-editions-g1a-08-1920x1080-2cc771b6a117.jpg','https://cdn2.unrealengine.com/egs-snowrunner5yearanniversaryedition-saberinteractive-editions-g1a-08-1920x1080-2cc771b6a117.jpg?resize=1&w=640&h=360')
  '-91140010'=@('https://images.gamersyde.com/image_assassin_s_creed_iii_remastered-40156-4211_0003.jpg','https://images.gamersyde.com/image_assassin_s_creed_iii_remastered-40156-4211_0003.jpg')
  '-123886010'=@('https://www.gematsu.com/wp-content/uploads/2013/08/zp-45652_Battlefield-4_2013_08-20-13_001.jpg','https://www.gematsu.com/wp-content/uploads/2013/08/zp-45652_Battlefield-4_2013_08-20-13_001-480x270.jpg')
  '-123797010'=@('https://www.gematsu.com/wp-content/uploads/2016/10/zp-83693_Titanfall-2_2016_10-24-16_005.jpg','https://www.gematsu.com/wp-content/uploads/2016/10/zp-83693_Titanfall-2_2016_10-24-16_005-480x270.jpg')
  '-31156010'=@('https://www.gematsu.com/wp-content/uploads/2014/09/zp-3580_Assassins-Creed-Rogue_2014_09-02-14_002.jpg','https://www.gematsu.com/wp-content/uploads/2014/09/zp-3580_Assassins-Creed-Rogue_2014_09-02-14_002-480x270.jpg')
  '-29811010'=@('https://www.gematsu.com/wp-content/uploads/2015/02/zp-73668_Far-Cry-4_2015_02-26-15_003.jpg','https://www.gematsu.com/wp-content/uploads/2015/02/zp-73668_Far-Cry-4_2015_02-26-15_003-480x270.jpg')
  '-171674010'=@('https://www.gematsu.com/wp-content/uploads/2024/08/Starfield_2024_08-20-24_001.jpg','https://www.gematsu.com/wp-content/uploads/2024/08/Starfield_2024_08-20-24_001-480x270.jpg')
  '-3323010'=@('https://www.gematsu.com/wp-content/uploads/2010/07/zp-1546_Assassins-Creed-Brotherhood_2010_07-23-10_05.jpg','https://www.gematsu.com/wp-content/uploads/2010/07/zp-1546_Assassins-Creed-Brotherhood_2010_07-23-10_05-480x270.jpg')
  '-20187010'=@('https://www.gematsu.com/wp-content/uploads/2011/10/zp-138016_Assassins-Creed-Revelations_2011_10-11-11_002.jpg','https://www.gematsu.com/wp-content/uploads/2011/10/zp-138016_Assassins-Creed-Revelations_2011_10-11-11_002-480x270.jpg')
  '-35619010'=@('https://images.gamersyde.com/image_la_terre_du_milieu_l_ombre_de_la_guerre-35872-3806_0003.jpg','https://images.gamersyde.com/image_la_terre_du_milieu_l_ombre_de_la_guerre-35872-3806_0003.jpg')
  '-103084010'=@('https://www.gematsu.com/wp-content/uploads/2020/09/zp-276865_Mafia-Definitive-Edition_2020_09-03-20_001.jpg','https://www.gematsu.com/wp-content/uploads/2020/09/zp-276865_Mafia-Definitive-Edition_2020_09-03-20_001-480x270.jpg')
  '-132647010'=@('https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1326470/ss_6f0f7bfcdbc556142b42c9b1411dd28a64d45623.1920x1080.jpg?t=1708624856','https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1326470/ss_6f0f7bfcdbc556142b42c9b1411dd28a64d45623.600x338.jpg?t=1708624856')
  '-91644010'=@('https://cdn2.unrealengine.com/Diesel/product/oregano/home/Anno1800_Gamescom2018_Screenshot_AI_Island_1440x2560-2560x1440-d6d7b78bdb415f3938b41393b2d277db732a0ddc.jpg','https://cdn2.unrealengine.com/Diesel/product/oregano/home/Anno1800_Gamescom2018_Screenshot_AI_Island_1440x2560-2560x1440-d6d7b78bdb415f3938b41393b2d277db732a0ddc.jpg?resize=1&w=640&h=360')
  '-97358010'=@('https://image.api.playstation.com/vulcan/img/cfn/11307OKHOkFCuhuWdCftMl41AvdJmhdvlRuvs_pJVB1S_q4kJQ98EJMqFb_y8NwyKUuWdMNp7tpqFZdrOG1qwr5rs40D5Mnw.jpg','https://image.api.playstation.com/vulcan/img/cfn/11307OKHOkFCuhuWdCftMl41AvdJmhdvlRuvs_pJVB1S_q4kJQ98EJMqFb_y8NwyKUuWdMNp7tpqFZdrOG1qwr5rs40D5Mnw.jpg?w=640&h=360')
  '-199766010'=@('https://www.gematsu.com/wp-content/uploads/2024/02/GreedFall-II-The-Dying-World_2024_02-29-24_002.jpg','https://www.gematsu.com/wp-content/uploads/2024/02/GreedFall-II-The-Dying-World_2024_02-29-24_002-480x270.jpg')
  '-192049010'=@('https://image.api.playstation.com/vulcan/ap/rnd/202208/3117/DlXVNQlhFyuWbQnA9zBHrc8r.jpg','https://image.api.playstation.com/vulcan/ap/rnd/202208/3117/DlXVNQlhFyuWbQnA9zBHrc8r.jpg?w=640&h=360')
  '-323065007'=@('https://www.gamerguides.com/assets/media/17/315/acmirage_prince_of_persia_dlc-1ea4200a.jpg','https://www.gamerguides.com/images/markup-img-half/17/315/acmirage_prince_of_persia_dlc-1ea4200a.jpg.jpeg')
  '-323065008'=@('https://www.gematsu.com/wp-content/uploads/2023/06/Assassins-Creed-Mirage_2023_06-12-23_004.jpg','https://www.gematsu.com/wp-content/uploads/2023/06/Assassins-Creed-Mirage_2023_06-12-23_004-480x270.jpg')
  '-323065009'=@('https://www.gematsu.com/wp-content/uploads/2023/06/Assassins-Creed-Mirage_2023_06-12-23_005.jpg','https://www.gematsu.com/wp-content/uploads/2023/06/Assassins-Creed-Mirage_2023_06-12-23_005-480x270.jpg')
  '-323065010'=@('https://www.gematsu.com/wp-content/uploads/2023/06/Assassins-Creed-Mirage_2023_06-12-23_008.jpg','https://www.gematsu.com/wp-content/uploads/2023/06/Assassins-Creed-Mirage_2023_06-12-23_008-480x270.jpg')
  '-93789009'=@('https://images.gamersyde.com/image_assassin_s_creed_odyssey-40706-4079_0004.jpg','https://images.gamersyde.com/image_assassin_s_creed_odyssey-40706-4079_0004.jpg')
  '-93789010'=@('https://images.gamersyde.com/image_assassin_s_creed_odyssey-40706-4079_0005.jpg','https://images.gamersyde.com/image_assassin_s_creed_odyssey-40706-4079_0005.jpg')
  '-20849109'=@('https://www.gematsu.com/wp-content/uploads/2012/09/zp-140361_Assassins-Creed-III_2012_09-24-12_002.jpg','https://www.gematsu.com/wp-content/uploads/2012/09/zp-140361_Assassins-Creed-III_2012_09-24-12_002-480x270.jpg')
  '-20849110'=@('https://www.gematsu.com/wp-content/uploads/2012/09/zp-140356_Assassins-Creed-III_2012_09-24-12_004.jpg','https://www.gematsu.com/wp-content/uploads/2012/09/zp-140356_Assassins-Creed-III_2012_09-24-12_004-480x270.jpg')
  '-171513008'=@('https://www.crysis.com/_nuxt/img/2c8c96d-3840.jpg','https://www.crysis.com/_nuxt/img/bf55ef5-960.jpg')
  '-171513009'=@('https://www.crysis.com/_nuxt/img/5ad4060-3840.jpg','https://www.crysis.com/_nuxt/img/965bbe1-960.jpg')
  '-171513010'=@('https://www.crysis.com/_nuxt/img/88dbeab-3840.jpg','https://www.crysis.com/_nuxt/img/aecf1c6-960.jpg')
}
$curatedCounts=@{
  '2420110'=10
  '379430'=10
  '2561580'=10
  '2210740'=10
  '937890'=10
  '208491'=10
  '3230650'=10

  '260210'=10
  '911400'=10
  '359600'=6
  '1238860'=10
  '1237970'=10
  '582160'=10
  '474960'=10
  '447040'=10
  '311560'=10
  '213330'=10
  '617290'=10
  '990080'=10
  '1850570'=10
  '3035570'=10
  '2208920'=10
  '2074920'=10
  '1593500'=10
  '1174180'=10
  '814380'=10
  '21000'=10
  '220240'=10
  '239140'=10
  '243470'=10
  '286690'=10
  '287390'=10
  '298110'=10
  '360430'=10
  '460930'=5
  '534380'=10
  '1030830'=10
  '1693980'=10
  '1888930'=10
  '2231380'=10
  '2369390'=10
  '2531310'=10
  '2668510'=10
  '292030'=10
  '379720'=10
  '391220'=10
  '750920'=10
  '782330'=10
  '870780'=10
  '1238810'=10
  '1238820'=10
  '1238840'=10
  '1517290'=10
  '1659420'=10
  '1716740'=10
  '1771300'=10
  '2215430'=10
  '2322010'=10
  '2358720'=10
  '2651280'=10
  '2677660'=10
  '3017860'=10
  '15100'=10
  '33230'=10
  '35140'=10
  '48190'=10
  '200260'=10
  '201870'=10
  '208650'=10
  '242050'=10
  '277590'=10
  '289650'=10
  '313690'=10
  '354380'=10
  '359610'=10
  '368500'=10
  '498240'=10
  '675260'=10
  '812140'=10
  '2215200'=10
  '3159330'=10
  '3751950'=10
  '8190'=10
  '9480'=10
  '55230'=10
  '203160'=10
  '206420'=10
  '225540'=10
  '301910'=10
  '356190'=10
  '371660'=10
  '412020'=10
  '517630'=10
  '552520'=10
  '742420'=10
  '978300'=10
  '1030840'=10
  '1091500'=10
  '1182900'=10
  '1259420'=10
  '1817070'=10
  '1817190'=10
  '2461850'=10
  '3008130'=10
  '108710'=10
  '205100'=10
  '214490'=10
  '234140'=10
  '238320'=10
  '242760'=10
  '307690'=10
  '374320'=10
  '403640'=10
  '414700'=10
  '480490'=10
  '489830'=10
  '752590'=10
  '1086940'=10
  '1245620'=10
  '1293830'=10
  '1326470'=10
  '1544020'=10
  '1551360'=10
  '2440510'=10
  '2698940'=10
  '2840770'=10
  '365590'=10
  '397540'=10
  '1029690'=10
  '1139900'=10
  '1172380'=10
  '1240440'=10
  '1282100'=10
  '1285190'=10
  '1325200'=10
  '1361210'=10
  '1448440'=10
  '1449110'=10
  '1627720'=10
  '1888160'=10
  '1903340'=10
  '2138710'=10
  '2144740'=10
  '2169200'=10
  '2183900'=10
  '2221490'=10
  '2680010'=10
  '544750'=10
  '835960'=10
  '916440'=10
  '973580'=10
  '976310'=10
  '1164940'=10
  '1338770'=10
  '1430190'=10
  '1465360'=10
  '1643320'=10
  '1715130'=10
  '1971870'=10
  '2096600'=10
  '2096610'=10
  '2344520'=10
  '2688950'=10
  '2239550'=10
  '221100'=10
  '440900'=10
  '495420'=10
  '768200'=10
  '962130'=10
  '1154030'=10
  '1203620'=10
  '1371980'=10
  '1604030'=10
  '1812450'=10
  '1920490'=10
  '1928980'=10
  '1997660'=10
  '2457220'=10
  '2661300'=10
}
$expectedCurated=0
foreach($curatedId in $curatedIds){
  $expectedCurated+= $(if($curatedCounts.ContainsKey($curatedId)){$curatedCounts[$curatedId]}else{5})
}
if($curated.Count -ne $expectedCurated -or @($curated | Group-Object id | Where-Object Count -ne 1).Count -ne 0 -or
   @($curated | Group-Object sha256 | Where-Object Count -ne 1).Count -ne 0){throw "Invalid curated wallpaper catalog"}
if(-not ('Wallpaper4k' -as [type])){
  Add-Type -Path (Join-Path $PSScriptRoot 'Wallpaper4k.cs') -ReferencedAssemblies System.Drawing,System.Core
}
$manifest=@()
foreach($id in $games.Keys){
  if($id -in $curatedIds){
    $rows=@($curated | Where-Object game -eq $games[$id] | Sort-Object name)
    $required=if($curatedCounts.ContainsKey($id)){$curatedCounts[$id]}else{5}
    if($rows.Count -ne $required -or @($rows | Group-Object name | Where-Object Count -ne 1).Count -ne 0){
      throw "Expected $required uniquely titled wallpapers for $($games[$id])"
    }
    $validIds=1..$required | ForEach-Object {-([int]$id*100+$_)}
    foreach($row in $rows){
      # Pin cross-collection scenes to their original Steam app.
      $sourceId=switch ([string]$row.id){
        '-22713205' {'227130'}
        '-93789005' {'937892'}
        '-40747503' {'405080'}
        '-40747504' {'405080'}
        '-40747505' {'368500'}
        '-900001002' {'662350'}
        '-900001003' {'662350'}
        '-900001103' {'937891'}
        '-900001104' {'812140'}
        default {if($collectionSources.ContainsKey($id)){$collectionSources[$id]}else{$id}}
      }
      # Steam serves the Origins expansions one scanline short of 1080p.
      $shortFrame=$id -in @('662350','662351','660080') -and $row.width -eq 1920 -and $row.height -eq 1079
      # Keep exact publisher dimensions for the older DLC screenshots.
      $legacyHD=$sourceId -in @('227130','201877','201881','201882','48190','9000015','206420','8190') -and $row.width -eq 1280 -and $row.height -eq 720
      $legacyPromo=$id -eq '9000018' -and $row.width -eq 960 -and $row.height -eq 540
      $syndicateFrame=$sourceId -eq "368500" -and $row.width -eq 1904 -and $row.height -eq 1042
      $wideOriginal=$sourceId -in @('227131','227132','662350') -and $row.width -eq 5000 -and $row.height -eq 2812
      $battleHardened=$id -eq '227129' -and $row.width -eq 2500 -and $row.height -eq 1406
      # Two publisher-supplied Saints Row 2 images are rounded by less than one pixel from exact 16:9.
      $saintsFrame=$id -eq '9480' -and (($row.width -eq 4588 -and $row.height -eq 2581) -or
        ($row.width -eq 4564 -and $row.height -eq 2567))
      # Preserve the press-kit fortress image, which is one scanline taller than 4K.
      $mordorFrame=$id -eq '356190' -and $row.id -eq -35619004 -and $row.width -eq 3840 -and $row.height -eq 2161
      # Preserve only the exact publisher dimensions of these older horror originals.
      $horrorFrame=($id -eq '214490' -and (($row.width -eq 4000 -and $row.height -eq 2259) -or ($row.width -eq 3961 -and $row.height -eq 2259))) -or
        ($id -eq '238320' -and (($row.width -eq 1920 -and $row.height -eq 1200) -or ($row.width -eq 2560 -and $row.height -eq 1600)))
      # Preserve the original cinematic aspect ratio of the four Mad Max publisher frames.
      $madMaxFrame=$id -eq '234140' -and $row.width -eq 1920 -and $row.height -eq 1012
      # Preserve the exact aspect ratio of the studio's original Minions frames.
      $movieFrame=$id -eq '9000019' -and (($row.width -eq 1266 -and $row.height -eq 720) -or
        ($row.width -eq 3550 -and $row.height -eq 1920))
      # Selected publisher frames have slightly different original aspect ratios; retain and verify exact dimensions.
      $expandedFrame=($row.id -eq -209661006 -and $row.width -eq 3140 -and $row.height -eq 1788) -or ($row.id -eq -234452008 -and $row.width -eq 2434 -and $row.height -eq 1369) -or ($row.id -eq -162772009 -and $row.width -eq 6724 -and $row.height -eq 3784) -or ($row.id -eq -21449006 -and $row.width -eq 3961 -and $row.height -eq 2259) -or ($row.id -eq -40364007 -and $row.width -eq 3200 -and $row.height -eq 1801) -or ($row.id -eq -23414006 -and $row.width -eq 4096 -and $row.height -eq 2160) -or ($row.id -eq -23832008 -and $row.width -eq 1920 -and $row.height -eq 1200) -or ($row.id -eq -23832009 -and $row.width -eq 2449 -and $row.height -eq 1531) -or ($row.id -eq -23832007 -and $row.width -eq 2560 -and $row.height -eq 1600) -or ($row.id -eq -23832010 -and $row.width -eq 1920 -and $row.height -eq 1200) -or ($row.id -eq -23832006 -and $row.width -eq 2560 -and $row.height -eq 1600) -or ($row.id -eq -41470007 -and $row.width -eq 4096 -and $row.height -eq 2076) -or ($row.id -eq -154402007 -and $row.width -eq 2382 -and $row.height -eq 1288) -or ($row.id -eq -819009 -and $row.width -eq 1284 -and $row.height -eq 722) -or ($row.id -eq -819010 -and $row.width -eq 1284 -and $row.height -eq 722) -or ($row.id -eq -948006 -and $row.width -eq 4204 -and $row.height -eq 2365) -or ($row.id -eq -948008 -and $row.width -eq 4274 -and $row.height -eq 2404) -or ($row.id -eq -30191008 -and $row.width -eq 1920 -and $row.height -eq 1200) -or ($row.id -eq -30191007 -and $row.width -eq 1920 -and $row.height -eq 1200) -or ($row.id -eq -30191010 -and $row.width -eq 7680 -and $row.height -eq 4800) -or ($row.id -eq -20316010 -and $row.width -eq 2500 -and $row.height -eq 1406) -or ($row.id -eq -20316008 -and $row.width -eq 2500 -and $row.height -eq 1406) -or ($row.id -eq -20316006 -and $row.width -eq 2500 -and $row.height -eq 1406) -or ($row.id -eq -20316009 -and $row.width -eq 2500 -and $row.height -eq 1406) -or ($row.id -eq -4819006 -and $row.width -eq 1280 -and $row.height -eq 721) -or ($row.id -eq -4819008 -and $row.width -eq 1280 -and $row.height -eq 700) -or ($row.id -eq -4819007 -and $row.width -eq 1280 -and $row.height -eq 700) -or ($row.id -eq -35438006 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -20187006 -and $row.width -eq 1289 -and $row.height -eq 930) -or ($row.id -eq -36850006 -and $row.width -eq 1904 -and $row.height -eq 1042) -or ($row.id -eq -28965006 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -20865009 -and $row.width -eq 1703 -and $row.height -eq 826) -or ($row.id -eq -20865010 -and $row.width -eq 1660 -and $row.height -eq 820) -or ($row.id -eq -20187003 -and $row.width -eq 1920 -and $row.height -eq 1079) -or ($row.id -eq -28965001 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -28965003 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -28965004 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -28965005 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -28965002 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -35438004 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -35438002 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -35438003 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -35438001 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -35438005 -and $row.width -eq 5000 -and $row.height -eq 2812) -or ($row.id -eq -37972006 -and $row.width -eq 1920 -and $row.height -eq 1051) -or ($row.id -eq -78233006 -and $row.width -eq 1920 -and $row.height -eq 1090) -or ($row.id -eq -177130009 -and $row.width -eq 2901 -and $row.height -eq 1632) -or ($row.id -eq -177130010 -and $row.width -eq 2900 -and $row.height -eq 1631) -or ($row.id -eq -24347002 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -24347004 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -24347003 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -24347008 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -2100004 -and $row.width -eq 1100 -and $row.height -eq 619) -or ($row.id -eq -2100005 -and $row.width -eq 1225 -and $row.height -eq 689) -or ($row.id -eq -20642008 -and $row.width -eq 1920 -and $row.height -eq 1079) -or ($row.id -eq -21449008 -and $row.width -eq 1912 -and $row.height -eq 1080) -or ($row.id -eq -185057010 -and $row.width -eq 2560 -and $row.height -eq 1366) -or ($row.id -eq -21333005 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333001 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333003 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333002 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333004 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -31156002 -and $row.width -eq 1576 -and $row.height -eq 886) -or ($row.id -eq -209661009 -and $row.width -eq 3820 -and $row.height -eq 2160) -or ($row.id -eq -209661010 -and $row.width -eq 3820 -and $row.height -eq 2160) -or ($row.id -eq -26021005 -and $row.width -eq 1512 -and $row.height -eq 920) -or ($row.id -eq -26021001 -and $row.width -eq 1631 -and $row.height -eq 955) -or ($row.id -eq -26021004 -and $row.width -eq 1512 -and $row.height -eq 920) -or ($row.id -eq -26021003 -and $row.width -eq 1631 -and $row.height -eq 955) -or ($row.id -eq -26021002 -and $row.width -eq 1631 -and $row.height -eq 955)
      # Pin the exact dimensions of legacy HD originals; upscale only at export.
      $expandedLowRes=($row.id -in @(-35438010,-21333007,-21333008,-21333009,-21333010) -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -in @(-10871009,-10871010) -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -in @(-3323010,-20187010) -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -819008 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -819007 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -819006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -819009 -and $row.width -eq 1284 -and $row.height -eq 722) -or ($row.id -eq -819010 -and $row.width -eq 1284 -and $row.height -eq 722) -or ($row.id -eq -35619006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -35619007 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -35619008 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20642006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -1510006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -4819006 -and $row.width -eq 1280 -and $row.height -eq 721) -or ($row.id -eq -4819008 -and $row.width -eq 1280 -and $row.height -eq 700) -or ($row.id -eq -4819007 -and $row.width -eq 1280 -and $row.height -eq 700) -or ($row.id -eq -27759006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323007 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323008 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20187006 -and $row.width -eq 1289 -and $row.height -eq 930) -or ($row.id -eq -36850006 -and $row.width -eq 1904 -and $row.height -eq 1042) -or ($row.id -eq -3514006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514007 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514008 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026007 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026009 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026010 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026006 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026008 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20865009 -and $row.width -eq 1703 -and $row.height -eq 826) -or ($row.id -eq -20865010 -and $row.width -eq 1660 -and $row.height -eq 820) -or ($row.id -eq -1510003 -and $row.width -eq 1680 -and $row.height -eq 945) -or ($row.id -eq -1510002 -and $row.width -eq 1680 -and $row.height -eq 945) -or ($row.id -eq -1510001 -and $row.width -eq 1680 -and $row.height -eq 945) -or ($row.id -eq -1510004 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -1510005 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323005 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323001 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323003 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323004 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3323002 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -4819005 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -4819003 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -4819001 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -4819004 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -4819002 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20187001 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20187004 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20187005 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20187002 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514005 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514003 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514002 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514001 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -3514004 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026003 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026005 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026001 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026002 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -20026004 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -24347002 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -24347004 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -24347003 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -24347008 -and $row.width -eq 1918 -and $row.height -eq 1079) -or ($row.id -eq -2100004 -and $row.width -eq 1100 -and $row.height -eq 619) -or ($row.id -eq -2100005 -and $row.width -eq 1225 -and $row.height -eq 689) -or ($row.id -eq -2100003 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -2100001 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -2100002 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -21449008 -and $row.width -eq 1912 -and $row.height -eq 1080) -or ($row.id -eq -48983009 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -48983010 -and $row.width -eq 1280 -and $row.height -eq 720) -or ($row.id -eq -21333005 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333001 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333003 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333002 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -21333004 -and $row.width -eq 1000 -and $row.height -eq 562) -or ($row.id -eq -31156002 -and $row.width -eq 1576 -and $row.height -eq 886) -or ($row.id -eq -26021005 -and $row.width -eq 1512 -and $row.height -eq 920) -or ($row.id -eq -26021001 -and $row.width -eq 1631 -and $row.height -eq 955) -or ($row.id -eq -26021004 -and $row.width -eq 1512 -and $row.height -eq 920) -or ($row.id -eq -26021003 -and $row.width -eq 1631 -and $row.height -eq 955) -or ($row.id -eq -26021002 -and $row.width -eq 1631 -and $row.height -eq 955)
      if($row.id -notin $validIds -or [string]::IsNullOrWhiteSpace($row.name) -or
         $row.sha256 -notmatch '^[a-f0-9]{64}$' -or (!$expandedLowRes -and !$legacyHD -and !$legacyPromo -and !$movieFrame -and !$syndicateFrame -and $row.width -lt 1920) -or
         (!$expandedFrame -and !$shortFrame -and !$horrorFrame -and !$madMaxFrame -and !$movieFrame -and !$syndicateFrame -and !$wideOriginal -and !$battleHardened -and !$saintsFrame -and !$mordorFrame -and $row.width*9 -ne $row.height*16)){throw "Invalid pinned wallpaper $($row.name)"}
      # The Gematsu archive has two observed JPEG encodings of the same publisher frame.
      if($row.alternateSha256 -and (($id -ne '9000015' -and $row.id -notin @(-28965007,-28965010,-35438010,-97830007,-97830010,-222149007,-222149008,-222149009,-222149010,-26021008,-26021009,-26021010,-244051008,-244051009,-244051010,-58216008,-58216009,-58216010,-22024009,-24347009,-24347010,-123886010,-29811010,-171674010,-20187010,-103084010,-199766010,-20849109,-20849110)) -or $row.alternateSha256 -cnotmatch '^[a-f0-9]{64}$' -or
         $row.alternateSha256 -eq $row.sha256 -or @($curated | Where-Object sha256 -eq $row.alternateSha256).Count -ne 0 -or
         @($curated | Where-Object alternateSha256 -eq $row.alternateSha256).Count -ne 1)){
        throw "Invalid alternate JPEG checksum for $($row.name)"
      }
      $pair=$gallerySources[[string]$row.id]
      $galleryImage=$null -ne $pair -and $row.url -ceq $pair[0] -and $row.thumb -ceq $pair[1]
      foreach($address in @($row.url,$row.thumb)){
        $uri=[uri]$address
        # Only permit the known image paths for each DLC source.
        $steamImage=$uri.Host -in @('shared.akamai.steamstatic.com','cdn.akamai.steamstatic.com','cdn.cloudflare.steamstatic.com','shared.fastly.steamstatic.com') -and
          $uri.AbsolutePath -match "^/(store_item_assets/steam/)?apps/$sourceId/" -and $uri.AbsolutePath.EndsWith('.jpg')
        $publisherImage=$id -in @('9000012','9000014','9000018') -and $uri.Host -eq 'staticctf.ubisoft.com' -and
          $uri.AbsolutePath -cmatch '^/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/[A-Za-z0-9]+/[a-f0-9]{32}/[A-Za-z0-9_.-]+\.jpg$'
        $pressImage=$id -in @('3362550','9000012','9000013') -and $uri.Host -eq 'images.igdb.com' -and
          $uri.AbsolutePath -cmatch '^/igdb/image/upload/t_(original|screenshot_med)/[a-z0-9]+\.png$'
        # Only the five verified Shadow of War press-kit screenshots and their previews.
        $mordorImage=$id -eq '356190' -and $uri.Host -eq 'images.igdb.com' -and
          $uri.AbsolutePath -cmatch '^/igdb/image/upload/t_(original|screenshot_med)/(ijgi6z59kd9vxtb1djrt|bzhreqzciyaheoourok7|fr8s79zejqtqp4sfjblt|fledxgtnwiyqramipjq6|b2b97ug48cknkvdlt96w)\.png$' -and $uri.Query -eq ''
        $reviewImage=$id -eq '9000014' -and $uri.Host -eq 'cdn.mos.cms.futurecdn.net' -and
          $uri.AbsolutePath -cin @('/3fWeTihSFwiVcZoXWaz8K9.jpg','/3fWeTihSFwiVcZoXWaz8K9-650-80.jpg')
        $archiveImage=$id -eq '9000015' -and $uri.Host -eq 'www.gematsu.com' -and
          $uri.AbsolutePath -cmatch '^/wp-content/uploads/2011/(02|03)/zp-[0-9]+_Assassins-Creed-Brotherhood_2011_[0-9-]+_[0-9]+\.jpg$'
        $artistImage=$id -in @('9000016','9000017') -and $uri.Host -eq 'cdn.artstation.com' -and
          $uri.AbsolutePath -cmatch '^/magazine/uploads/2021/12/[a-z0-9_.-]+\.jpg$'
        $guideImage=$id -eq '9000018' -and $uri.Host -eq 'www.gamerguides.com' -and
          $uri.AbsolutePath -cmatch '^/assets/media/17/215/ACValhalla_(Boudicca|Venutius)_Tomb_Chapter\.jpg$'
        $movieArt=$id -eq '9000019' -and $uri.Host -eq 'images.contentstack.io' -and
          $uri.AbsolutePath -cmatch '^/v3/assets/blt13adb7e2033fcee5/blt[a-f0-9]{16}/[a-f0-9]{24}/Minions(TheRiseOfGru)?_keyart_mobile_3840x2160\.jpg$' -and
          $uri.Query -cin @('','?width=768')
        $movieStill=$id -eq '9000019' -and $uri.Host -eq 'www.illumination.com' -and
          $uri.AbsolutePath -cmatch '^/wp-content/uploads/2019/11/Minions_(Gallery2|Gallery_4|Images_05)\.png$' -and $uri.Query -eq ''
        # Permit only the three curated full-frame PlayStation press images and their previews.
        $horizonImage=$id -eq '2420110' -and $uri.Host -eq 'gmedia.playstation.com' -and
          $uri.AbsolutePath -cmatch '^/is/image/SIEPDC/horizon-forbidden-west-screenshot-(09-en-14sept22|16-en-02feb22|18-en-02feb22)$' -and
          $uri.Query -cin @('?fmt=jpg&wid=3840','?fmt=jpg&wid=600')
        # The original Saints Row has no Steam storefront; pin its five Xbox screenshots.
        $xboxImage=$id -eq '9000020' -and $uri.Host -eq 'store-images.s-microsoft.com' -and
          $uri.AbsolutePath -cmatch '^/image/apps\.(39254\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.21435598\-46a2\-47ee\-b069\-cebbe060aad6|61829\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.aab5639d\-5b93\-4395\-872d\-66f9e517007a|26363\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.153e4bef\-c6fd\-4de6\-af51\-35e76d0d97f3|7624\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.1ef86d21\-30f1\-4110\-ba12\-c9075a5a0994|21087\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.d1cdccf6\-1e45\-4629\-bbfb\-e0e50e28c9f8)$' -and $uri.Query -cin @('','?w=600')
        # Exact selected GOG publisher screenshot IDs; preserve their original JPEGs and matching thumbnail paths.
        $gogImage=$row.id -in @(-171513007,-118290010,-2100006,-2100007,-2100008,-2100009,-2100010,-20642007,-20642008,-20642009,-20642010,-21449008) -and $uri.Host -eq 'images.gog-statics.com' -and
          $uri.Query -eq '' -and $uri.AbsolutePath -cmatch '^/[a-f0-9]{64}(_product_card_v2_thumbnail_542)?\.jpg$' -and
          $row.thumb -ceq $row.url.Replace('.jpg','_product_card_v2_thumbnail_542.jpg')
        # Verified PlayStation gallery originals and matching 600px previews.
        $storefrontPsImage=$row.id -in @(-256158008,-256158009,-256158010,-242011006,-242011007,-242011008,-242011009,-242011010,-181719009,-181719010,-181707010,-159350009,-159350010,-81438006,-81438007,-81438008,-81438009,-81438010,-87078009,-87078010,-113990009,-113990010,-117418006,-117418007,-117418008,-117418009,-117418010,-159350006,-159350007,-159350008,-169398010,-207492006,-207492007,-207492008,-207492009,-207492010,-223955005,-223955006,-223955007,-223955008,-223955009,-223955010,-235872007,-235872008,-235872009,-236939006,-236939007,-236939008,-236939009,-236939010,-188893008,-188893009,-188893010,-221543010,-220892006,-220892007,-220892008,-303557006,-303557007,-303557008,-81214010,-315933007,-315933008,-315933009,-315933010,-185057006,-185057007,-185057008,-185057009,-185057010,-99008006,-61729006,-61729007,-61729008,-61729009,-61729010,-269894008,-269894009,-269894010,-132520008,-132520009,-132520010,-48983009,-48983010,-78233010,-53438010,-162772010,-154402010,-218390010,-144844010,-300813008,-300813009,-300813010,-221520009,-221520010,-375195008,-375195009,-375195010) -and $uri.Host -eq 'gmedia.playstation.com' -and
          $uri.AbsolutePath -cmatch '^/is/image/SIEPDC/[A-Za-z0-9_-]+$' -and $uri.Query -cin @('?$native$','?fmt=jpg&wid=600') -and
          $row.thumb -ceq $row.url.Replace('?$native$','?fmt=jpg&wid=600')
        # Exact selected Microsoft publisher screenshot IDs and matching preview URLs.
        $storefrontXboxImage=$row.id -in @(-28669007,-28669008,-28669009,-28669010,-21333006,-31156006,-31156007,-31156008,-31156009,-39754009,-39754010,-44704006,-44704007,-44704008,-44704009,-44704010,-47496006,-47496007,-47496008,-47496009,-47496010,-51763007,-58216006,-58216007,-97631007,-97631008,-97631009,-97631010,-123797006,-123797007,-123797008,-123797009,-123882008,-123882009,-123882010,-123884009,-123884010,-123886006,-123886007,-123886008,-123886009,-133877009,-133877010,-144911010,-209661008,-209661009,-209661010,-220892009,-220892010,-223138006,-223138007,-223138008,-223138009,-223138010,-303557009,-303557010,-10871007,-10871008,-1510007,-1510008,-1510009,-1510010,-3323009,-4819009,-4819010,-20187007,-20187008,-20187009,-36850007,-36850008,-36850009,-36850010,-35961007,-35961008,-35961009,-35961010,-35960006,-91140006,-91140007,-91140008,-91140009,-26021006,-26021007,-20510007,-20510008,-20510009,-20510010,-40364009,-40364010,-28739007,-28739008,-39122007,-39122008,-39122009,-39122010,-23414007,-23414008,-23414009,-23414010,-48049008,-48049009,-48049010,-948009,-948010,-209660010,-21449009,-21449010,-136121010,-37972010,-49542010,-99008007,-99008008,-99008009,-99008010,-235872010) -and $uri.Host -eq 'store-images.s-microsoft.com' -and
          $uri.AbsolutePath -cmatch '^/image/apps\.\d+\.\d+\.[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' -and $uri.Query -cin @('','?w=600') -and
          $row.thumb -ceq ($row.url+'?w=600')
        if($uri.Scheme -ne 'https' -or !$uri.IsDefaultPort -or $uri.UserInfo -ne '' -or
           !($galleryImage -or $steamImage -or $publisherImage -or $pressImage -or $reviewImage -or $archiveImage -or $artistImage -or $guideImage -or $movieArt -or $movieStill -or $horizonImage -or $xboxImage -or $storefrontXboxImage -or $mordorImage -or $gogImage -or $storefrontPsImage)){throw "Untrusted screenshot URL for $($row.name)"}
      }
      $dest=Join-Path $env:RUNNER_TEMP "curated-$($row.id).jpg"
      $previewPath=Join-Path $env:RUNNER_TEMP "curated-$($row.id)-thumb.jpg"
      Get-BuildImage -Uri $row.url -Destination $dest
      $hash=(Get-FileHash $dest -Algorithm SHA256).Hash
      if($hash -ne $row.sha256 -and $hash -ne $row.alternateSha256){throw "Screenshot checksum changed for $($row.name)"}
      Get-BuildImage -Uri $row.thumb -Destination $previewPath
      $preview=[Drawing.Image]::FromFile($previewPath)
      try{if($preview.Width -lt 320 -or $preview.Height -lt 180){throw "Invalid preview for $($row.name)"}}finally{$preview.Dispose()}
      # Exercise the same native 4K rendering path used by Download enhanced 4K JPG.
      $bytes=[IO.File]::ReadAllBytes($dest)
      if($bytes.Length -gt 33554432){throw "Screenshot exceeds desktop download limit for $($row.name)"}
      $jpeg=[Wallpaper4k]::Render($bytes,[int]$row.width,[int]$row.height)
      if(!$jpeg){throw "4K render failed for $($row.name)"}
      $stream=New-Object IO.MemoryStream(,$jpeg)
      try{
        $enhanced=[Drawing.Image]::FromStream($stream)
        try{if($enhanced.Width -ne 3840 -or $enhanced.Height -ne 2160){throw "Wrong 4K dimensions for $($row.name)"}}finally{$enhanced.Dispose()}
      }finally{$stream.Dispose()}
      $manifest+=@($row)
      Write-Host "$($row.game) - $($row.name): preview, checksum, and enhanced 3840x2160 verified"
    }
    continue
  }
  if($id -notin @('9000001','9000002')){$catalog=Invoke-RestMethod "https://store.steampowered.com/api/appdetails?appids=$id&filters=screenshots&cc=gb&l=english"}
  if($id -eq '9000002'){
    $screens=@()
    # Reuse the publisher image URLs from our last verified release rather than
    # depending on the PlayStation storefront's intermittently blocked HTML.
    try{
      Add-Type -AssemblyName System.IO.Compression.FileSystem
      $archive=Join-Path $env:RUNNER_TEMP 'afterdark-verified-113.zip'
      Invoke-WebRequest 'https://github.com/C13ANK1LL01/wallpaper/releases/download/v1.1.113/Afterdark.zip' -UseBasicParsing -OutFile $archive -TimeoutSec 60
      if((Get-FileHash $archive -Algorithm SHA256).Hash -ne '0ab8618d3e1177f15542534e39013a6d850e5523a8f03311b7f57aaee535c351'){throw 'Previous release archive checksum did not match'}
      $zip=[IO.Compression.ZipFile]::OpenRead($archive)
      try{
        $entry=$zip.GetEntry('ui/batch1.json')
        if(!$entry -or $entry.Length -gt 1048576){throw 'Invalid archived screenshot manifest'}
        $reader=New-Object IO.StreamReader($entry.Open())
        try{$prior=$reader.ReadToEnd() | ConvertFrom-Json}finally{$reader.Dispose()}
        foreach($row in @($prior | Where-Object {$_.game -eq $games[$id]} | Sort-Object id -Descending)){
          $screens+=@([pscustomobject]@{path_full=$row.url;path_thumbnail=$row.thumb})
        }
      }finally{$zip.Dispose()}
      Write-Host "Restored $($screens.Count) verified Ghost of Yotei screenshot URLs"
    }catch{Write-Warning "Archived screenshots unavailable: $($_.Exception.Message)"}
    if($screens.Count -lt 5){
      foreach($pageUrl in @('https://www.playstation.com/en-gb/games/ghost-of-yotei/characters-and-combat/','https://www.playstation.com/en-gb/games/ghost-of-yotei/')){
        try{$page=Invoke-WebRequest $pageUrl -UseBasicParsing -TimeoutSec 30}catch{Write-Warning $_.Exception.Message;continue}
        foreach($m in [regex]::Matches($page.Content,'https://gmedia\.playstation\.com/is/image/SIEPDC/[^"''\s<>?]+')){
          $u=$m.Value
          if($u -match '(?i)yotei.*(screen|gameplay)' -and $u -notmatch '(?i)(logo|hero|packshot)'){
            $u+='?fmt=jpg&wid=1920'
            $screens+=@([pscustomobject]@{path_full=$u;path_thumbnail=$u})
          }
        }
      }
    }
  }elseif($id -eq '9000001'){
    if(!(Get-Command magick -ErrorAction SilentlyContinue)){choco install imagemagick -y --no-progress; $env:Path=[Environment]::GetEnvironmentVariable('Path','Machine')+';'+$env:Path}
    $page=Invoke-WebRequest 'https://www.remedygames.com/games/alan-wake-2' -UseBasicParsing -TimeoutSec 30
    $screens=@()
    foreach($m in [regex]::Matches($page.Content,'https://[^"\s<>]+\.(?:jpg|jpeg|png|webp)')){
      $u=[System.Net.WebUtility]::HtmlDecode($m.Value)
      if($u -match '(?i)(alan.?wake|aw2|screenshot)' -and $u -notmatch '(?i)(logo|key.?art|poster|thumbnail|p-500|p-800|p-1080)'){
        $screens+=@([pscustomobject]@{path_full=$u;path_thumbnail=$u})
      }
    }
  }elseif($id -in @('460930','2231380','260210','277590','35140','200260','209000','267490')){
    $screens=@()
    if($catalog.$id.success){$screens+=@($catalog.$id.data.screenshots)}
    $session=New-Object Microsoft.PowerShell.Commands.WebRequestSession
    foreach($cookie in @('birthtime=0','lastagecheckage=1-January-1980','wants_mature_content=1')){
      $pair=$cookie.Split('=',2)
      $session.Cookies.Add((New-Object System.Net.Cookie($pair[0],$pair[1],'/','store.steampowered.com')))
    }
    $page=Invoke-WebRequest "https://store.steampowered.com/app/$id/?curator_clanid=37762973&l=english" -WebSession $session -UseBasicParsing -TimeoutSec 30
    $matchesFound=[regex]::Matches($page.Content,'ss_[a-f0-9]{40}')
    foreach($m in $matchesFound){
      $base="https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/$id/"+$m.Value
      $screens+=@([pscustomobject]@{path_full=$base+'.1920x1080.jpg';path_thumbnail=$base+'.600x338.jpg'})
    }
  }else{
    if(!$catalog.$id.success){throw "Steam screenshots missing for $id"}
    $screens=$catalog.$id.data.screenshots
  }
  $seen=@{}
  $index=0
  foreach($shot in $screens){
    $limit=if($id -in $newGames){5}else{4}
    if($index -ge $limit){break}
    $url=[string]$shot.path_full
    # Use the uncapped publisher originals for these legacy titles.
    if($id -in @('289650','311560','354380')){$url=$url.Replace('.1920x1080.jpg','.jpg')}
    $thumb=[string]$shot.path_thumbnail
    $uri=[uri]$url
    $tu=[uri]$thumb
    if($id -eq '9000002'){
      if($uri.Scheme -ne 'https' -or $uri.Host -ne 'gmedia.playstation.com'){continue}
    }elseif($id -eq '9000001'){
      if($uri.Scheme -ne 'https' -or $uri.Host -notmatch '(^|\.)(website-files\.com|webflow\.com)$'){continue}
    }elseif($uri.Scheme -ne 'https' -or $uri.Host -notin @('shared.akamai.steamstatic.com','cdn.akamai.steamstatic.com','cdn.cloudflare.steamstatic.com','shared.fastly.steamstatic.com') -or
       ($uri.AbsolutePath -notmatch "^/(store_item_assets/steam/)?apps/$id/") -or
       !$uri.AbsolutePath.EndsWith('.jpg') -or
       $tu.Scheme -ne 'https' -or $tu.Host -ne $uri.Host -or
       ($tu.AbsolutePath -notmatch "^/(store_item_assets/steam/)?apps/$id/")){continue}
    $dest=Join-Path $env:RUNNER_TEMP "batch-$id-$index.jpg"
    try{
      Get-BuildImage -Uri $url -Destination $dest
      if($id -eq '9000001'){
        $probe=& magick identify -ping -format '%w %h' $dest 2>$null
        if($LASTEXITCODE -ne 0 -or $probe -notmatch '^\d+ \d+$'){continue}
        $dimensions=$probe.Split(' ')
        $w=[int]$dimensions[0];$h=[int]$dimensions[1]
      }else{
        $img=[Drawing.Image]::FromFile($dest)
        try{$w=$img.Width;$h=$img.Height}finally{$img.Dispose()}
      }
      if($id -in $newGames -and $id -notin @('311560','911400','260210','242050','277590','15100','33230','48190','201870','35140','200260','209000','267490','498240','675260','21000','213330','313690') -and ($w -lt 1920 -or $h -lt 1080)){continue}
      if($w -lt 960 -or $h -lt 540 -or ([math]::Abs($w/$h-16.0/9.0) -gt 0.035 -and $id -notin @('260210','277590'))){continue}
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
  $required=if($id -in $newGames){5}elseif($id -in @('2239550','1888930','2531310','9000001','1693980','286690')){4}else{2}
  if($index -lt $required){throw "Incomplete verified screenshots for $($games[$id]): $index"}
}
# Rename the exact previously released images, not whatever happens to occupy
# the same Steam screenshot position in a later build. Keep all saved IDs.
$renames=Get-Content (Join-Path $PSScriptRoot 'catalog/screenshot-titles.json') -Raw | ConvertFrom-Json
$unmatched=@{}
foreach($rename in $renames){
  $key=[string]$rename.id
  if($unmatched.ContainsKey($key) -or $rename.id -ge 0 -or $rename.sha256 -cnotmatch '^[a-f0-9]{64}$' -or
     $rename.oldName -cnotmatch '^Screenshot [0-9]+$' -or [string]::IsNullOrWhiteSpace($rename.name) -or
     $rename.name -match 'Screenshot [0-9]+'){throw "Invalid screenshot title mapping: $key"}
  $unmatched.Add($key,$rename)
}
foreach($row in $manifest){
  if($row.name -notmatch '^Screenshot [0-9]+$'){continue}
  $key=[string]$row.id
  $rename=$unmatched[$key]
  if(!$rename -or $rename.game -cne $row.game -or $rename.oldName -cne $row.name -or $rename.sha256 -ne $row.sha256){
    throw "Cannot safely rename an unrecognized screenshot: $($row.game) / $($row.name) / $key"
  }
  $row.name=[string]$rename.name
  $unmatched.Remove($key)
}
if($unmatched.Count -ne 0){throw "Missing previously released screenshots: $($unmatched.Keys -join ', ')"}
# Cyberpunk previews and originals must identify ten distinct images, even if
# the CDN hostname, query string or thumbnail size differs.
$cyberpunk=@($manifest | Where-Object {$_.game -ceq 'Cyberpunk 2077'})
$cpMedia=@{}
$cpHashes=@{}
foreach($row in $cyberpunk){
  if($row.url -notmatch 'ss_([a-f0-9]{40})'){throw "Missing Cyberpunk source identity: $($row.name)"}
  $key=$Matches[1].ToLowerInvariant()
  if($row.thumb -notmatch 'ss_([a-f0-9]{40})' -or $Matches[1].ToLowerInvariant() -ne $key -or
     $cpMedia.ContainsKey($key) -or $cpHashes.ContainsKey($row.sha256)){throw "Duplicate or mismatched Cyberpunk image: $($row.name)"}
  $cpMedia[$key]=$true
  $cpHashes[$row.sha256]=$true
}
if($cyberpunk.Count -ne 10){throw 'Expected ten distinct Cyberpunk wallpapers'}
# Serialize to ordinary JSON objects before sorting. Windows PowerShell 5.1
# handles property expressions differently for hashtables and PSCustomObjects.
Write-Host "Renamed $($renames.Count) previously numbered wallpaper titles"
if(@($manifest | Group-Object { [int]$_.id } | Where-Object Count -ne 1).Count -ne 0){throw 'Duplicate wallpaper IDs'}
if($manifest.Count -lt 10){throw "Expected at least ten verified Batch 1 screenshots"}
$manifest | ConvertTo-Json -Depth 4 | Set-Content ui/batch1.json -Encoding utf8
# Match the browser's alphabetical ordering, retain group order, and check uniqueness.
node -e "const fs=require('fs'),p='ui/batch1.json';const rows=JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));const groups=new Map();for(const r of rows){if(!groups.has(r.game))groups.set(r.game,[]);groups.get(r.game).push(r)}for(const [game,items] of groups){if(new Set(items.map(x=>x.name.toLowerCase())).size!==items.length)throw Error('Duplicate wallpaper title in '+game);items.sort((a,b)=>a.name.localeCompare(b.name,'en'))}fs.writeFileSync(p,JSON.stringify(Array.from(groups.values()).flat(),null,2))"
if($LASTEXITCODE){throw 'Wallpaper sorting failed'}
# Regression test: append the same screenshot with a new ID and alternate CDN.
# Use explicit UTF-8 throughout, preserving accented collection names in the test.
# Keep the duplicate fixture out of the release manifest.
node -e "const fs=require('fs'),rows=JSON.parse(fs.readFileSync('ui/batch1.json','utf8'));const original=rows.find(r=>r.id===-109150001);if(!original)throw Error('Missing Cyberpunk fixture image');const fixture={...original,id:-109150099,name:'Duplicate test image',url:original.thumb.replace('shared.akamai.steamstatic.com','shared.fastly.steamstatic.com')};rows.push(fixture);const source=fs.readFileSync('ui/batch1.js','utf8');fs.writeFileSync('test-batch1.js',source.replace('/*BATCH1_SHOTS*/[]',()=>JSON.stringify(rows)),'utf8')"
if($LASTEXITCODE){throw 'Batch gallery regression fixture generation failed'}
node --check ui/atomic.js
if($LASTEXITCODE){throw 'Base gallery script failed syntax test'}
node --check test-batch1.js
if($LASTEXITCODE){throw 'Batch 1 gallery script failed syntax test'}
$roundtrip=Get-Content ui/batch1.json -Raw -Encoding UTF8 | ConvertFrom-Json
if($roundtrip.Count -ne $manifest.Count){throw "Manifest verification failed"}
Write-Host "Batch 1 verified: $($manifest.Count) screenshots / $($games.Count) games"
