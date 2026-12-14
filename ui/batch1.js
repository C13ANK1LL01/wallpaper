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
const nav=document.createElement('div');
nav.style.cssText='display:flex;flex-wrap:wrap;gap:6px;padding:8px 0';
nav.setAttribute('aria-label','Game collections');
for(const name of Object.keys(groups).filter(n=>typeof groups[n]==='function'&&n!=='Saved')){
 if([...document.querySelectorAll('button')].some(b=>b.textContent.trim()===name))continue;
 const button=document.createElement('button');button.textContent=name;
 button.onclick=()=>change(name);nav.append(button);
}
if(nav.childElementCount)document.querySelector('header')?.after(nav);
})();
