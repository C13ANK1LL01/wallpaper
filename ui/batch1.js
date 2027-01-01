;(()=>{
// Publisher-supplied screenshots and movie images, verified by the Windows release build.
// This adds to the hosted Live Gallery without touching its existing collections or saved IDs.
if(typeof data==='undefined'||!Array.isArray(data)||typeof groups==='undefined'||
   typeof render!=='function'||typeof preview!=='function'||typeof download!=='function')return;
const batch=/*BATCH1_SHOTS*/[];
if(!batch.length||window.__afterdarkBatchLoaded)return;
// A page can report more than one completion event. Never re-inject the gallery.
window.__afterdarkBatchLoaded=true;
// Steam uses the same screenshot hash for original, resized and CDN-mirrored images.
const mediaKey=address=>{
  if(!address)return '';
  const match=String(address).match(/ss_([a-f0-9]{40})/i);
  if(match)return 'steam:'+match[1].toLowerCase();
  try{return new URL(address).href}catch{return String(address)}
};
const existingIds=new Set(data.map(item=>item.id));
const cyberpunkMedia=new Set(data.filter(item=>item.group==='Cyberpunk 2077')
  .flatMap(item=>[mediaKey(item.url),mediaKey(item.thumb)]).filter(Boolean));
const oldSaved=groups.Saved;
delete groups.Saved;
// Keep hosted ID lookups and saved items intact while retiring postcard artwork.
const isPostcard=item=>/^(GTA VI|Grand Theft Auto VI)$/i.test(item.group)||/^(GTA VI|Grand Theft Auto VI)(?:\s*\/|$)/i.test(item.path||'')&&/^Grand Theft Auto/.test(item.group);
const retired=new Set(data.filter(isPostcard));
// Only reviewed location stills are eligible for browsing and rotation.
// Keep promotional packs and HUD captures addressable by existing saved IDs.
const mapViewsVI=new Set([-906000098,-906000099,-906000100,-906000101,-906000102,-906000103,-906000104,-906000105,-906000106,-906000107,-906000108,-906000109,-906000110,-906000111,-906000112,-906000113,-906000114,-906000115,-906000116,-906000122,-906000123,-906000124,-906000125,-906000126,-906000127,-906000128,-906000129,-906000130,-906000131,-906000132,-906000133,-906000134,-906000135,-906000136,-906000137,-906000138,-906000032,-906000069,-906000092,-906000118,-906000119,-906000120,-906000139,-906000140,-906000141,-906000142,-906000143,-906000144,-906000145,-906000146,-906000147,-906000148,-906000149,-906000003,-906000026,-906000059,-906000065,-906000070,-906000150,-906000151,-906000152,-906000010,-906000015,-906000021,-906000117,-906000121,-906000153,-906000154,-906000009,-906000155,-906000156,-906000157,-906000158,-906000159]);
for(const [key,match] of Object.entries(groups)){
  if(typeof match==='function')groups[key]=item=>!retired.has(item)&&match(item);
}
const priorGTA=groups['Grand Theft Auto'];
for(const game of new Set(batch.map(item=>item.game)))
  groups[game]=item=>!retired.has(item)&&item.group===game;
if(groups['GTA VI']&&typeof priorGTA==='function'){
  groups['Grand Theft Auto']=item=>!retired.has(item)&&(item.batchOne&&item.group==='GTA VI'||priorGTA(item));
  groups['GTA VI']=item=>!retired.has(item)&&item.batchOne===true&&item.group==='GTA VI';
}
for(const shot of batch){
  if(!Number.isSafeInteger(shot.id)||existingIds.has(shot.id))continue;
  if(shot.game==='Cyberpunk 2077'){
    const keys=[mediaKey(shot.url),mediaKey(shot.thumb)].filter(Boolean);
    if(keys.some(key=>cyberpunkMedia.has(key)))continue;
    keys.forEach(key=>cyberpunkMedia.add(key));
  }
  existingIds.add(shot.id);
  const native=shot.width===3840&&shot.height===2160;
  const squareIndex=-shot.id-900003000;
  const squareStyle=shot.game==='Square One'?(squareIndex<=18||squareIndex===31||squareIndex===32||(squareIndex>=41&&squareIndex<=50)||(squareIndex>=61&&squareIndex<=71)||(squareIndex>=77&&squareIndex<=81)||(squareIndex>=87&&squareIndex<=88)||(squareIndex>=97&&squareIndex<=108)||(squareIndex>=121&&squareIndex<=125)||(squareIndex>=131&&squareIndex<=135)||(squareIndex>=141&&squareIndex<=145)||(squareIndex>=151&&squareIndex<=155)||(squareIndex>=164&&squareIndex<=168)||(squareIndex>=174&&squareIndex<=178)||(squareIndex>=184&&squareIndex<=188)?'Monochrome':'Colour'):'';
  const squarePersonalized=shot.game==='Square One'&&shot.name.endsWith(' (Creator Edition)');
  const squareTeamElite=squarePersonalized&&squareIndex>=67;
  const item={
    id:shot.id,name:shot.name,group:shot.game,
    path:shot.game+' / '+(shot.game==='Square One'?'Generated artwork / '+squareStyle+(squarePersonalized?' / Personalized'+(squareTeamElite?' / Team Elite':''):''):shot.game==='GTA VI'&&mapViewsVI.has(shot.id)?'Map location':shot.game==='Minions'?'Official movie image':'Official screenshot')+' / '+
      (native?'Native 3840 × 2160 source':'3840 × 2160 export from '+shot.width+' × '+shot.height),
    thumb:shot.thumb,url:(shot.highwayCrop||shot.courtyardCrop||shot.signCrop)?shot.thumb:shot.url,links:[],pack:'',fresh:true,
    squareStyle,squarePersonalized,squareTeamElite,
    batchOne:true,resolution:shot.width+' × '+shot.height,native4k:native
  };
  if(item.group==='GTA VI'&&!mapViewsVI.has(item.id))retired.add(item);
  data.push(item);
  Object.defineProperty(data,item.id,{value:item});
}
// The hosted gallery may already contain a mirrored Cyberpunk screenshot.
// Retain its ID for saved items but show each image only once in the game tab.
const cyberpunkCanonical=new Set(), cyberpunkSeen=new Set();
for(const item of data.filter(item=>item.group==='Cyberpunk 2077')){
  const keys=[mediaKey(item.url),mediaKey(item.thumb)].filter(Boolean);
  if(keys.some(key=>cyberpunkSeen.has(key)))continue;
  keys.forEach(key=>cyberpunkSeen.add(key));
  cyberpunkCanonical.add(item.id);
}
groups['Cyberpunk 2077']=item=>item.group==='Cyberpunk 2077'&&cyberpunkCanonical.has(item.id);
if(oldSaved)groups.Saved=oldSaved;
const previousPreview=preview;
preview=item=>{
  previousPreview(item);
  if(!item.batchOne)return;
  const detail=document.getElementById('detail');
  if(!detail)return;
  const photo=detail.querySelector('img'),description=detail.querySelector('p'),button=detail.querySelector('button[data-dl]');
  if(photo){photo.src=item.url;photo.alt=item.name+' · '+item.group;}
  const nativeSquareOne=(['Square One','GTA VI','BioShock Remastered','BioShock 2 Remastered'].includes(item.group))&&item.native4k;
  if(description)description.textContent=item.path+(nativeSquareOne?' · Direct 4K JPG download':' · Enhanced 4K export available');
  if(button)button.textContent=nativeSquareOne?'Download native 4K JPG':'Download enhanced 4K JPG';
};
const previousDownload=download;
download=async item=>{
  if(!item.batchOne)return previousDownload(item);
  if(!window.chrome?.webview?.postMessage)throw Error('Open this wallpaper in the Afterdark desktop app to download.');
  // Only the identifier crosses the bridge. Native code selects the pinned URL and checksum.
  window.chrome.webview.postMessage('batch1:'+item.id);
};
render();
// Rebuild the existing category grid using the same hosted navigation routine.
if(typeof change==='function'&&typeof mode!=='undefined'){
  change(mode);
}

// Keep the original navigation handlers, replacing only their presentation.
const explore=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Explore');
const original=explore?.parentElement;
if(original && [...original.querySelectorAll('button')].some(b=>b.textContent.trim()==='Grand Theft Auto')){
 const panel=document.createElement('aside');panel.id='adSteamLibrary';
 panel.innerHTML='<div class="adLibTitle">LIBRARY</div><input type="search" aria-label="Search library" placeholder="Find a game or series…"><div class="adLibList"></div>';
 const list=panel.querySelector('.adLibList'), search=panel.querySelector('input');
 const style=document.createElement('style');style.textContent=`
 #adSteamLibrary{position:fixed;left:12px;top:14px;bottom:14px;width:300px;z-index:20;display:flex;flex-direction:column;gap:10px;padding:12px;box-sizing:border-box;background:rgba(120,150,185,.10);backdrop-filter:blur(12px);border:1px solid rgba(190,215,255,.18);border-radius:9px;box-shadow:0 12px 35px #0004;color:inherit}
 #adSteamLibrary .adLibTitle{font-size:12px;letter-spacing:2px;font-weight:700;opacity:.8}
 #adSteamLibrary input{width:100%;box-sizing:border-box;background:#10182766;color:inherit;border:1px solid #ffffff22;border-radius:5px;padding:9px}
 #adSteamLibrary .adLibList{overflow:auto;display:flex;flex-direction:column;gap:3px;min-height:0}
 /* Hosted slideshow controls style all aside buttons as fixed-size circles. */
 #adSteamLibrary button{display:block;height:auto;font-size:14px;text-align:left;width:100%;padding:9px 10px;border:1px solid transparent;border-radius:4px;background:transparent;color:inherit;font-size:15px;cursor:pointer}
 #adSteamLibrary button:hover{background:#ffffff15;border-color:#ffffff22}
 #adSteamLibrary button[aria-current=true]{background:#76a9e633;border-color:#91b9f555;color:inherit}
 @media(min-width:760px){body{padding-left:326px!important;box-sizing:border-box} .adSteamContent{max-width:none!important;width:100%!important;margin-inline:0!important;box-sizing:border-box}}
 @media(max-width:759px){#adSteamLibrary{position:relative;top:auto;left:auto;bottom:auto;width:auto;max-height:300px;margin:12px}}
 `;document.head.append(style);
 original.style.display='none';document.body.prepend(panel);
 const grid=document.getElementById('grid');
 for(let el=grid;el&&el!==document.body;el=el.parentElement){if(el.contains(original)||el===grid)el.classList.add('adSteamContent');}
 for(let el=original.parentElement;el&&el!==document.body;el=el.parentElement)el.classList.add('adSteamContent');
 // Group the existing filters into series without changing any wallpaper, ID, or saved item.
 const utilities=['Real world','Artwork','ZIP packs','References'];
 const originalFilters=new Map(Object.entries(groups).filter(([name,match])=>
   typeof match==='function'&&!['Explore','Saved',...utilities].includes(name)));
 const seriesRules=[
   ['BioShock',/^BioShock(?:[:\s]|$)/i],
   ['State of Decay',/^State of Decay(?:[:\s]|$)/i],
   ['Grounded',/^Grounded(?:[:\s]|$)/i],
   ['The Outer Worlds',/^The Outer Worlds(?:[:\s]|$)/i],
   ['GreedFall',/^GreedFall(?:[:\s]|$)/i],
   ['Titan Quest',/^Titan Quest(?:[:\s]|$)/i],
   ['Mortal Kombat',/^Mortal Kombat(?:[:\s]|$)/i],
   ['Sniper Ghost Warrior',/^Sniper Ghost Warrior(?:[:\s]|$)/i],
   ['Diablo',/^Diablo(?:[:\s]|$)/i],
   ['Killing Floor',/^Killing Floor(?:[:\s]|$)/i],
   ['Soulcalibur',/^Soulcalibur(?:[:\s]|$)/i],
   ['Crysis',/^Crysis(?:[:\s]|$)/i],
   ['S.T.A.L.K.E.R.',/^S\.T\.A\.L\.K\.E\.R\.(?:[:\s]|$)/i],
   ['Anno',/^Anno(?:[:\s]|$)/i],
   ['Planet Coaster',/^Planet Coaster(?:[:\s]|$)/i],
   ['The Talos Principle',/^The Talos Principle(?:[:\s]|$)/i],
   ['Borderlands',/^Borderlands(?:[:\s]|$)/i],
   ['Halo',/^Halo(?:[:\s]|$)/i],
   ['The Division',/^(?:Tom Clancy['’]s )?The Division(?:[:\s]|$)/i],
   ['Warhammer 40,000',/^Warhammer 40,000(?:[:\s]|$)/i],
   ['Ghostrunner',/^Ghostrunner(?:[:\s]|$)/i],
   ['Sniper Elite',/^Sniper Elite(?:[:\s]|$)/i],
   ['Remnant',/^Remnant(?:[:\s]|$)/i],
   ['Star Wars Jedi',/^Star Wars Jedi(?:[:\s]|$)/i],
   ['A Plague Tale',/^A Plague Tale:/i],
   ['Alan Wake',/^Alan Wake(?:\s|$)/i],
   ['Dishonored',/^Dishonored(?:\s|$)/i],
   ["Assassin's Creed",/^Assassin['’]s Creed(?:\s|$)/i],
   ['Batman',/^(?:LEGO )?Batman(?:[:\s]|$)/i],
   ['Battlefield',/^Battlefield(?:\s|$)/i],
   ['Call of Duty',/^(?:Call of Duty(?:[:\s]|$)|Campaigns$|Multiplayer$|Warzone & Zombies$)/i],
   ['DOOM',/^DOOM(?:[:\s]|$)/i],
   ['Dying Light',/^Dying Light(?:[:\s]|$)/i],
   ['Far Cry',/^Far Cry(?:\s|$)/i],
   ['Forza',/^Forza(?:[:\s]|$)/i],
   ['Ghost Recon',/^(?:Tom Clancy['’]s )?Ghost Recon(?:[:\s]|$)/i],
   ['Ghost series',/^Ghost of (?:Tsushima|Yotei|Yōtei)(?:[:\s]|$)/i],
   ['God of War',/^God of War(?:[:\s]|$)/i],
   ['Grand Theft Auto',/^(?:Grand Theft Auto|GTA)(?:[:\s]|$)/i],
   ['Horizon',/^Horizon (?:Zero Dawn|Forbidden West)(?:[:\s]|$)/i],
   ['Just Cause',/^Just Cause(?:[:\s]|$)/i],
   ['Kingdom Come',/^Kingdom Come: Deliverance(?:\s|$)/i],
   ['Mafia',/^Mafia(?:[:\s]|$)/i],
   ["Marvel's Spider-Man",/^Marvel['’]s Spider-Man(?:[:\s]|$)/i],
   ['Middle-earth',/^Middle-earth: Shadow of (?:Mordor|War)(?:\s|$)/i],
   ['Metro',/^Metro(?:[:\s]|$)/i],
   ['Movies',/^(?:Minions|Despicable Me)(?:[:\s]|$)/i],
   ['Outlast',/^(?:The )?Outlast(?:[:\s]|$)/i],
   ['Red Dead Redemption',/^Red Dead Redemption(?:[:\s]|$)/i],
   ['Resident Evil',/^Resident Evil(?:[:\s]|$)/i],
   ['Saints Row',/^Saints Row(?:[:\s]|$)/i],
   ['Sleeping Dogs',/^Sleeping Dogs(?:[:\s]|$)/i],
   ['The Forest',/^(?:The Forest|Sons of the Forest)$/i],
   ['The Last of Us',/^The Last of Us(?:[:\s]|$)/i],
   ['Tomb Raider',/^(?:(?:Rise|Shadow) of the )?Tomb Raider(?:[:\s]|$)/i],
   ['Truck Simulator',/^(?:American|Euro) Truck Simulator(?:\s|$)/i],
   ['Watch Dogs',/^Watch Dogs(?:[:\s]|$)/i]
 ];
 const titleOrder=(a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});
 const families=new Map(),standalone=[];
 for(const name of originalFilters.keys()){
   const rule=seriesRules.find(([,pattern])=>pattern.test(name));
   if(!rule){standalone.push(name);continue}
   if(!families.has(rule[0]))families.set(rule[0],[]);
   families.get(rule[0]).push(name);
 }
 const entry=(key,label=key,children=[])=>({key,label,children});
 const savedFilter=groups.Saved;
 delete groups.Saved; // The hosted navigation expects Saved to remain last.
 function addAggregate(title,members,suffix){
   let key=title;
   if(Object.hasOwn(groups,key))key=title+' — '+suffix;
   let index=2;
   while(Object.hasOwn(groups,key))key=title+' — '+suffix+' ('+(index++)+')';
   const filters=members.map(name=>originalFilters.get(name));
   groups[key]=item=>filters.some(match=>match(item));
   return key;
 }
 function assassinEntries(members){
   const ancestor=new Map();
   for(const name of members){
     let parent=members.filter(base=>base!==name&&(name.startsWith(base+': ')||name.startsWith(base+' - ')))
       .sort((a,b)=>b.length-a.length)[0];
     // The original III DLCs are part of the remastered collection's family.
     if(name.startsWith("Assassin's Creed III: ")&&members.includes("Assassin's Creed III Remastered"))
       parent="Assassin's Creed III Remastered";
     if(parent)ancestor.set(name,parent);
   }
   const short=name=>name==="Assassin's Creed"?'Original game':name.replace(/^Assassin['’]s Creed\s+/i,'');
   const make=name=>{
     const children=members.filter(child=>ancestor.get(child)===name).sort(titleOrder);
     if(!children.length)return entry(name,short(name));
     const key=addAggregate(name,[name,...children],'All collections');
     const childLabel=child=>child.startsWith(name)?child.slice(name.length).replace(/^[:\s-]+/,''):
       child.replace(/^Assassin's Creed III:\s*/,'');
     return entry(key,short(name),[entry(name,'Base game'),...children.map(child=>entry(child,childLabel(child)))]);
   };
   return members.filter(name=>!ancestor.has(name)).sort(titleOrder).map(make);
 }
 // The hosted GTA gallery stores several games in the shared Locations group.
 // Use its collection labels (including group-only items such as GTA VI), but
 // always intersect with the original GTA filter so retired views stay hidden.
 function gtaEntries(members){
   const rootMatch=originalFilters.get('Grand Theft Auto');
   const collection=item=>(item.path||'').split(' / ')[0].trim()||item.group;
   const knownOrder=['GTA III','GTA Vice City','GTA San Andreas',
     'GTA IV & Episodes from Liberty City','GTA V','GTA VI'];
   const existing=members.filter(name=>name!=='Grand Theft Auto');
   const titles=new Set(existing);
   for(const item of data){
     if(!item.thumb||!rootMatch(item))continue;
     const title=collection(item);
     if(title&&title!=='Grand Theft Auto'&&(!Object.hasOwn(groups,title)||existing.includes(title)))titles.add(title);
   }
   for(const title of titles){
     // Never overwrite an existing game filter or a non-GTA collection.
     if(!Object.hasOwn(groups,title))
       groups[title]=item=>rootMatch(item)&&collection(item)===title;
   }
   const rank=title=>knownOrder.includes(title)?knownOrder.indexOf(title):knownOrder.length;
   return [...titles].sort((a,b)=>rank(a)-rank(b)||titleOrder(a,b)).map(title=>entry(title));
 }
 // Resident Evil's older catalogue keeps every title in one shared group.
 // Derive only visible, existing game collections from its original filter.
 function residentEntries(members){
   const rootMatch=originalFilters.get('Resident Evil');
   const collection=item=>item.game||(item.path||'').split(' / ')[0].trim();
   const titles=new Set(members.filter(name=>name!=='Resident Evil'));
   for(const item of data){
     if(!item.thumb||!rootMatch(item))continue;
     const title=collection(item);
     if(title&&title!=='Resident Evil'&&/^Resident Evil(?:[:\s]|$)/i.test(title))titles.add(title);
   }
   for(const title of titles){
     const existing=groups[title];
     if(typeof existing!=='function')groups[title]=item=>rootMatch(item)&&collection(item)===title;
   }
   return [...titles].sort(titleOrder).map(title=>entry(title));
 }
 // Keep Square One as one sidebar collection.  The personalized editions have
 // their own main-gallery category and palette subfilters, with no duplicate IDs.
 function squareOneEntries(){
   const square=originalFilters.get('Square One');
   const isPersonal=item=>square(item)&&item.squarePersonalized===true;
   const palette=(style,personal)=>item=>square(item)&&item.squareStyle===style&&Boolean(item.squarePersonalized)===personal;
   const mono='Square One — Black & White',colour='Square One — Vibe Colours';
   const personalized='Square One — Personalized';
   const personalMono=personalized+' — Black & White',personalColour=personalized+' — Vibe Colours';
   groups[mono]=palette('Monochrome',false);
   groups[colour]=palette('Colour',false);
   groups[personalized]=isPersonal;
   groups[personalMono]=palette('Monochrome',true);
   groups[personalColour]=palette('Colour',true);
   return entry('Square One','Square One',[
     entry(mono,'Black & White'),entry(colour,'Vibe Colours'),
     entry(personalized,'Personalized',[entry(personalMono,'Black & White'),entry(personalColour,'Vibe Colours')])
   ]);
 }
 const gameEntries=standalone.map(name=>name==='Square One'?squareOneEntries():entry(name));
 for(const [family,members] of families){
   members.sort(titleOrder);
   if(family==='Grand Theft Auto'&&members.includes(family)){
     gameEntries.push(entry(family,family,gtaEntries(members)));
   }else if(family==='Resident Evil'&&members.includes(family)){
     const children=residentEntries(members);
     const shared=originalFilters.get(family);
     const additional=members.filter(name=>name!==family).map(name=>originalFilters.get(name));
     if(additional.length)groups[family]=item=>shared(item)||additional.some(match=>match(item));
     gameEntries.push(entry(family,family,children));
   }else if(members.length===1&&family!=='Movies'){
     gameEntries.push(entry(members[0]));
   }else{
     const children=family==="Assassin's Creed"?assassinEntries(members):members.map(name=>entry(name));
     gameEntries.push(entry(addAggregate(family,members,'All games'),family,children));
   }
 }
 if(savedFilter)groups.Saved=savedFilter;
 gameEntries.sort((a,b)=>titleOrder(a.label,b.label));
 // Non-game tools remain independent, and the movie collection gets its own folder.
 const tree=[...gameEntries.filter(node=>node.label!=='Movies'),
   ...gameEntries.filter(node=>node.label==='Movies'),
   ...utilities.filter(name=>typeof groups[name]==='function').map(name=>entry(name))];
 // Only top-level franchise or standalone game entries are rendered in the sidebar.
 // Search still indexes every game and DLC; selection happens inside the series.
 const libraryButtons=new Map(),collectionPaths=new Map();
 function indexNode(node,parents=[]){
   const path=[...parents,node];collectionPaths.set(node.key,path);
   for(const child of node.children)indexNode(child,path);
 }
 for(const node of tree)indexNode(node);
 const normalize=value=>String(value).toLowerCase().replace(/’/g,"'").trim();
 function query(){return normalize(search.value)}
 function nodeMatches(node,term){return !term||normalize(node.label+' '+node.key).includes(term)}
 function matchesTree(node,term){return nodeMatches(node,term)||node.children.some(child=>matchesTree(child,term))}
 function refresh(){
   const root=collectionPaths.get(mode)?.[0]?.key||mode;
   for(const [key,button] of libraryButtons)button.setAttribute('aria-current',String(key===root&&!document.body.classList.contains('adIdle')));
 }
 function displayTree(){
   const term=query();
   for(const node of tree)node.element.hidden=!matchesTree(node,term);
 }
 function selectNode(node){
   displayTree();openCollection(node.key);
 }
 function chooseRoot(node){
   const term=query();
   if(!term||nodeMatches(node,term))return selectNode(node);
   const matches=[];
   function find(child){if(nodeMatches(child,term))matches.push(child);for(const nested of child.children)find(nested)}
   for(const child of node.children)find(child);
   const exact=matches.filter(child=>normalize(child.key)===term||normalize(child.label)===term);
   // Clicking a unique game/DLC search result opens it inside the franchise,
   // but never inserts that game as an additional sidebar row.
   return selectNode(exact.length===1?exact[0]:matches.length===1?matches[0]:node);
 }
 // The original hosted GTA and COD catalogues use relative thumbnail paths.
 // Give every library row a fixed icon slot, even if an image is unavailable.
 function libraryIconSource(value){
   if(typeof value!=='string')return '';
   const raw=value.trim();
   if(!raw||raw.startsWith('#')||raw.startsWith('//')||raw.includes('\\'))return '';
   if(/^https:\/\//i.test(raw))return raw;
   // Do not accept other URL schemes such as data: or javascript:.
   if(/^[a-z][a-z0-9+.-]*:/i.test(raw))return '';
   return raw;
 }
 function decorate(button,node){
   const match=groups[node.key];
   const slot=document.createElement('span');slot.className='adLibIcon';slot.setAttribute('aria-hidden','true');
   const fallback=document.createElement('span');fallback.className='adLibFallback';
   const marks={'Grand Theft Auto':'GTA','Call of Duty':'COD','Atomic Heart':'AH','S.T.A.L.K.E.R. 2':'S2','Movies':'MOV','Real world':'RW','ZIP packs':'ZIP'};
   const words=node.label.match(/[a-z0-9]+/gi)||[];
   fallback.dataset.mark=marks[node.label]||(words.length>1?words.slice(0,3).map(word=>word[0]).join(''):words[0]?.slice(0,3)||'•').toUpperCase();
   slot.append(fallback);button.prepend(slot);
   const candidates=[];
   const add=value=>{const source=libraryIconSource(value);if(source&&!candidates.includes(source))candidates.push(source)};
   // Existing Steam cover images are used where already configured.
   const appId=({'Atomic Heart':668580,'GTA V':271590,'S.T.A.L.K.E.R. 2':1643320})[node.key];
   if(appId)add('https://cdn.cloudflare.steamstatic.com/steam/apps/'+appId+'/capsule_184x69.jpg');
   for(const item of data){if(candidates.length>=3)break;if(retired.has(item))continue;if(item.group===node.key)add(item.thumb)}
   if(candidates.length<3)for(const item of data){if(candidates.length>=3)break;if(retired.has(item))continue;if(match(item))add(item.thumb)}
   if(!candidates.length)return;
   const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';
   let index=0;
   const loadSource=()=>{img.classList.remove('adIconLoaded');img.src=candidates[index]};
   img.onload=()=>img.classList.add('adIconLoaded');
   img.onerror=()=>{img.classList.remove('adIconLoaded');if(++index<candidates.length)loadSource();else img.hidden=true};
   slot.append(img);loadSource();
 }
 function appendNode(node,target){
   const holder=document.createElement('div');holder.className='adLibNode';node.element=holder;
   const row=document.createElement('div');row.className='adLibRow'+(node.children.length?' adLibFolder':'');holder.append(row);
   const b=document.createElement('button');b.type='button';b.dataset.game=node.key;
   b.setAttribute('aria-label',node.label);
   const label=document.createElement('span');label.className='adLibLabel';label.textContent=node.label;b.append(label);
   b.onclick=()=>chooseRoot(node);row.append(b);libraryButtons.set(node.key,b);
   decorate(b,node);target.append(holder);
 }
 for(const node of tree)appendNode(node,list);
 search.oninput=displayTree;
 displayTree();refresh();
 const rail=document.createElement('nav');rail.id='adCinemaRail';
 const toolbar=document.createElement('nav');toolbar.id='adCinemaTabs';
 const backdrop=document.createElement('div');backdrop.id='adCinemaBackdrop';document.body.prepend(backdrop);
 function bgUrl(x){return ([x?.url,x?.thumb]).find(u=>typeof u==='string'&&/^https?:\/\//i.test(u))||''}
 const bgKey='afterdark.app.background.v1';
 let pinned='';try{pinned=localStorage.getItem(bgKey)||''}catch{}
 function setBackground(u){pinned=u;try{localStorage.setItem(bgKey,u)}catch{}cinema()}
 function cinema(){
   const selected=typeof mode==='undefined'?'Explore':mode;
   const shot=data.find(x=>bgUrl(x)&&(x.group===selected||(typeof groups[selected]==='function'&&groups[selected](x))))||data.find(x=>bgUrl(x));
   if(shot){const u=String(pinned||bgUrl(shot));if(/^https:\/\//i.test(u))backdrop.style.backgroundImage='linear-gradient(180deg,rgba(8,12,20,.30),rgba(8,12,20,.92)),url('+JSON.stringify(u)+')';}
   refresh();
 }
 function action(label, glyph, fn, target){const b=document.createElement('button');b.textContent=glyph;b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;target.append(b);}
 action('Game library','☷',()=>{search.focus();},rail);

 action('Favourites','♥',()=>{openCollection('Saved')},rail);
 action('Search games','⌕',()=>{panel.classList.add('adExpanded');search.focus()},rail);
 for(const [label,name] of [['Favourites','Saved'],['ZIP packs','ZIP packs']])action(label,label,()=>{openCollection(name)},toolbar);
 const collectionHeading=document.createElement('div');collectionHeading.id='adCollectionHeading';
 const gallery=document.getElementById('grid');
 const seriesTabs=document.createElement('nav');seriesTabs.id='adSeriesTabs';
 seriesTabs.setAttribute('aria-label','Games in selected series');seriesTabs.hidden=true;
 if(gallery)gallery.before(collectionHeading,seriesTabs);else document.body.append(seriesTabs);
 function renderSeriesTabs(name){
   seriesTabs.replaceChildren();
   const path=collectionPaths.get(name);
   if(!path?.[0]?.children.length){seriesTabs.hidden=true;return}
   seriesTabs.hidden=false;
   for(const [depth,parent] of path.entries()){
     if(!parent.children.length)break;
     const row=document.createElement('div');row.className='adSeriesTabRow';
     row.setAttribute('role','group');row.setAttribute('aria-label',parent.label+' collections');
     const tab=(target,label,selected)=>{
       const b=document.createElement('button');b.type='button';b.dataset.seriesGame=target.key;
       b.textContent=label;b.title=target.key;b.setAttribute('aria-pressed',String(selected));
       b.onclick=()=>selectNode(target);
       row.append(b);
     };
     tab(parent,depth?'All collections':'All wallpapers',name===parent.key);
     for(const child of parent.children)tab(child,child.label,path[depth+1]===child);
     seriesTabs.append(row);
   }
 }
 // Hide the hosted featured carousel by locating its dedicated download and preview controls.
 const featured=[...document.querySelectorAll('button,a')].find(b=>b.textContent.includes('Download 4K')&&!gallery?.contains(b));
 if(featured){for(let el=featured.parentElement;el&&el!==document.body;el=el.parentElement){if(el.contains(original)||el.contains(gallery))break;if([...el.querySelectorAll('button,a')].some(b=>b.textContent.trim()==='Preview')&&el.textContent.includes('FEATURED')){el.style.display='none';break}}}
 const welcome=document.createElement('section');welcome.id='adWelcome';welcome.innerHTML='<div> C13 / AFTERDARK </div><h1>WALLPAPERS</h1><p>Select a game from your library</p>';if(gallery)gallery.before(welcome);
 let slideTimer,slideIndex=0,slideToken=0,slideImage=null;
 const pools=new Map();for(const item of data){if(retired.has(item)||!bgUrl(item)||!item.group||!item.name||/zip|reference/i.test(item.group))continue;if(!pools.has(item.group))pools.set(item.group,[]);pools.get(item.group).push(item)}
 const slideGroups=[...pools.keys()];let activeLayer=0;
 welcome.innerHTML='<div class="adSlideImage"></div><div class="adSlideImage"></div><div class="adSlideCaption"><small>AFTERDARK / WALLPAPER SHOWCASE</small><h1></h1><p></p></div>';
 const layers=welcome.querySelectorAll('.adSlideImage');
 function nextSlide(){if((document.hidden||window.afterdarkMinimized)||!document.body.classList.contains('adIdle')||!slideGroups.length)return;const token=++slideToken;let attempts=0;function tryNext(){if(token!==slideToken||(document.hidden||window.afterdarkMinimized)||!document.body.classList.contains('adIdle')||attempts++>=6)return;const group=slideGroups[slideIndex++%slideGroups.length],items=pools.get(group),item=items[Math.floor(Math.random()*items.length)];const source=item.url;if(!source||!/^https?:\/\//i.test(source)){tryNext();return}const img=new Image();slideImage=img;img.decoding='async';img.onload=()=>{if(token!==slideToken||!document.body.classList.contains('adIdle'))return;if((img.naturalWidth<1920||img.naturalHeight<1080)){tryNext();return}const next=1-activeLayer;layers[next].style.backgroundImage='url('+JSON.stringify(img.src)+')';layers[next].classList.add('visible');layers[activeLayer].classList.remove('visible');if(window.afterdarkLowResource)layers[activeLayer].style.backgroundImage='none';activeLayer=next;slideImage=null;welcome.querySelector('h1').textContent=item.name;welcome.querySelector('p').textContent=group;};img.onerror=tryNext;img.src=source;}tryNext()}
 function stopSlides(){clearInterval(slideTimer);slideTimer=null;slideToken++;if(slideImage){slideImage.onload=slideImage.onerror=null;slideImage.removeAttribute('src');slideImage=null}}
 function startSlides(){stopSlides();if((document.hidden||window.afterdarkMinimized)||!document.body.classList.contains('adIdle'))return;if(!layers[activeLayer].classList.contains('visible'))nextSlide();slideTimer=setInterval(nextSlide,15000)}
 document.addEventListener('visibilitychange',startSlides);window.addEventListener('afterdark-visibility',startSlides);
 window.addEventListener('pagehide',stopSlides);
 function openCollection(name){stopSlides();for(const layer of layers){layer.style.backgroundImage='none';layer.classList.remove('visible')}document.body.classList.remove('adIdle');for(const el of idleHidden)el.hidden=false;change(name);const path=collectionPaths.get(name);collectionHeading.textContent=path?.length===1?path[0].label:name;renderSeriesTabs(name);const shot=data.find(x=>bgUrl(x)&&(x.group===name||(typeof groups[name]==='function'&&groups[name](x))));collectionHeading.style.backgroundImage=shot?'linear-gradient(90deg,#080b12e8,#080b1233),url('+JSON.stringify(bgUrl(shot))+')':'none';cinema();window.scrollTo(0,0);try{localStorage.setItem('afterdark.library.selection',name)}catch{}}
 const galleryPreview=preview;
 preview=item=>{galleryPreview(item);const detail=document.getElementById('detail');if(!detail)return;detail.querySelector('#adUseBackground')?.remove();const b=document.createElement('button');b.id='adUseBackground';b.textContent='Set as app background';b.onclick=()=>{const u=bgUrl(item);if(/^https:\/\//i.test(u)){setBackground(u);b.textContent='Background selected'}};detail.append(b)};
 action('Change background','Change background',()=>{const d=document.createElement('dialog');d.style.cssText='color:white;background:#182331;border:1px solid #ffffff44;border-radius:14px;padding:20px;max-width:90vw';const title=document.createElement('h3');title.textContent='App background';d.append(title);const filter=document.createElement('input');filter.placeholder='Search wallpapers';d.append(filter);const game=document.createElement('select');game.setAttribute('aria-label','Game collection');for(const name of ['All games',...new Set(data.filter(x=>bgUrl(x)).map(x=>x.group).filter(Boolean).sort((a,b)=>a.localeCompare(b)))]){const o=document.createElement('option');o.value=name;o.textContent=name;game.append(o)}d.append(game);const choices=document.createElement('select');choices.size=8;choices.style.cssText='display:block;width:100%;margin:12px 0';d.append(choices);function fill(){choices.replaceChildren();for(const item of data.filter(x=>bgUrl(x)&&(game.value==='All games'||x.group===game.value)&&String(x.group+' '+x.name).toLowerCase().includes(filter.value.toLowerCase()))){const o=document.createElement('option');o.value=bgUrl(item);o.textContent=item.group+' — '+item.name;choices.append(o)}}filter.oninput=fill;game.onchange=fill;fill();action('Apply','Apply',()=>{if(choices.value)setBackground(choices.value);d.close()},d);action('Follow game','Follow game',()=>{setBackground('');d.close()},d);action('Cancel','Cancel',()=>d.close(),d);d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal()},toolbar);
 const header=document.querySelector('header');if(header){for(const input of header.querySelectorAll('input')){if((input.placeholder||'').trim().toLowerCase()==='search games, maps and locations'){const wrapper=input.closest('label,.search,.searchbox,.search-box,.search-wrap');const target=wrapper&&header.contains(wrapper)&&wrapper.querySelectorAll('input,button,select').length===1?wrapper:input;target.style.setProperty('display','none','important');}}}if(header){header.after(toolbar);header.classList.add('adPolishedHeader');for(const b of header.querySelectorAll('button'))if(/^(♡|♥)?\s*Saved$/i.test(b.textContent.trim()))b.style.display='none';}else document.body.prepend(toolbar);
 const cinematicStyle=document.createElement('style');cinematicStyle.textContent=`
 #adCinemaBackdrop{position:fixed;inset:0;z-index:-1;background-size:cover;background-position:center;pointer-events:none}
 body{isolation:isolate;background-color:#101620!important}
 #adCinemaRail{position:fixed;top:12px;bottom:12px;left:12px;width:62px;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px 0;background:rgba(12,20,32,.40);backdrop-filter:blur(20px);border:1px solid #ffffff24;border-radius:16px;z-index:31}
 #adCinemaRail button{width:44px;height:44px;border-radius:12px;border:1px solid transparent;background:#ffffff0c;color:inherit;font-size:23px;cursor:pointer}
 #adCinemaRail button:hover{background:#ffffff26;border-color:#ffffff44}
 #adSteamLibrary{left:86px;top:12px;bottom:12px;width:260px;z-index:30;background:rgba(15,24,38,.32);display:flex}
 #adSteamLibrary.adExpanded{display:flex}
 #adCinemaTabs{display:flex;justify-content:center;gap:10px;padding:10px 0 18px}
 #adCinemaTabs button{padding:9px 22px;border-radius:999px;background:#ffffff12;border:1px solid #ffffff30;color:inherit;backdrop-filter:blur(12px);cursor:pointer}
 #adCinemaTabs button:hover{background:#ffffff30}
 #adSeriesTabs{display:flex;flex-direction:column;gap:6px;margin:0 0 14px;min-width:0;max-width:100%;box-sizing:border-box}
 #adSeriesTabs[hidden]{display:none!important}
 #adSeriesTabs .adSeriesTabRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;min-width:0;max-width:100%}
 #adSeriesTabs button{font:600 13px 'Segoe UI',sans-serif;min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:left;min-height:34px;padding:7px 11px;border-radius:7px;border:1px solid #ffffff24;color:inherit;background:#ffffff0c;cursor:pointer}
 #adSeriesTabs button:hover{background:#ffffff18}
 #adSeriesTabs button[aria-pressed=true]{border-color:var(--a,#86a9ef);background:#7699e533;color:inherit}
 #adCollectionHeading{font-size:26px;font-weight:650;letter-spacing:-.5px;padding:20px 0 12px}
 #adSteamLibrary{background:rgba(12,20,32,.48);border-color:#ffffff20}
 #adSteamLibrary button{padding:10px 12px;font-weight:500}
 #adCinemaTabs{justify-content:flex-end;padding:8px 0 12px}
 #adCinemaRail{background:rgba(12,20,32,.48)}
 @media(min-width:760px){body{padding-left:364px!important;padding-right:18px!important}}
 @media(max-width:759px){body{padding-left: min(45vw, 300px)!important}#adSteamLibrary{position:fixed;left:76px;width:calc(min(45vw, 300px) - 90px);padding:6px}}
 #adSteamLibrary,#adCinemaRail{background:rgba(8,10,16,.64);border:1px solid #ffffff30;border-radius:16px;box-shadow:0 12px 40px #0005}
 #adSteamLibrary .adLibTitle{font-size:15px;letter-spacing:1px;color:white}
 #adSteamLibrary button[aria-current=true]{background:linear-gradient(90deg,#a90023aa,#e7002633);border-color:#ff334f;box-shadow:0 0 12px #ff002b55;color:white}
 #adSteamLibrary button{border-radius:8px;min-height:38px}
 #adSteamLibrary .adLibList{scrollbar-color:#d91c39 #15151b}
 #adCinemaTabs button{border-radius:10px;background:#10131dcc;padding:12px 22px}
 #adCinemaTabs button:hover,#adCinemaRail button:hover{border-color:#ff334f;box-shadow:0 0 12px #ff002b55}
 #adCollectionHeading{min-height:130px;display:flex;align-items:flex-end;padding:24px;border:1px solid #ffffff24;border-radius:16px;background-size:cover;background-position:center;font-size:32px;color:white;margin:12px 0 18px}
 #grid img{border-radius:12px}
 #grid{gap:16px}
 #adWelcome{display:none;min-height:55vh;align-content:center;text-align:center;text-shadow:0 4px 24px #000;padding:24px;box-sizing:border-box}
 .adIdle #adWelcome{display:grid;gap:12px}
 #adWelcome{position:relative;overflow:hidden;border-radius:18px;border:1px solid #ffffff30;min-height:clamp(280px,62vh,850px);margin:16px 0;background:#080b12;align-content:end;text-align:left}
 #adWelcome .adSlideImage{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
 #adWelcome .adSlideImage.visible{opacity:1}
 #adWelcome .adSlideCaption{position:relative;z-index:1;padding:clamp(16px,3vw,42px);background:linear-gradient(transparent,#080b12e8);color:white;letter-spacing:normal}
 #adWelcome .adSlideCaption h1{font-size:clamp(22px,3vw,48px);letter-spacing:normal;overflow-wrap:anywhere}
 #adWelcome .adSlideCaption small{color:#ff4055;letter-spacing:.12em}
 #adWelcome h1{font-size:clamp(26px,5vw,76px);letter-spacing:.12em;margin:0;color:white}#adWelcome div{color:#ff4055;letter-spacing:.24em;font-weight:700}
 #adSteamLibrary button{display:flex;align-items:center;gap:9px;flex-shrink:0;min-height:42px;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
 #adSteamLibrary button>.adLibLabel{min-width:0;flex:1}
 #adSteamLibrary .adLibIcon{position:relative;display:grid;place-items:center;width:25px;height:25px;flex:0 0 25px;overflow:hidden;border-radius:5px;background:linear-gradient(145deg,#64768a99,#263344dd);border:1px solid #ffffff22;box-sizing:border-box}
 #adSteamLibrary .adLibFallback{font:700 9px/1 'Segoe UI',sans-serif;letter-spacing:-.2px;color:#f5f7fa;text-align:center}
 #adSteamLibrary .adLibFallback::before{content:attr(data-mark)}
 #adSteamLibrary .adLibIcon img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:4px;opacity:0;margin:0!important}
 #adSteamLibrary .adLibIcon img.adIconLoaded{opacity:1}
 #adSteamLibrary .adLibIcon img[hidden]{display:none!important}
 #adSteamLibrary button[hidden]{display:none!important}
 #adSteamLibrary .adLibNode{min-width:0;flex-shrink:0}
 #adSteamLibrary .adLibRow{display:grid;grid-template-columns:minmax(0,1fr);gap:2px;align-items:center}
 #adSteamLibrary .adLibRow.adLibFolder{grid-template-columns:minmax(0,1fr)}
 #adSteamLibrary .adLibRow>button{min-width:0;width:100%;box-sizing:border-box}
 #adSteamLibrary .adLibFolder>button[data-game]{font-weight:650}
 #adSteamLibrary .adLibNode[hidden]{display:none!important}

 #adCinemaTabs,header{flex-wrap:wrap;min-width:0;gap:8px}header>*{min-width:0;max-width:100%}header input{min-width:0!important;max-width:100%}
 #adCinemaTabs button{padding:10px 14px;white-space:normal}
 #adSteamLibrary,#adCinemaRail{background:linear-gradient(155deg,#11131bd9,#08090cba);border-color:#ff334f44;box-shadow:0 8px 32px #0008}
 @media(max-width:1100px){body{padding-left:250px!important;padding-right:12px!important}#adCinemaRail{width:42px;left:6px}#adCinemaRail button{width:34px;height:34px}#adSteamLibrary{left:54px;width:184px;padding:8px}#adSteamLibrary button{font-size:13px;padding:8px 6px}#adCinemaTabs{justify-content:flex-start}#grid{grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))!important}}
 @media(max-width:620px){body{padding-left:154px!important}#adCinemaRail{display:none}#adSteamLibrary{left:6px;width:138px} #adSteamLibrary .adLibIcon{width:21px;height:21px;flex-basis:21px}#adSteamLibrary .adLibFallback{font-size:8px}#adCinemaTabs button{font-size:12px;padding:7px}#adCollectionHeading{font-size:22px;padding:12px}}

 .adIdle #adAutoPageSentinel,.adIdle #grid,.adIdle #adCollectionHeading,.adIdle [hidden]{display:none!important}
  #adCinemaRail{display:none!important}
 #adSteamLibrary{left:12px!important}
 @media(min-width:1101px){body{padding-left:290px!important}}
 @media(min-width:621px) and (max-width:1100px){body{padding-left:210px!important}#adSteamLibrary{position:fixed;top:12px;bottom:12px;margin:0;max-height:none;width:184px!important}}
 @media(max-width:620px){#adSteamLibrary{position:fixed;top:12px;bottom:12px;margin:0;max-height:none;left:6px!important;width:138px!important}}
  
 .adPolishedHeader,#adCinemaTabs{box-sizing:border-box;width:100%;max-width:none!important;background:rgba(9,12,19,.68);backdrop-filter:blur(18px);border:1px solid #ffffff19;padding:12px 16px!important;margin:0!important}
 .adPolishedHeader{border-radius:14px 14px 0 0;display:flex!important;align-items:center;justify-content:space-between;gap:12px}
 .adPolishedHeader input{background:#ffffff0a!important;border:1px solid #ffffff25!important;border-radius:9px!important}
 #adCinemaTabs{border-top:0;border-radius:0 0 14px 14px;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-bottom:10px!important}
 #adCinemaTabs button{font-size:13px;padding:8px 14px;border-radius:8px;background:#ffffff0b;border:1px solid #ffffff22}
 #adCinemaTabs button:hover{background:#a9002333;border-color:#ff334f}
 @media(max-width:900px){.adPolishedHeader{flex-wrap:wrap;justify-content:flex-start}.adPolishedHeader>*{max-width:100%!important}#adCinemaTabs{justify-content:flex-start;padding:8px!important}}
 `;document.head.append(cinematicStyle);const idleHidden=new Set();if(gallery){for(let el=gallery;el&&el!==document.body;el=el.parentElement){if(el===gallery||el===collectionHeading)idleHidden.add(el);for(const sibling of el.parentElement?.children||[]){if(sibling===welcome||sibling===collectionHeading||sibling.contains(gallery)||sibling.contains(panel)||sibling.contains(toolbar)||sibling.contains(rail)||sibling.matches('header,script,style,#adCinemaBackdrop'))continue;if(sibling.querySelector('select')&&sibling.textContent.includes('All collections'))idleHidden.add(sibling);}}}idleHidden.add(collectionHeading);idleHidden.add(seriesTabs);for(const el of idleHidden)el.hidden=true;document.body.classList.add('adIdle');cinema();refresh();startSlides();
 const fitShowcase=()=>{if(!document.body.classList.contains('adIdle'))return;const top=welcome.getBoundingClientRect().top+window.scrollY;const height=Math.max(220,window.innerHeight-top-12)+'px';if(welcome.style.height!==height){welcome.style.minHeight='0';welcome.style.height=height}};window.addEventListener('resize',fitShowcase);requestAnimationFrame(fitShowcase);
 if(window.chrome?.webview && header && document.getElementById('adLook')){
   const look=document.getElementById('adLook');
   const combined=document.createElement('div');combined.id='adUnifiedToolbar';
   const desktop=document.createElement('div');desktop.id='adDesktopActions';
   for(const [label,command] of [['Live gallery','live'],['On this PC','local'],['Refresh','refresh'],['Check for updates','update'],['Open folder','folder']]){
     action(label,label,()=>window.chrome.webview.postMessage('toolbar:'+command),desktop);
   }
   desktop.firstElementChild.setAttribute('aria-current','page');
   header.after(combined);combined.append(desktop,toolbar,look);
   const unifiedStyle=document.createElement('style');unifiedStyle.textContent=`
     #adUnifiedToolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;margin:0 0 10px;box-sizing:border-box;background:rgba(9,12,19,.85);border:1px solid #ffffff19;border-top:0;border-radius:0 0 14px 14px}
     #adDesktopActions,#adUnifiedToolbar #adCinemaTabs,#adUnifiedToolbar #adLook{display:flex;flex:0 1 auto;flex-wrap:wrap;align-items:center;gap:6px;width:auto!important;min-width:0;max-width:100%;padding:0!important;margin:0!important;border:0;background:none;backdrop-filter:none;justify-content:flex-start}
     #adUnifiedToolbar #adLook{margin-left:auto!important}
     #adUnifiedToolbar button,#adUnifiedToolbar select{font:600 13px 'Segoe UI',sans-serif;padding:8px 12px;border-radius:8px;max-width:100%;white-space:normal;min-height:36px;box-sizing:border-box}
     #adDesktopActions button{background:#ffffff0b;color:inherit;border:1px solid #ffffff22;cursor:pointer}
     #adDesktopActions button[aria-current=page]{background:var(--a,#6550a0);color:#100e17}
     #adDesktopActions button:hover{border-color:var(--a,#6550a0)}
   `;document.head.append(unifiedStyle);
   window.chrome.webview.postMessage('toolbar:ready');
 }
}

// Make the appropriate download option explicit while retaining the original preview.
const basePreview4k=preview;
preview=item=>{
  basePreview4k(item);
  const detail=document.getElementById('detail');
  if(!detail||!window.chrome?.webview)return;
  const btn=detail.querySelector('button[data-dl]');
  if(btn)btn.textContent=(['Square One','GTA VI','BioShock Remastered','BioShock 2 Remastered'].includes(item.group))&&item.native4k?'Download native 4K':'Download enhanced 4K';
};
})();
