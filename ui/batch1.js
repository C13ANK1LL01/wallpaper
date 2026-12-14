;(()=>{
// Publisher-supplied Steam screenshots, pinned and verified by the Windows release build.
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
    path:shot.game+' / Official Steam screenshot / '+
      (native?'Native 3840 × 2160':'3840 × 2160 upscale from '+shot.width+' × '+shot.height),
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
  if(description)description.textContent=item.path+' · Publisher-supplied Steam image';
  if(button)button.textContent=item.native4k?'Download native 4K JPG':'Download 3840 × 2160 upscale';
};
const previousDownload=download;
download=async item=>{
  if(!item.batchOne)return previousDownload(item);
  if(!window.chrome?.webview?.postMessage)throw Error('Open this wallpaper in the Afterdark desktop app to download.');
  // Only the identifier crosses the bridge. Native code selects the pinned URL and checksum.
  window.chrome.webview.postMessage('batch1:'+item.id);
};
render();
const nav=document.querySelector('main #nav')||document.querySelector('#nav');
if(nav){
 const names=[...new Set(batch.map(item=>item.game))];
 nav.classList.add('ad-glass-library');
 document.body.classList.add('ad-glass-layout');
 const sync=()=>{
  for(const b of nav.querySelectorAll('button'))if(b.textContent.trim()==='GTA V')b.remove();
  for(const name of names){
   if([...nav.querySelectorAll('button')].some(b=>b.textContent.trim()===name))continue;
   const button=document.createElement('button');
   button.type='button';button.textContent=name;
   button.onclick=()=>{change(name);for(const b of nav.querySelectorAll('button'))b.classList.toggle('active',b.textContent.trim()===name);};
   const saved=[...nav.querySelectorAll('button')].find(b=>b.textContent.trim()==='Saved');
   nav.insertBefore(button,saved||null);
  }
 };
 sync();
 new MutationObserver(sync).observe(nav,{childList:true});
 const style=document.createElement('style');
 style.textContent=`
 body.ad-glass-layout main{box-sizing:border-box;max-width: none!important;width:auto!important;margin-left:264px!important;padding-left:24px!important;padding-right:24px!important}
 body.ad-glass-layout main #nav.ad-glass-library{position:fixed!important;left:12px;top:92px;bottom:12px;width:240px;box-sizing:border-box;z-index:20;display:flex!important;flex-direction:column;flex-wrap:nowrap!important;overflow-y:auto!important;gap:5px!important;padding:12px!important;margin:0!important;border:1px solid #ffffff25;border-radius:16px!important;background:linear-gradient(145deg,#ffffff12,#14121e99)!important;backdrop-filter:blur(22px);box-shadow:0 12px 36px #0005;scrollbar-width:thin}
 body.ad-glass-layout main #nav.ad-glass-library:before{content:"GAME LIBRARY";font-size:11px;letter-spacing:2px;color:#ffffff99;padding:10px 8px}
 body.ad-glass-layout main #nav.ad-glass-library button{flex:0 0 auto!important;width:100%;text-align:left;min-height:38px!important;padding:10px 12px!important;border-radius:8px!important;background:#ffffff08;border:1px solid transparent;white-space:normal!important;line-height:1.25}
 body.ad-glass-layout main #nav.ad-glass-library button:hover{background:#ffffff16;border-color:#ffffff30}
 body.ad-glass-layout main #nav.ad-glass-library button.active{background:color-mix(in srgb,var(--a,#ff9955) 25%,#191722aa)!important;color:#fff!important;border-color:var(--a,#ff9955)!important;box-shadow:inset 3px 0 var(--a,#ff9955)}
 @media(max-width:800px){body.ad-glass-layout main{margin-left:0!important;padding:12px!important}body.ad-glass-layout main #nav.ad-glass-library{position:static!important;width:auto;max-height:240px;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}}
 `;
 document.head.append(style);
}
})();
