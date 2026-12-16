;(()=>{
// Publisher-supplied screenshots and movie images, verified by the Windows release build.
// This adds to the hosted Live Gallery without touching its existing collections or saved IDs.
if(typeof data==='undefined'||!Array.isArray(data)||typeof groups==='undefined'||
   typeof render!=='function'||typeof preview!=='function'||typeof download!=='function')return;
const batch=/*BATCH1_SHOTS*/[];
if(!batch.length)return;
const oldSaved=groups.Saved;
delete groups.Saved;
for(const game of new Set(batch.map(item=>item.game)))
  groups[game]=item=>item.group===game;
for(const shot of batch){
  if(!Number.isSafeInteger(shot.id)||data.some(item=>item.id===shot.id))continue;
  const native=shot.width===3840&&shot.height===2160;
  const item={
    id:shot.id,name:shot.name,group:shot.game,
    path:shot.game+' / '+(shot.game==='Minions'?'Official movie image':'Official screenshot')+' / '+
      (native?'Native 3840 × 2160 source':'3840 × 2160 export from '+shot.width+' × '+shot.height),
    thumb:shot.thumb,url:shot.url,links:[],pack:'',fresh:true,
    batchOne:true,resolution:shot.width+' × '+shot.height,native4k:native
  };
  data.push(item);
  Object.defineProperty(data,item.id,{value:item});
}
if(oldSaved)groups.Saved=oldSaved;
const previousPreview=preview;
preview=item=>{
  previousPreview(item);
  if(!item.batchOne)return;
  const detail=document.getElementById('detail');
  if(!detail)return;
  const photo=detail.querySelector('img'),description=detail.querySelector('p'),button=detail.querySelector('button[data-dl]');
  if(photo){photo.src=item.url;photo.alt=item.name+' · '+item.group;}
  if(description)description.textContent=item.path+' · Enhanced 4K export available';
  if(button)button.textContent='Download enhanced 4K JPG';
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
 panel.innerHTML='<div class="adLibTitle">LIBRARY</div><input type="search" aria-label="Filter game library" placeholder="Find a game…"><div class="adLibList"></div>';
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
 const fixed=['Grand Theft Auto','Campaigns','Multiplayer','Warzone & Zombies','Real world','Artwork','ZIP packs','References'];
 const names=[...new Set([...fixed.filter(n=>n==='Saved'||n==='Explore'||typeof groups[n]==='function'),...Object.keys(groups).filter(n=>n!=='Explore'&&n!=='Saved'&&!fixed.includes(n)&&typeof groups[n]==='function').sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))])];
 function refresh(){for(const b of list.children)b.setAttribute('aria-current',String(b.dataset.game===mode));}
 for(const name of names){const b=document.createElement('button');b.dataset.game=name;const label=document.createElement('span');label.textContent=name;b.append(label);b.title=name;b.onclick=()=>{openCollection(name)};list.append(b);const shot=data.find(x=>x.group===name&&x.thumb);const appId=({'Atomic Heart':668580,'GTA V':271590,'S.T.A.L.K.E.R. 2':1643320})[name];if(appId){const img=document.createElement('img');img.src='https://cdn.cloudflare.steamstatic.com/steam/apps/'+appId+'/capsule_184x69.jpg';img.alt='';img.style.cssText='width:25px;height:25px;object-fit:cover;border-radius:5px;vertical-align:middle;margin-right:9px';img.onerror=()=>{img.remove();const icon=document.createElement('span');icon.textContent=name==='Atomic Heart'?'⚛':name==='GTA V'?'V':'S2';icon.style.cssText='display:inline-block;width:25px;margin-right:9px;text-align:center';b.prepend(icon)};b.prepend(img)}else if(shot&&/^https?:\/\//i.test(shot.thumb)){const img=document.createElement('img');img.src=shot.thumb;img.alt='';img.loading='lazy';img.style.cssText='width:25px;height:25px;object-fit:cover;border-radius:5px;vertical-align:middle;margin-right:9px';b.prepend(img)}}
 search.oninput=()=>{for(const b of list.children)b.hidden=!b.textContent.toLowerCase().includes(search.value.toLowerCase());for(const b of list.children)b.style.display=b.hidden?'none':''};
 refresh();
 const rail=document.createElement('nav');rail.id='adCinemaRail';
 const toolbar=document.createElement('nav');toolbar.id='adCinemaTabs';
 const backdrop=document.createElement('div');backdrop.id='adCinemaBackdrop';document.body.prepend(backdrop);
 function bgUrl(x){return [x?.url,x?.thumb].find(u=>typeof u==='string'&&/^https?:\/\//i.test(u))||''}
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
 if(gallery)gallery.before(collectionHeading);
 // Hide the hosted featured carousel by locating its dedicated download and preview controls.
 const featured=[...document.querySelectorAll('button,a')].find(b=>b.textContent.includes('Download 4K')&&!gallery?.contains(b));
 if(featured){for(let el=featured.parentElement;el&&el!==document.body;el=el.parentElement){if(el.contains(original)||el.contains(gallery))break;if([...el.querySelectorAll('button,a')].some(b=>b.textContent.trim()==='Preview')&&el.textContent.includes('FEATURED')){el.style.display='none';break}}}
 const welcome=document.createElement('section');welcome.id='adWelcome';welcome.innerHTML='<div> C13 / AFTERDARK </div><h1>WALLPAPERS</h1><p>Select a game from your library</p>';if(gallery)gallery.before(welcome);
 let slideTimer,slideIndex=0,slideToken=0;
 const pools=new Map();for(const item of data){if(!bgUrl(item)||!item.group||!item.name||/zip|reference/i.test(item.group))continue;if(!pools.has(item.group))pools.set(item.group,[]);pools.get(item.group).push(item)}
 const slideGroups=[...pools.keys()];let activeLayer=0;
 welcome.innerHTML='<div class="adSlideImage"></div><div class="adSlideImage"></div><div class="adSlideCaption"><small>AFTERDARK / WALLPAPER SHOWCASE</small><h1></h1><p></p></div>';
 const layers=welcome.querySelectorAll('.adSlideImage');
 function nextSlide(){if(!document.body.classList.contains('adIdle')||!slideGroups.length)return;const token=++slideToken;let attempts=0;function tryNext(){if(token!==slideToken||!document.body.classList.contains('adIdle')||attempts++>=16)return;const group=slideGroups[slideIndex++%slideGroups.length],items=pools.get(group),item=items[Math.floor(Math.random()*items.length)];if(!item.url||!/^https?:\/\//i.test(item.url)){tryNext();return}const img=new Image();img.onload=()=>{if(token!==slideToken||!document.body.classList.contains('adIdle'))return;if(img.naturalWidth<1920||img.naturalHeight<1080){tryNext();return}const next=1-activeLayer;layers[next].style.backgroundImage='url('+JSON.stringify(img.src)+')';layers[next].classList.add('visible');layers[activeLayer].classList.remove('visible');activeLayer=next;welcome.querySelector('h1').textContent=item.name;welcome.querySelector('p').textContent=group;};img.onerror=tryNext;img.src=item.url;}tryNext()}
 function openCollection(name){clearInterval(slideTimer);slideToken++;document.body.classList.remove('adIdle');for(const el of idleHidden)el.hidden=false;change(name);collectionHeading.textContent=name;const shot=data.find(x=>bgUrl(x)&&(x.group===name||(typeof groups[name]==='function'&&groups[name](x))));collectionHeading.style.backgroundImage=shot?'linear-gradient(90deg,#080b12e8,#080b1233),url('+JSON.stringify(bgUrl(shot))+')':'none';cinema();window.scrollTo(0,0);try{localStorage.setItem('afterdark.library.selection',name)}catch{}}
 const galleryPreview=preview;
 preview=item=>{galleryPreview(item);const detail=document.getElementById('detail');if(!detail)return;detail.querySelector('#adUseBackground')?.remove();const b=document.createElement('button');b.id='adUseBackground';b.textContent='Set as app background';b.onclick=()=>{const u=bgUrl(item);if(/^https:\/\//i.test(u)){setBackground(u);b.textContent='Background selected'}};detail.append(b)};
 action('Change background','Change background',()=>{const d=document.createElement('dialog');d.style.cssText='color:white;background:#182331;border:1px solid #ffffff44;border-radius:14px;padding:20px;max-width:90vw';const title=document.createElement('h3');title.textContent='App background';d.append(title);const filter=document.createElement('input');filter.placeholder='Search wallpapers';d.append(filter);const game=document.createElement('select');game.setAttribute('aria-label','Game collection');for(const name of ['All games',...new Set(data.filter(x=>bgUrl(x)).map(x=>x.group).filter(Boolean).sort((a,b)=>a.localeCompare(b)))]){const o=document.createElement('option');o.value=name;o.textContent=name;game.append(o)}d.append(game);const choices=document.createElement('select');choices.size=8;choices.style.cssText='display:block;width:100%;margin:12px 0';d.append(choices);function fill(){choices.replaceChildren();for(const item of data.filter(x=>bgUrl(x)&&(game.value==='All games'||x.group===game.value)&&String(x.group+' '+x.name).toLowerCase().includes(filter.value.toLowerCase()))){const o=document.createElement('option');o.value=bgUrl(item);o.textContent=item.group+' — '+item.name;choices.append(o)}}filter.oninput=fill;game.onchange=fill;fill();action('Apply','Apply',()=>{if(choices.value)setBackground(choices.value);d.close()},d);action('Follow game','Follow game',()=>{setBackground('');d.close()},d);action('Cancel','Cancel',()=>d.close(),d);d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal()},toolbar);
 const header=document.querySelector('header');if(header){for(const input of header.querySelectorAll('input')){if((input.placeholder||'').trim().toLowerCase()==='search games, maps and locations'){const wrapper=input.closest('label,.search,.searchbox,.search-box,.search-wrap');const target=wrapper&&header.contains(wrapper)&&wrapper.querySelectorAll('input,button,select').length===1?wrapper:input;target.style.setProperty('display','none','important');}}}if(header){header.after(toolbar);header.classList.add('adPolishedHeader');for(const b of header.querySelectorAll('button'))if(/^(♡|♥)?\s*Saved$/i.test(b.textContent.trim()))b.style.display='none';}else document.body.prepend(toolbar);
 list.addEventListener('click',()=>{cinema();refresh()});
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
 #adSteamLibrary button span{min-width:0;flex:1}#adSteamLibrary button span:not(:last-child){flex:0 0 25px}#adSteamLibrary button img{flex:0 0 25px;margin:0!important}
 #adSteamLibrary button[hidden]{display:none!important}
 #adCinemaTabs,header{flex-wrap:wrap;min-width:0;gap:8px}header>*{min-width:0;max-width:100%}header input{min-width:0!important;max-width:100%}
 #adCinemaTabs button{padding:10px 14px;white-space:normal}
 #adSteamLibrary,#adCinemaRail{background:linear-gradient(155deg,#11131bd9,#08090cba);border-color:#ff334f44;box-shadow:0 8px 32px #0008}
 @media(max-width:1100px){body{padding-left:250px!important;padding-right:12px!important}#adCinemaRail{width:42px;left:6px}#adCinemaRail button{width:34px;height:34px}#adSteamLibrary{left:54px;width:184px;padding:8px}#adSteamLibrary button{font-size:13px;padding:8px 6px}#adCinemaTabs{justify-content:flex-start}#grid{grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))!important}}
 @media(max-width:620px){body{padding-left:154px!important}#adCinemaRail{display:none}#adSteamLibrary{left:6px;width:138px}#adSteamLibrary button img{display:none}#adCinemaTabs button{font-size:12px;padding:7px}#adCollectionHeading{font-size:22px;padding:12px}}

 .adIdle #grid,.adIdle #adCollectionHeading,.adIdle [hidden]{display:none!important}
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
 `;document.head.append(cinematicStyle);const idleHidden=new Set();if(gallery){for(let el=gallery;el&&el!==document.body;el=el.parentElement){if(el===gallery||el===collectionHeading)idleHidden.add(el);for(const sibling of el.parentElement?.children||[]){if(sibling===welcome||sibling===collectionHeading||sibling.contains(gallery)||sibling.contains(panel)||sibling.contains(toolbar)||sibling.contains(rail)||sibling.matches('header,script,style,#adCinemaBackdrop'))continue;if(sibling.querySelector('select')&&sibling.textContent.includes('All collections'))idleHidden.add(sibling);}}}idleHidden.add(collectionHeading);for(const el of idleHidden)el.hidden=true;document.body.classList.add('adIdle');cinema();for(const b of list.children)b.setAttribute('aria-current','false');nextSlide();slideTimer=setInterval(nextSlide,15000);
 const fitShowcase=()=>{if(!document.body.classList.contains('adIdle'))return;const top=welcome.getBoundingClientRect().top+window.scrollY;welcome.style.minHeight='0';welcome.style.height=Math.max(220,window.innerHeight-top-12)+'px';};window.addEventListener('resize',fitShowcase);new ResizeObserver(fitShowcase).observe(document.body);requestAnimationFrame(fitShowcase);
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

// Make the enhancement option explicit while retaining the original preview.
const basePreview4k=preview;
preview=item=>{
  basePreview4k(item);
  const detail=document.getElementById('detail');
  if(!detail||!window.chrome?.webview)return;
  const btn=detail.querySelector('button[data-dl]');
  if(btn)btn.textContent='Download enhanced 4K';
};
})();
