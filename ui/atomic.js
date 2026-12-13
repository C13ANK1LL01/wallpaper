(()=>{
if(window.afterdarkAtomic)return;
const items=/*LOCAL_ITEMS*/[],game='Atomic Heart (2023)',by=id=>document.getElementById(id)
const grid=by('grid'),count=by('count'),title=by('title')
if(!grid||!count||!title)return
if(typeof data!=='undefined' && Array.isArray(data) && typeof download==='function' && typeof preview==='function' && typeof render==='function'){
 const locations={"1 PATH Plaza":[108,"https://gtwfilesie.grandtheftwiki.com/1PATHPlaza-GTAIV-exterior.png","gta-iv-1-path-plaza"],"1180 Raymond Blvd":[109,"https://gtwfilesie.grandtheftwiki.com/1180RaymondBlvd-GTAIV-aerialview-exterior.png","gta-iv-1180-raymond-blvd"],"Acter":[82,"https://gtwfilesie.grandtheftwiki.com/Acter-GTAIV.png","gta-iv-acter"],"Acter Industrial Park":[9,"https://gtwfilesie.grandtheftwiki.com/ActerIndustrialPark-GTAIV.png","gta-iv-acter-industrial-park"],"Acter Industrial Park Police Station":[110,"https://gtwfilesie.grandtheftwiki.com/ActerIndustrialParkpolicedepartment-GTAIV-exterior.jpg","gta-iv-acter-industrial-park-police-station"],"Acter Police Station":[111,"https://gtwfilesie.grandtheftwiki.com/Acterpolicedepartment-GTAIV-exterior.jpg","gta-iv-acter-police-station"],"Alderney":[83,"https://gtwfilesie.grandtheftwiki.com/BoothTunnel-GTAIV-Alderneyend.jpg","gta-iv-alderney"],"Alderney Casino":[84,"https://gtwfilesie.grandtheftwiki.com/AlderneyCasino-GTAIV-exterior.png","gta-iv-alderney-casino"],"Alderney Safehouse":[112,"https://gtwfilesie.grandtheftwiki.com/Alderneysafehouse-GTA4-exterior.jpg","gta-iv-alderney-safehouse"],"Alderney State Correctional Facility":[85,"https://gtwfilesie.grandtheftwiki.com/AlderneyStateCorrectionalFacility-GTAIV-exterior.png","gta-iv-alderney-state-correctional-facility"],"Algonquin":[27,"https://gtwfilesie.grandtheftwiki.com/Algonquin-GTAIV-panorama-night.png","gta-iv-algonquin"],"Bahama Mamas":[12,"https://gtwfilesie.grandtheftwiki.com/BahamaMamas-GTAIV-exterior.jpg","gta-iv-bahama-mamas"],"Berchem":[86,"https://gtwfilesie.grandtheftwiki.com/Berchem-GTAIV-southwestwards.jpg","gta-iv-berchem"],"Bohan":[71,"https://gtwfilesie.grandtheftwiki.com/Bohan-GTAIV-elevatedtrain.jpg","gta-iv-bohan"],"Boulevard":[72,"https://gtwfilesie.grandtheftwiki.com/Boulevard-GTAIV-southeastwards.jpg","gta-iv-boulevard"],"Broker":[53,"https://gtwfilesie.grandtheftwiki.com/BrokerBridge-GTAIV-streetlevel.jpg","gta-iv-broker"],"Broker Safehouse":[113,"https://gtwfilesie.grandtheftwiki.com/Brokersafehouse-GTAIV-exterior.jpg","gta-iv-broker-safehouse"],"Cerveza Heights":[64,"https://gtwfilesie.grandtheftwiki.com/CervezaHeights-GTAIV-westwards.jpg","gta-iv-cerveza-heights"],"Chase Point":[73,"https://gtwfilesie.grandtheftwiki.com/ChasePoint-GTAIV-southwestwards.jpg","gta-iv-chase-point"],"City Hall":[28,"https://gtwfilesie.grandtheftwiki.com/CityHallreplica-GTAIV-exterior.jpg","gta-iv-city-hall"],"Civic Citadel":[154,"https://gtwfilesie.grandtheftwiki.com/MunicipalBuildingreplica-GTAIV-exterior.jpg","gta-iv-civic-citadel"],"Cleethorpes Tower":[114,"https://gtwfilesie.grandtheftwiki.com/CleethorpesTower-GTAIV-exterior.jpg","gta-iv-cleethorpes-tower"],"Colony Island":[30,"https://gtwfilesie.grandtheftwiki.com/ColonyIsland-GTAIV-northwestwards.jpg","gta-iv-colony-island"],"Dukes":[65,"https://gtwfilesie.grandtheftwiki.com/MeadowsPark-GTAIV-Monoglobe.jpg","gta-iv-dukes"],"Dukes Bay":[115,"https://gtwfilesie.grandtheftwiki.com/DukesBayBridge-GTAIV-northwards.jpg","gta-iv-dukes-bay"],"East Borough Bridge":[117,"https://gtwfilesie.grandtheftwiki.com/EastBoroughBridge-GTAIV-panorama.jpg","gta-iv-east-borough-bridge"],"East Holland":[31,"https://gtwfilesie.grandtheftwiki.com/EastHolland-GTAIV-northeastwards.jpg","gta-iv-east-holland"],"East Holland Police Station":[118,"https://gtwfilesie.grandtheftwiki.com/EastHollandpolicedepartment-GTAIV-exterior.jpg","gta-iv-east-holland-police-station"],"East Hook":[55,"https://gtwfilesie.grandtheftwiki.com/EastHook-GTAIV-southwards.jpg","gta-iv-east-hook"],"East Island City":[66,"https://gtwfilesie.grandtheftwiki.com/EastIslandCity-GTAIV-eastwards.jpg","gta-iv-east-island-city"],"East Island City Police Station":[119,"https://gtwfilesie.grandtheftwiki.com/EastIslandCitypolicedepartment-GTAIV-exterior.jpg","gta-iv-east-island-city-police-station"],"Easton":[32,"https://gtwfilesie.grandtheftwiki.com/Easton-GTAIV-northwards.jpg","gta-iv-easton"],"Exchange Place Center":[120,"https://gtwfilesie.grandtheftwiki.com/Exchange_Place_Center_GTA_2.png","gta-iv-exchange-place-center"],"Fishmarket North":[33,"https://gtwfilesie.grandtheftwiki.com/FishmarketNorth-GTAIV-southwestwards.jpg","gta-iv-fishmarket-north"],"Fortside":[74,"https://gtwfilesie.grandtheftwiki.com/Fortside-GTAIV-eastwards.jpg","gta-iv-fortside"],"Fortside Police Station":[121,"https://gtwfilesie.grandtheftwiki.com/Fortsidepolicedepartment-GTAIV-exterior.jpg","gta-iv-fortside-police-station"],"Francis International Airport Fire Station in GTA IV Era":[122,"https://gtwfilesie.grandtheftwiki.com/FIAfiredepartment-GTAIV-exterior.jpg","gta-iv-francis-international-airport-fire-station-in-gta-iv-era"],"Francis International Airport Police Station":[123,"https://gtwfilesie.grandtheftwiki.com/FIApolicedepartment-GTAIV-exterior.jpg","gta-iv-francis-international-airport-police-station"],"Funland":[124,"https://gtwfilesie.grandtheftwiki.com/FireflyIsland-GTAIV-Funland-east.jpg","gta-iv-funland"],"GetaLife Building":[34,"https://gtwfilesie.grandtheftwiki.com/GetaLifeBuilding-GTAIV-exterior.jpg","gta-iv-getalife-building"],"Golden Pier":[125,"https://gtwfilesie.grandtheftwiki.com/Golden_Pier_%28GTA4%29_%28exterior%2C_southwestwards%29.jpg","gta-iv-golden-pier"],"Grand Easton Terminal":[18,"https://gtwfilesie.grandtheftwiki.com/GrandEastonTerminal-GTAIV-exterior.jpg","gta-iv-grand-easton-terminal"],"Harborside Plaza 10":[126,"https://gtwfilesie.grandtheftwiki.com/HarborsidePlaza10-GTAIV-exterior.png","gta-iv-harborside-plaza-10"],"Hatton Gardens":[35,"https://gtwfilesie.grandtheftwiki.com/HattonGardens-GTAIV-southwestwards.jpg","gta-iv-hatton-gardens"],"Hickey Bridge":[127,"https://gtwfilesie.grandtheftwiki.com/HickeyBridge-GTAIV.jpg","gta-iv-hickey-bridge"],"Hove Beach Police Station":[128,"https://gtwfilesie.grandtheftwiki.com/HoveBeachpolicedepartment-GTAIV-exterior.jpg","gta-iv-hove-beach-police-station"],"Industrial":[75,"https://gtwfilesie.grandtheftwiki.com/Industrial-GTAIV-northeastwards.jpg","gta-iv-industrial"],"International Online Unlimited":[88,"https://gtwfilesie.grandtheftwiki.com/International_Online_Unlimited.png","gta-iv-international-online-unlimited"],"Kakagawa Building":[89,"https://gtwfilesie.grandtheftwiki.com/Kakagawa-GTAIV-AlderneyCity-exterior.png","gta-iv-kakagawa-building"],"Lancaster":[36,"https://gtwfilesie.grandtheftwiki.com/Terroil-GTAIV-Lancasterstation.jpg","gta-iv-lancaster"],"Lancet":[37,"https://gtwfilesie.grandtheftwiki.com/Lancet-GTAIV-southwards.jpg","gta-iv-lancet"],"Leaper's Bridge":[129,"https://gtwfilesie.grandtheftwiki.com/Leaper%27sBridge-GTAIV.jpg","gta-iv-leaper-s-bridge"],"Leftwood":[90,"https://gtwfilesie.grandtheftwiki.com/Leftwood-GTAIV.png","gta-iv-leftwood"],"Leftwood Police Station":[130,"https://gtwfilesie.grandtheftwiki.com/Leftwoodpolicedepartment-GTAIV-exterior.jpg","gta-iv-leftwood-police-station"],"Liberty City":[57,"https://gtwfilesie.grandtheftwiki.com/LibertyCity-GTAIV-skyline-sunset.jpg","gta-iv-liberty-city"],"Liberty State Pavilion Towers":[131,"https://gtwfilesie.grandtheftwiki.com/MeadowsPark-GTAIV-LibertyStatePavillionTowers.jpg","gta-iv-liberty-state-pavilion-towers"],"Little Bay":[76,"https://gtwfilesie.grandtheftwiki.com/LittleBay-GTAIV-southwestwards.jpg","gta-iv-little-bay"],"Lower Easton":[38,"https://gtwfilesie.grandtheftwiki.com/LowerEaston-GTAIV-northeastwards.jpg","gta-iv-lower-easton"],"Lower Easton Police Station":[132,"https://gtwfilesie.grandtheftwiki.com/LowerEastonpolicedepartment-GTAIV-exterior.jpg","gta-iv-lower-easton-police-station"],"Luis' Apartment":[133,"https://gtwfilesie.grandtheftwiki.com/Northwoodapartment-TBOGT-exterior.jpg","gta-iv-luis-apartment"],"Meadow Hills":[67,"https://gtwfilesie.grandtheftwiki.com/MeadowHills-GTAIV-northeastwards.jpg","gta-iv-meadow-hills"],"Meadows Park":[68,"https://gtwfilesie.grandtheftwiki.com/MeadowsPark-GTAIV-northeastwards.jpg","gta-iv-meadows-park"],"Middle Park":[5,"https://gtwfilesie.grandtheftwiki.com/MiddlePark-GTAIV-southwestwards.jpg","gta-iv-middle-park"],"Middle Park East":[39,"https://gtwfilesie.grandtheftwiki.com/MiddleParkEast-GTAIV-eastwards.jpg","gta-iv-middle-park-east"],"Middle Park East Police Station":[134,"https://gtwfilesie.grandtheftwiki.com/MiddleParkEastpolicedepartment-GTAIV-exterior.jpg","gta-iv-middle-park-east-police-station"],"Middle Park East Safehouse":[135,"https://gtwfilesie.grandtheftwiki.com/MiddleParkEastsafehouse-GTAIV-exterior.jpg","gta-iv-middle-park-east-safehouse"],"Middle Park West":[40,"https://gtwfilesie.grandtheftwiki.com/MiddleParkWest-GTAIV-southeastwards.jpg","gta-iv-middle-park-west"],"National Newark Building":[91,"https://gtwfilesie.grandtheftwiki.com/NationalNewarkBuilding-GTAIV-exterior.png","gta-iv-national-newark-building"],"Normandy":[92,"https://gtwfilesie.grandtheftwiki.com/Normandy-GTAIV.png","gta-iv-normandy"],"North Holland":[41,"https://gtwfilesie.grandtheftwiki.com/NorthHolland-GTAIV-westwards.jpg","gta-iv-north-holland"],"Northern Gardens":[77,"https://gtwfilesie.grandtheftwiki.com/NorthernGardens-GTAIV-northwestwards.jpg","gta-iv-northern-gardens"],"Northern Gardens Fire Station":[136,"https://gtwfilesie.grandtheftwiki.com/NorthernGardensfiredepartment-GTAIV-exterior.jpg","gta-iv-northern-gardens-fire-station"],"Northern Gardens Police Station":[137,"https://gtwfilesie.grandtheftwiki.com/NorthernGardenspolicedepartment-GTAIV-exterior.jpg","gta-iv-northern-gardens-police-station"],"Northwood Heights Bridge":[138,"https://gtwfilesie.grandtheftwiki.com/NorthwoodHeightsBridge-GTAIV.jpg","gta-iv-northwood-heights-bridge"],"Platypus":[139,"https://gtwfilesie.grandtheftwiki.com/Liberty_docks.jpg","gta-iv-platypus"],"Playboy X's Penthouse":[140,"https://gtwfilesie.grandtheftwiki.com/PlayboyX%27spenthouse-GTAIV-exterior.jpg","gta-iv-playboy-x-s-penthouse"],"Presidents City":[42,"https://gtwfilesie.grandtheftwiki.com/PresidentsCity-GTAIV-northeastwards.jpg","gta-iv-presidents-city"],"Purgatory":[43,"https://gtwfilesie.grandtheftwiki.com/Purgatory-GTAIV-southeastwards.jpg","gta-iv-purgatory"],"RON Building":[93,"https://gtwfilesie.grandtheftwiki.com/RONBuilding-GTAIV.png","gta-iv-ron-building"],"Rotterdam Hill Fire Station":[141,"https://gtwfilesie.grandtheftwiki.com/RotterdamHillfiredepartment-GTAIV-exterior.jpg","gta-iv-rotterdam-hill-fire-station"],"Rubin Swinger Basketball Courts":[44,"https://gtwfilesie.grandtheftwiki.com/RubinSwingerBasketballCourts-GTAIV.png","gta-iv-rubin-swinger-basketball-courts"],"Schlongberg Sachs":[94,"https://gtwfilesie.grandtheftwiki.com/SchlongbergSachs-GTAIV-AlderneyCity-exterior.png","gta-iv-schlongberg-sachs"],"South Bohan Safehouse":[142,"https://gtwfilesie.grandtheftwiki.com/SouthBohansafehouse-GTAIV-exterior.jpg","gta-iv-south-bohan-safehouse"],"South Slopes Police Station":[143,"https://gtwfilesie.grandtheftwiki.com/SouthSlopespolicedepartment-GTAIV-exterior.jpg","gta-iv-south-slopes-police-station"],"Star Junction Police Station":[144,"https://gtwfilesie.grandtheftwiki.com/StarJunctionpolicedepartment-GTAIV-exterior.jpg","gta-iv-star-junction-police-station"],"Statue of Happiness":[45,"https://gtwfilesie.grandtheftwiki.com/StatueofHappiness-GTAIV-northwestside.jpg","gta-iv-statue-of-happiness"],"Steinway Park":[145,"https://gtwfilesie.grandtheftwiki.com/SteinwayPark-GTAIV-northeastwards.jpg","gta-iv-steinway-park"],"Suffolk":[46,"https://gtwfilesie.grandtheftwiki.com/Suffolk-GTAIV-westwards.jpg","gta-iv-suffolk"],"Suffolk Police Station":[146,"https://gtwfilesie.grandtheftwiki.com/Suffolkpolicedepartment-GTAIV-exterior.jpg","gta-iv-suffolk-police-station"],"The Skyline Condominiums":[148,"https://gtwfilesie.grandtheftwiki.com/Skyline_Condos_2.png","gta-iv-the-skyline-condominiums"],"Triangle Building":[149,"https://gtwfilesie.grandtheftwiki.com/TriangleBuilding-GTAIV-ColumbusAveside.jpg","gta-iv-triangle-building"],"Tudor":[95,"https://gtwfilesie.grandtheftwiki.com/Tudor-GTAIV.png","gta-iv-tudor"],"Varsity Heights":[47,"https://gtwfilesie.grandtheftwiki.com/VarsityHeights-GTAIV-northeastwards.jpg","gta-iv-varsity-heights"],"Varsity Heights Police Station":[150,"https://gtwfilesie.grandtheftwiki.com/VarsityHeightspolicedepartment-GTAIV-exterior.jpg","gta-iv-varsity-heights-police-station"],"Welham Parkway":[151,"https://gtwfilesie.grandtheftwiki.com/WelhamParkway-GTA4-lake.jpg","gta-iv-welham-parkway"],"West River":[152,"https://gtwfilesie.grandtheftwiki.com/HickeyBridge-GTAIV.jpg","gta-iv-west-river"],"Westdyke":[97,"https://gtwfilesie.grandtheftwiki.com/Westdyke-GTAIV.png","gta-iv-westdyke"],"Westminster":[48,"https://gtwfilesie.grandtheftwiki.com/Westminster-GTAIV-northeastwards.jpg","gta-iv-westminster"],"Westminster Police Station":[153,"https://gtwfilesie.grandtheftwiki.com/Westminsterpolicedepartment-GTAIV-exterior.jpg","gta-iv-westminster-police-station"],"Willis":[69,"https://gtwfilesie.grandtheftwiki.com/Willis-GTAIV-northwards.jpg","gta-iv-willis"],"Woodworld Building":[29,"https://gtwfilesie.grandtheftwiki.com/CivicCitadel-GTAIV-exterior.jpg","gta-iv-woodworld-building"],"Zirconium Building":[49,"https://gtwfilesie.grandtheftwiki.com/ZirconiumBuilding-GTAIV-exterior.jpg","gta-iv-zirconium-building"]}
 const priorDownload=download,priorPreview=preview
 for(const x of data){
   if(!x.path?.startsWith('GTA IV')||!Object.hasOwn(locations,x.name))continue
   const [id,source,slug]=locations[x.name]
   x.thumb='https://afterdark-wallpaper-downloads.halecloud131.chatgpt.site/collections/liberty/'+id+'.webp'
   x.url='https://raw.githubusercontent.com/C13ANK1LL01/wallpaper/16f7c1a158a1a0b28951438ebc26566df7bb4237/liberty/'+id+'.avif'
   x.links=[source,...x.links.filter(u=>u!==source)]
   x.ivSlug=slug
   x.original=''
 }
 preview=x=>{
   priorPreview(x)
   if(!x.ivSlug)return
   const detail=by('detail')
   detail.querySelector('img').src=x.url
   detail.querySelector('button[data-dl]').textContent='Download 4K PNG'
   detail.querySelector('a').textContent='Original screenshot ↗'
   detail.querySelector('p').textContent+=' · AI remaster from gameplay · Upscaled to 3840 × 2160'
 }
 download=async x=>{
   if(!x.ivSlug)return priorDownload(x)
   const response=await fetch(x.url,{signal:AbortSignal.timeout(45000)})
   if(!response.ok)throw Error('Download failed')
   const bitmap=await createImageBitmap(new Blob([await response.arrayBuffer()],{type:'image/avif'}))
   const canvas=document.createElement('canvas')
   canvas.width=bitmap.width;canvas.height=bitmap.height
   try{
     if(canvas.width!==3840||canvas.height!==2160)throw Error('Unexpected resolution')
     canvas.getContext('2d').drawImage(bitmap,0,0)
   }finally{bitmap.close()}
   save(await new Promise(resolve=>canvas.toBlob(resolve,'image/png')),x.ivSlug+'-remastered-4k.png')
 }
 render()
}
const saved=new Set(JSON.parse(localStorage.getItem('afterdark.atomic.saved')||'[]'))
const cards=items.map(([name,src,file,fallback],i)=>{
 const a=document.createElement('article')
 a.dataset.atomic=String(i)
 a.innerHTML='<button class="cover"><img loading="lazy"></button><button class="heart"></button><div class="line"><b></b><a class="download-link" href="#">↓</a></div><div class="meta">Atomic Heart (2023)</div>'
 const img=a.querySelector('img'),heart=a.querySelector('.heart'),link=a.querySelector('a'),b=a.querySelector('b')
 b.title=b.textContent=img.alt=name
 img.onerror=()=>{img.onerror=null;if(fallback)img.src=fallback}
 img.src=src
 function paint(){let on=saved.has(file);heart.textContent=on?'♥':'♡';heart.setAttribute('aria-label','Save '+name);heart.setAttribute('aria-pressed',String(on));heart.style.color=on?'#ff799e':''}
 paint()
 heart.onclick=e=>{e.stopPropagation();saved.has(file)?saved.delete(file):saved.add(file);localStorage.setItem('afterdark.atomic.saved',JSON.stringify([...saved]));paint();sync()}
 link.setAttribute('aria-label','Download '+name)
 link.onclick=e=>{e.preventDefault();e.stopPropagation();window.chrome.webview.postMessage('export:'+i)}
 a.querySelector('.cover').onclick=e=>{
 e.stopPropagation()
 const d=document.createElement('dialog');d.style.cssText='padding:0;background:#101015;color:white;border:none;width:94vw;max-width:94vw'
 const big=new Image();big.style.cssText='width:100%;height:81vh;object-fit:contain'
 big.onerror=()=>{big.onerror=null;big.src=fallback||src}
 big.src='https://pictures.invalid/'+encodeURIComponent(file)
 const close=document.createElement('button');close.textContent='Close ×';close.style.cssText='float:right;color:white;padding:12px'
 big.onclick=close.onclick=()=>d.close();d.onclose=()=>d.remove()
 d.append(big,close,document.createTextNode(name));document.body.append(d);d.showModal()
 }
 return a
})
const observer=new MutationObserver(sync)
function sync(){
 observer.disconnect()
 try{
 const active=title.textContent.trim(),term=by('q').value.trim().toLowerCase()
 const saUrl='https://afterdark-wallpaper-downloads.halecloud131.chatgpt.site/collections/?v=119#sa-realism'
 let shortcut=by('sa-realism-shortcut')
 if(!shortcut){
   shortcut=document.createElement('a')
   shortcut.id='sa-realism-shortcut'
   shortcut.href=saUrl
   shortcut.textContent='GTA San Andreas  ·  52 screenshot remasters in 4K  →'
   shortcut.style.cssText='background:#c4a1ff;color:#1b122b;font-weight:700;padding:12px 18px;border-radius:22px;text-decoration:none;margin:4px 0 20px'
   grid.before(shortcut)
 }
 const gta=/grand theft auto|gta|references/i.test(active)||/san andreas/i.test(by('sub').value+' '+term)
 shortcut.style.display=gta?'inline-block':'none'
 const group=[...grid.querySelectorAll('h3')].find(h=>h.textContent.trim()===game)
 const atomic=active==='Atomic Heart'||active===game||by('sub').value===game
 const fav=/saved/i.test(active)
 if(!atomic&&!fav&&!group){cards.forEach(a=>a.remove());return}
 const chosen=cards.filter((a,i)=>(!fav||saved.has(items[i][2]))&&(items[i][0]+' '+game).toLowerCase().includes(term))
 cards.forEach(a=>a.remove())
 grid.querySelectorAll('[data-atomic-heading]').forEach(h=>h.remove())
 let heading=group?.isConnected?group:null
 if(chosen.length&&!heading){
 heading=document.createElement('h3');heading.className='game-heading';heading.dataset.atomicHeading='1';heading.textContent=game;grid.append(heading)
 }
 if(heading){
 let next=heading.nextElementSibling
 while(next&&next.tagName==='ARTICLE')next=next.nextElementSibling
 for(const card of chosen)grid.insertBefore(card,next)
 if(by('order').selectedIndex===1){
 const sorted=[];for(let a=heading.nextElementSibling;a&&a!==next;a=a.nextElementSibling)sorted.push(a)
 sorted.sort((a,b)=>a.querySelector('b').textContent.localeCompare(b.querySelector('b').textContent,undefined,{numeric:true})).forEach(a=>grid.insertBefore(a,next))
 }
 }
 if(atomic&&!fav){
   if(title.textContent!==game)title.textContent=game
   if(heading)heading.style.display='none'
 }else if(heading)heading.style.removeProperty('display')
 if(atomic||fav)count.textContent=String(grid.querySelectorAll('article').length)
 }finally{observer.observe(grid,{childList:true});observer.observe(title,{childList:true,subtree:true})}
}
window.afterdarkAtomic=()=>{const tab=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Atomic Heart');if(tab)tab.click();else if((window.atomicAttempts=(window.atomicAttempts||0)+1)<60)setTimeout(window.afterdarkAtomic,250)}
document.addEventListener('input',()=>requestAnimationFrame(sync));document.addEventListener('change',()=>requestAnimationFrame(sync));sync()
})()