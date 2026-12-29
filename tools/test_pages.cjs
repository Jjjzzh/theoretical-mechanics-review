// 使用 node tools/test_pages.cjs 检查静态文件。附加公开站点 URL 可核对部署。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const docs = path.resolve(__dirname,'../docs');
const published = process.argv[2];
let base = published;
const http = require('node:http');
const log = (...args) => console.log(...args);
(async()=>{
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge',headless:true});
  let server;
  try {
    if (!published) {
      const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.pdf':'application/pdf'};
      server=http.createServer((req,res)=>{
        const url = new URL(req.url,'http://127.0.0.1');
        if (!url.pathname.startsWith('/mechanics/')) {res.writeHead(404);res.end();return}
        const src = path.resolve(docs,decodeURIComponent(url.pathname.slice(11))||'index.html');
        if (!src.startsWith(docs+path.sep) || !fs.existsSync(src) || !fs.statSync(src).isFile()) {res.writeHead(404);res.end();return}
        res.writeHead(200,{'Content-Type':types[path.extname(src)]||'application/octet-stream'});
        fs.createReadStream(src).pipe(res);
      });
      await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
      base='http://127.0.0.1:'+server.address().port+'/mechanics/';
    }
    const ctx = await browser.newContext({acceptDownloads:true,locale:'zh-CN',viewport:{width:1210,height:772}});
    const p = await ctx.newPage();
    const errors = [], outside=[];
    p.on('pageerror',e=>{log(e.message);errors.push(e.message)});
    p.on('request',r=>{if (!r.url().startsWith(base)) outside.push(r.url().slice(0,150))});
    p.on('response',r=>{if (r.status()>=400) errors.push([r.status(),r.url().slice(0,120)])});
    await p.goto(base+'#learn/8/demo',{waitUntil:'load',timeout:85000});
    await p.waitForSelector('.lab',{timeout:12000});
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(300);
    const pos = await p.locator('.lab').boundingBox();
    log('lab y:',pos.y);
    assert.ok(pos.y>=60 && pos.y<300);
    if (!published && process.env.CAPTURE) await p.screenshot({path:'.tmp/desktop.png'});
    const info = await p.evaluate(async()=>{
      const failures=[];
      const go = path=>{history.replaceState(null,'','#'+path);render()};
      const pages=['home','topics','papers','quiz','videos','library','formulas','saved','sheet','errors',...lessons.map(x=>'learn/'+x.id),...papers.map(x=>'paper/'+x.id)];
      for (const path of pages){
        go(path);
        if (!document.querySelector('main').innerText.trim() || document.querySelector('.katex-error')) failures.push(path);
        if (document.querySelector('.lab')) {
          const lab=document.querySelector('input[data-lab]');
          const before=document.querySelector('#lab-output').innerHTML;
          lab.value=lab.max;
          lab.dispatchEvent(new Event('input',{bubbles:true}));
          if (before===document.querySelector('#lab-output').innerHTML) failures.push(path+' slider');
        }
      }
      go('videos');
      const urls=[...new Set([...document.querySelectorAll('main a[href*="bilibili"]')].map(a=>a.href))];
      if(!urls.every(x=>x.startsWith('https://www.bilibili.com/video/BV1U6T7zeEAA/?p='))) failures.push('course');
      const pics=Object.values(figures);
      for(let i=0;i<pics.length;i+=6) await Promise.all(pics.slice(i,i+6).map(async src=>{
        const im=new Image();im.src=src;
        try {await im.decode()} catch(error){failures.push(src)}
      }));
      go('sheet');
      return {failures,links:urls.length,pages:pages.length,lessons:lessons.length,practice:quizBank.length,papers:papers.length,demos:Object.keys(labs).length,images:pics.length};
    });
    log(info);
    assert.deepEqual(info.failures,[]);
    assert.equal(info.links,34);assert.equal(info.images,64);assert.equal(info.demos,5);
    const downloading=p.waitForEvent('download');
    await p.locator('[data-act=pdf]').click();
    assert.deepEqual(fs.readFileSync(await (await downloading).path()),fs.readFileSync(path.join(docs,'review-a4.pdf')));
    for(const width of [320,375,412]){
      await p.setViewportSize({width,height:812});
      const bad=await p.evaluate(()=>{
        const failed=[];
        for(const path of ['home','quiz','topics','sheet','library','videos','formulas',...lessons.map(x=>'learn/'+x.id),...papers.map(x=>'paper/'+x.id)]){
          history.replaceState(null,'','#'+path);render();
          if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)failed.push(path);
        }
        return failed;
      });
      assert.deepEqual(bad,[],'Overflow on '+width+': '+bad.join(','));
    }
    assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
    log('Passed',base);
  } finally {await browser.close();if(server)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
