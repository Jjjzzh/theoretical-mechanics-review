// 整卷训练。计时由时间戳恢复，关页不改变已交卷状态。
function examQuestions(n){return papers.filter(q=>q.set===n)}
function cleanMocks(input){
 const mocks={};
 for(let n=0;n<sets.length;n++){
  const r=input?.[n],qs=examQuestions(n);
  if(!r||!['doing','paused','finished'].includes(r.mode))continue;
  const mins=readNum(r.mins,1,360,90),now=Date.now();
  const spent=Math.min(mins*60000,Math.max(0,Number(r.spent)||0));
  const from=Math.min(now,Math.max(0,Number(r.from)||now));
  const done=qs.filter(q=>Array.isArray(r.done)&&r.done.includes(q.id)).map(q=>q.id),scores={};
  qs.forEach(q=>{let v=r.scores?.[q.id];if(typeof v==='number'&&v>=0&&v<=q.score)scores[q.id]=v});
  mocks[n]={mode:r.mode,mins,spent,from,done,index:readNum(r.index,0,qs.length-1,0),scores}
 }
 return mocks;
}
function elapsed(r){return Math.max(0,Math.min(60000*r.mins,r.spent+(r.mode==='doing'?Date.now()-r.from:0)))}
function remainingSeconds(r){return Math.ceil(Math.max(0,60000*r.mins-elapsed(r))/1000)}
function examStatus(r){
 return r?.mode==='finished'?'查看自评':r?'继续计时练习':'整卷计时'
}
function checkDeadline(n){
 const r=st.mocks[n];
 if(r&&r.mode==='doing'&&remainingSeconds(r)===0){
  r.spent=60000*r.mins;r.mode='finished';persist();return true
 }
 return false
}
function mockLaunch(n,again=false){
 pop(again?'重新计时练习':'整卷计时',`<p>${fullSets[n]}，共 ${examQuestions(n).length} 题。准备好纸笔，交卷后按解析自行给分。</p>
 <form id="mock-setup" data-set="${n}"><label>练习时长（分钟）<input name="mins" type="number" min="1" max="360" step="1" value="${st.mocks[n]?.mins||90}" required></label><p class="caption">这是自选练习时长。切换页面或关闭窗口后计时继续，点暂停可保留剩余时间。时间到后，下次查看时进入自评。</p>
 ${again?'<p class="warn">开始新一轮会替换这份试卷的上次计时和自评记录，保留错题和笔记。</p>':''}
 <div class="dialogfoot">${b('close','取消','btn','type="button"')}<button type="submit" class="btn blue">${ic('clock',17)} 开始计时</button></div></form>`,'mock-dialog')
}
function mockStart(n,mins){
 st.mocks[n]={mode:'doing',mins,from:Date.now(),spent:0,done:[],index:0,scores:{}};persist();modal.close();go('mock/'+n)
}
function mockScore(qs,r){
 const graded=qs.filter(q=>q.id in r.scores),sum=total(graded.map(q=>r.scores[q.id]));
 if(graded.length<qs.length)return `<h2>已评 ${graded.length} / ${qs.length} 题</h2><p>逐题展开参考解，在题目右侧填写得分。自评会自动保存。</p>`;
 const by=modules.map((m,i)=>{
  const sub=qs.filter(q=>part(q.t[0])===i);
  if(!sub.length)return '';
  return `<span class="tag tone${i}">${m}　${total(sub.map(q=>r.scores[q.id]))} / ${total(sub.map(q=>q.score))}</span>`
 }).join('');
 return `<h2>自评总分 ${sum} / 100</h2><div class="actions">${by}</div>`
}
function mockPage(n){
 const qs=examQuestions(n),r=st.mocks[n];
 if(!r)return exams(n);
 checkDeadline(n);
 const q=qs[r.index],paused=r.mode==='paused',done=r.done.includes(q.id),label=fullSets[n];
 const pre=trail('papers/'+n,sets[n],r.mode==='finished'?'交卷自评':'整卷计时');
 if(r.mode==='finished'){
  return pre+pageTitle('试卷自评',label+'　·　用时 '+dur(Math.round(elapsed(r)/1000))+'　·　已标作答 '+r.done.length+' / '+qs.length,b('mt-again:'+n,ic('reset')+'再练一次'))+
  `<div class="plate mockresult" id="mockscore">${mockScore(qs,r)}</div>
  <div class="plate gradelist">${qs.map(item=>`<section>
    <div class="spread"><h3>${item.n}. ${item.title} ${!r.done.includes(item.id)?'<small>未标作答</small>':''}</h3><label><input type="number" min="0" max="${item.score}" value="${r.scores[item.id]??''}" step="0.5" aria-label="第 ${item.n} 题自评分" data-grade="${n}-${item.id}" placeholder="得分"> / ${item.score} 分</label></div>
    <details class="reveal"><summary>${ic('listcheck')}对照题目与解析 ${ic('down',15)}</summary><p class="stem">${math(item.question)}</p>
    <div class="figures">${item.pic.map(k=>pic(k,item.title+'原图')).join('')}</div>
    ${solutionFigures(item)+stepList(item.steps)}<div class="example"><p>${math(item.result)}</p></div>
    <div class="actions"><a href="#paper/${item.id}" class="btn">单题复盘</a>${b('review:'+item.id,ic('errors')+(has('review',item.id)?'移出错题本':'加入错题本'))}<a class="textlink" href="#learn/${item.t[0]}">${lessons[item.t[0]-1].name}${ic('right',15)}</a></div>
    </details>
  </section>`).join('')}</div>
  <div class="spread gradefoot"><a href="#papers/${n}" class="btn">返回原卷</a><a href="#errors" class="btn blue">打开错题本 ${ic('arrow',16)}</a></div>`
 }
 return pre+`<div class="mocklayout"><aside class="plate timercard"><h3>${sets[n]}</h3><p>${paused?'已暂停':'剩余时间'}</p><strong id="mock-clock">${dur(remainingSeconds(r))}</strong>
 <div class="numbers">${qs.map((item,i)=>b('mt-jump:'+i,item.n,`${i===r.index?'on':r.done.includes(item.id)?'done':''}`,`aria-label="第 ${item.n} 题"`)).join('')}</div>
 <p>已标作答 ${r.done.length} / ${qs.length} 题</p><div class="actions">${b('mt-toggle',paused?'继续':'暂停')}${b('mt-finish','交卷','btn blue')}</div></aside>
 <article class="plate article testpaper">${paused?`<div class="empty">${ic('clock',36)}<h2>计时已暂停</h2><p>可以稍后从历年真题页继续。</p>${b('mt-toggle','继续答题','btn blue')}</div>`:`<div class="spread">${tag(part(q.t[0]),'第'+cn[q.n-1]+'题')}<b>${q.score} 分</b></div><h1>${q.title}</h1>
 <p class="stem">${math(q.question)}</p>
 <div class="figures">${q.pic.map(k=>pic(k,q.title+'原图')).join('')}</div>
 <p class="caption">请在纸上完成作图和推导。点击“已作答”记录本题进度。</p>
 <div class="spread stepnav">${r.index?b('mt-jump:'+(r.index-1),'上一题'):'<span></span>'}${b('mt-done',ic(done?'ok':'check')+(done?'取消已答':'已作答'),'btn '+(done?'good':'blue'))}${r.index===qs.length-1?b('mt-finish','交卷'):b('mt-jump:'+(r.index+1),'下一题')}</div>`}
 </article></div>`
}
function handleMock(op,k){
 const n=readNum(route()[1],0,2,0),r=st.mocks[n],qs=examQuestions(n);
 if(op==='mt-again'||op==='mt-begin'){mockLaunch(+k,op==='mt-again');return}
 if(!r||r.mode==='finished')return;
 if(checkDeadline(n)){render();return}
 if(op==='mt-finish'){pop('交卷并查看解析？',`<p>已标作答 ${r.done.length} / ${qs.length} 题。交卷将停止本轮计时，进入逐题自评。</p><div class="dialogfoot">${b('close','返回试卷')}${b('mt-submit','确认交卷','btn blue')}</div>`);return}
 if(op==='mt-submit'){r.spent=elapsed(r);r.mode='finished';modal.close()}
 if(op==='mt-toggle'){
  if(r.mode==='doing'){r.spent=elapsed(r);r.mode='paused'}
  else{r.from=Date.now();r.mode='doing'}
 }
 if(op==='mt-done'){
  const id=qs[r.index].id;if(r.done.includes(id))r.done=r.done.filter(x=>x!==id);else r.done.push(id)
 }
 if(op==='mt-jump')r.index=readNum(k,0,qs.length-1,0);
 persist();render(op==='mt-done')
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='mock-setup')return;
 e.preventDefault();mockStart(+e.target.dataset.set,+e.target.elements.mins.value)
});
document.addEventListener('input',e=>{
 const code=e.target.dataset.grade;
 if(!code)return;
 const [n,i]=code.split('-').map(Number),r=st.mocks[n],v=e.target.value;
 if(v!==''&&e.target.checkValidity())r.scores[i]=+v;else delete r.scores[i];
 persist();$('#mockscore').innerHTML=mockScore(examQuestions(n),r)
});
function clockTick(){
 const [page,n]=route();
 if(page!=='mock'||!st.mocks[n]||st.mocks[n].mode!=='doing')return;
 if(checkDeadline(n)){render();toast('练习计时结束，已进入自评。');return}
 const clock=$('#mock-clock');
 if(clock)clock.textContent=dur(remainingSeconds(st.mocks[n]))
}
setInterval(clockTick,500);
document.addEventListener('visibilitychange',clockTick);

