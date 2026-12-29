// 在工作区根目录运行，先使用 python test_assets.py 只解包真实 APK 中的 assets。
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const folder=path.join(__dirname,'build','verify','assets');
const app='https://appassets.androidplatform.net/';
const local=new Set(fs.readdirSync(folder));
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const errors=[],unexpected=[],used=new Set();
 try{
 const ctx=await browser.newContext({offline:true,viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'zh-CN'});
 await ctx.route('**/*', route=>{
   const u=route.request().url(),key=u.slice(app.length);
   if(u.startsWith(app)&&local.has(key)&&key!=='formula.pdf'){
     used.add(key);
     return route.fulfill({path:path.join(folder,key)});
   }
   unexpected.push(u.slice(0,140));return route.abort();
 });
 const p=await ctx.newPage();
 await p.addInitScript(()=>{
   window.calls=[];
   window.Mechanics={
      chooseProgress:()=>calls.push('choose'),video:n=>calls.push('video:'+n),saveProgress:s=>{window.backup=s;calls.push('save')},
      takeProgress:()=>window.backup,saveSheet:()=>calls.push('pdf'),printSheet:()=>calls.push('print')
   };
 });
 p.setDefaultTimeout(6500);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,250))});
 p.on('console',m=>{if(m.type()==='error'){const msg=m.text().slice(0,160);errors.push(msg);console.error(msg)}});
 const go=async hash=>{await p.evaluate(h=>{history.replaceState(null,'','#'+h);render()},hash)};
 const tap=async act=>p.locator('[data-act="'+act+'"]').first().tap();
 const check=async fn=>a.ok(await p.evaluate(fn),fn.toString());
 const shot=async name=>p.screenshot({path:path.join(__dirname,'build',name+'.png')});
 await p.goto(app+'index.html');await p.evaluate(()=>document.fonts.ready);
 await check(()=>document.querySelector('#main h1')&&!st.master.length&&!st.saved.length&&!Object.keys(st.notes).length&&!practiced()&&!st.run&&!sourceFiles.length);
 await shot('phone-home');
 const result=await p.evaluate(async()=>{
   const bad=[],links=new Set(),views=['home','topics','quiz','formulas','sheet','saved','errors',
     ...lessons.map(l=>'learn/'+l.id),...papers.map(q=>'paper/'+q.id),...indices(0,2).map(n=>'papers/'+n),...indices(0,4).flatMap(n=>['videos/'+n,'library/'+n])];
   for (const hash of views){
      history.replaceState(null,'','#'+hash);render();
      if(!document.querySelector('main').textContent.trim()||document.querySelector('main').textContent.includes('undefined'))bad.push(hash);
      if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)bad.push([hash,'page too wide',innerWidth,document.documentElement.clientWidth,document.documentElement.scrollWidth]);
      for(const link of document.querySelectorAll('a[href]')){
         const href=link.getAttribute('href');if(href.startsWith('#'))continue;
         if(!/^https:\/\/www\.bilibili\.com\/video\/BV1U6T7zeEAA\/\?p=\d+$/.test(href)){bad.push(href);continue}
         if(!links.has(href)){links.add(href);link.click()}
      }
   }
   for(const src of Object.values(figures)){const img=new Image();img.src=src;await img.decode();if(!img.naturalWidth)bad.push(src)}
   openSearch();search('偏心轮');if(document.querySelectorAll('#results a').length<2)bad.push('search');modal.close();
   for(const [i,group] of hwTitles.entries())for(let j=1;j<=group.length;j++){preview(i+'-'+j);await modal.querySelector('img').decode();if(modal.querySelector('a[href]'))bad.push('files');modal.close()}
   history.replaceState(null,'','#session');startQuiz('all');
   for(let k=0;k<quizBank.length;k++){answer(quizBank[k].ans);document.querySelector('[data-act="advance"]').click()}
   if(practiced()!==56||wrongIDs().length)bad.push('quiz');
   if(!indices(1,34).every(i=>calls.includes('video:'+i)))bad.push('missing video bridge');
   return {bad,views:views.length,lessons:lessons.length,videoLinks:links.size,assets:Object.keys(figures).length,papers:papers.length,homework:hwTitles.flat().length,quiz:practiced()};
 });
 console.log(result); a.deepEqual(result.bad,[]); a.equal(result.videoLinks,34);
 await go('learn/3');await tap('master:3');await tap('note:t3');await p.fill('.notebox','检查加速度 & 圆周运动 <img src=x onerror=alert(1)>');await tap('savenote:t3');
 await go('sheet');await tap('pdf');await tap('print');
 await shot('phone-sheet');
 await tap('data');await tap('download');await tap('import-backup');
 await check(()=>calls.slice(-4).join(',')==='pdf,print,save,choose');
 await p.evaluate(()=>getBackup('{"hello":false}'));await check(()=>document.querySelector('#filemsg').textContent.includes('无法识别'));
 await p.evaluate(()=>{st.master=[];st.notes={};persist();dataDialog();getBackup(Mechanics.takeProgress())});
 await check(()=>!st.master.length&&pending.master[0]===3);
 await tap('confirm-import');await p.reload();
 await check(()=>st.master[0]===3&&practiced()===56&&st.notes.t3.startsWith('检查加速度'));
 await go('saved');await check(()=>!document.querySelector('img[src=x]'));
 await go('learn/3');await shot('phone-learn');
 await go('library/0');await tap('hw:0-1');await p.locator('dialog img').evaluate(x=>x.decode());await shot('phone-homework');await tap('close');
 for(let i=0;i<3;i++){
   await p.setViewportSize({width:[320,412,800][i],height:764});
   await go('papers/'+i);await tap('mt-begin:'+i);await p.fill('[name=mins]','45');
   await p.locator('#mock-setup button[type=submit]').tap();await p.waitForURL(u=>u.hash==='#mock/'+i);
   await check(()=>st.mocks[route()[1]].mins===45);await tap('mt-done');await tap('mt-jump:1');await tap('mt-toggle');
   await p.reload();await check(()=>st.mocks[route()[1]].mode==='paused');
   await tap('mt-toggle');await tap('mt-finish');await tap('mt-submit');
   await check(()=>st.mocks[route()[1]].mode==='finished');
   for(const input of await p.locator('input[data-grade]').all())await input.fill(await input.getAttribute('max'));
   await check(()=>document.querySelector('#mockscore h2').innerText.includes('100 / 100'));
 }
 await p.evaluate(async()=>{await Promise.all([...document.fonts].map(f=>f.load()));await document.fonts.ready});
 a.deepEqual(unexpected,[]);a.deepEqual(errors,[]);
 console.log({offlineResources:used.size,externalRequests:unexpected.length,errors:errors.length,mocks:3});
 a.equal(used.size,local.size-1);
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

