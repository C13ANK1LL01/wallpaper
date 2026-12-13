(()=>{
const items=/*LOCAL_ITEMS*/[];
const section=document.createElement('section');
section.style.cssText='margin:18px 0 28px;color:inherit';
const heading=document.createElement('h3');
heading.textContent='Atomic Heart · 4K on this PC';
const row=document.createElement('div');
row.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px';
section.append(heading,row);
for(const [i,[name,src]] of items.entries()){
 const b=document.createElement('button');
 b.style.cssText='display:block;overflow:hidden;padding:0 0 12px;border-radius:14px;background:#201e2a;color:white;border:1px solid #ffffff22;font:600 15px Segoe UI;cursor:pointer';
 const img=document.createElement('img');img.src=src;img.style.cssText='display:block;width:100%;margin-bottom:12px';
 b.append(img,name);b.onclick=()=>window.chrome.webview.postMessage('atomic:'+i);row.append(b)
}
function sync(){
 const grid=document.getElementById('grid'),q=document.getElementById('q');
 if(!grid||document.getElementById('title')?.textContent.trim()!=='Atomic Heart'){if(section.isConnected)section.remove();return}
 const term=(q?.value||'').trim().toLowerCase();
 for(const b of row.children)b.style.display=('atomic heart '+b.textContent.toLowerCase()).includes(term)?'block':'none';
 section.hidden=![...row.children].some(b=>b.style.display==='block');
 if(grid.previousElementSibling!==section)grid.before(section)
}
new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,characterData:true});document.addEventListener('input',sync);sync()
})()
