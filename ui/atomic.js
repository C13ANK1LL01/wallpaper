(()=>{
if(window.afterdarkAtomic)return;
const items=/*LOCAL_ITEMS*/[],game='Atomic Heart (2023)',by=id=>document.getElementById(id)
const grid=by('grid'),count=by('count'),title=by('title')
if(!grid||!count||!title)return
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