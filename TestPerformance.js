// Exercise the actual injected paging wrapper with controlled host API and
// IntersectionObserver events. No network or display is needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('ui/atomic.js','utf8');
const start = source.indexOf(" if(typeof limit==='number'&&typeof IntersectionObserver");
const end = source.indexOf(' const priorDownload=download,priorPreview=preview',start);
assert(start>=0&&end>start);
let callback, images=[], calls=0;
const fields={q:{value:''},sub:{value:''},order:{value:'A-Z'}};
const placeholder={hidden:true,setAttribute(){}};
const grid={hidden:false,after(){},
 querySelectorAll(selector){return selector==='article img'?images:images.map(()=>({}))}};
const events={};
const document={hidden:false,body:{classList:{contains:()=>false}},
 createElement:()=>placeholder,addEventListener:(name,fn)=>events[name]=fn};
const sandbox={grid,document,window:{addEventListener:(name,fn)=>events[name]=fn},
 by:id=>fields[id],mode:'Explore',limit:24,results:[],
 IntersectionObserver:class { constructor(cb){callback=cb}observe(){}unobserve(){} },
 render(){calls++;sandbox.results=Array.from({length:fields.q.value?12:2101},(_,i)=>i);
   images=sandbox.results.slice(0,sandbox.limit).map(()=>({}));}};
vm.createContext(sandbox);
vm.runInContext(source.slice(start,end),sandbox);
sandbox.render();
assert.equal(images.length,72);
assert.equal(sandbox.results.length,2101);
assert(images.every(i=>i.loading==='lazy'&&i.decoding==='async'));
assert.equal(placeholder.hidden,false);
callback([{isIntersecting:true}]);
assert.equal(images.length,144);
document.hidden=true;
callback([{isIntersecting:true}]);
assert.equal(images.length,144);
document.hidden=false;
sandbox.window.afterdarkMinimized=true;
callback([{isIntersecting:true}]);
assert.equal(images.length,144);
sandbox.window.afterdarkMinimized=false;
fields.q.value='a game';
sandbox.render();
assert.equal(images.length,12);
assert.equal(placeholder.hidden,true);
const previousCalls=calls;
callback([{isIntersecting:true}]);
assert.equal(calls,previousCalls);
fields.q.value='';
sandbox.mode='Square One';
sandbox.render();
assert.equal(images.length,72);
while(!placeholder.hidden)callback([{isIntersecting:true}]);
assert.equal(images.length,2101);
assert.equal(sandbox.results.length,2101);
console.log('Performance regression: 72 cards initially, 2101 reachable, pause/resume and search verified.');
// Parse both scripts embedded in the local gallery too.
const local=fs.readFileSync('ui/index.html','utf8');
for(const [,script] of local.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
