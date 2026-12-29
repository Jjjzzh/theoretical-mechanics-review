const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
const name="理论力学复习-分享版.html",folder=path.resolve(__dirname,"../dist");
assert.ok(fs.existsSync(path.join(folder,name)));
const file=pathToFileURL(path.join(folder,name)).href;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const ctx=await browser.newContext({offline:true,acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],requests=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(file))requests.push(r.url().slice(0,100))});
 p.setDefaultTimeout(5000);await p.goto(file);await p.evaluate(()=>document.fonts.ready);
 const result=await p.evaluate(async()=>{
 const bad=[],bili=new Set(),paths=['home','topics','quiz','formulas','sheet','saved','errors',...lessons.map(l=>'learn/'+l.id),...papers.map(q=>'paper/'+q.id),...indices(0,2).map(n=>'papers/'+n),...indices(0,4).flatMap(n=>['videos/'+n,'library/'+n])];
 if(st.saved.length||st.master.length||st.videos.length||st.run||Object.keys(st.notes).length||Object.keys(st.answers).length)bad.push('not fresh');
 for(const hash of paths){
  history.replaceState(null,'','#'+hash);render();
  if(!document.querySelector('main').textContent.trim()||document.querySelector('main').textContent.includes('undefined'))bad.push(hash);
  for(const a of document.querySelectorAll('a[href]')){
   const href=a.getAttribute('href');if(href.startsWith('#'))continue;
   if(href.startsWith('https://www.bilibili.com/video/BV1U6T7zeEAA/?p='))bili.add(href);else bad.push(href);
  }
 }
 for(const src of Object.values(figures)){const img=new Image();img.src=src;await img.decode()}
 openSearch();search('偏心轮');if(document.querySelectorAll('#results a').length<2)bad.push('no search results');modal.close();
 for(const [i,group] of hwTitles.entries())for(let j=1;j<=group.length;j++){preview(i+'-'+j);await modal.querySelector('img').decode();if(modal.querySelector('a[href]'))bad.push('file reference');modal.close()}
 history.replaceState(null,'','#session');startQuiz('all');
 for(let k=0;k<quizBank.length;k++){answer(quizBank[k].ans);document.querySelector('[data-act="advance"]').click()}
 if(practiced()!==56||wrongIDs().length)bad.push('quiz');
 history.replaceState(null,'','#sheet');render();
 return {bad,paths:paths.length,videoLinks:bili.size,imageAssets:Object.keys(figures).length,quiz:practiced(),homework:hwTitles.flat().length};
 });
 console.log(result);assert.deepEqual(result.bad,[]);assert.equal(result.videoLinks,34);
 const download=p.waitForEvent('download');await p.locator('[data-act=pdf]').click();const pdf=await download;
 assert.deepEqual(fs.readFileSync(await pdf.path()),fs.readFileSync(path.resolve(__dirname,'../docs/review-a4.pdf')));
 await p.reload();assert.equal(await p.evaluate(()=>practiced()),56);console.log({errors,requests});assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 await ctx.close();}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
