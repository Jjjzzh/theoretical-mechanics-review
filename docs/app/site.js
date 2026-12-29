
const $=s=>document.querySelector(s);
const key='stu-mechanics-review-26-share-v1';
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const math=s=>String(s).split('$').map((s,i)=>i%2?katex.renderToString(s,{displayMode:false,throwOnError:true,strict:'ignore',trust:false}):safe(s)).join('');
const num=n=>String(n).padStart(2,'0'),total=arr=>arr.reduce((a,b)=>a+b,0);
const ratio=(n,d)=>d?Math.round(n*100/d):0;
const pct=(n,d)=>ratio(n,d)+'%';
const bar=(n,d)=>`<div class="bar" aria-label="${n} / ${d}"><i style="width:${pct(n,d)}"></i></div>`;
const dur=n=>{n=Math.round(n); return (n>=3600?Math.floor(n/3600)+':':'')+num(Math.floor(n%3600/60))+':'+num(n%60)};
const readable=n=>{n=Math.round(n);return n===0?'0 分钟':(n>=3600?Math.floor(n/3600)+' 小时 ':'')+(n<60?n+' 秒':Math.floor(n%3600/60)+' 分钟')};
const indices=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const source=()=>'';
const localFile=prefix=>sourceFiles.find(f=>f.startsWith(prefix));
const videoTitle=i=>videos[i-1][0].replace(/^考点\d+-[\d.]*\s*/,'').replace('【全免费】考试不挂科，期末突击课！','课程导览');
const vidUrl=i=>'https://www.bilibili.com/video/BV1U6T7zeEAA/?p='+i;
const videoTime=ns=>total(ns.map(n=>videos[n-1][1]));
const listJoin=(a,fn)=>a.map(fn).join('');
const section=(name,url='',label='查看全部')=>`<div class="linehead"><h2>${name}</h2>${url?`<a class="textlink" href="#${url}">${label} ${ic('right',15)}</a>`:''}</div>`;
const b=(act,label,cls='btn',extra='')=>`<button class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const pageTitle=(title,desc='',action='')=>`<div class="pagehead"><div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${action}</div>`;
const blank=(icon,title,tip,link,name)=>`<div class="empty plate">${ic(icon,36)}<h2>${title}</h2><p>${tip}</p><a class="btn blue" href="#${link}">${name} ${ic('arrow',16)}</a></div>`;
const flavor=p=>' tone'+p;
const tag=(p,name)=>`<span class="tag${flavor(p)}">${name||modules[p]}</span>`;
const readNum=(v,min,max,fallback)=>Number.isInteger(+v)&&+v>=min&&+v<=max?+v:fallback;
const modal=$('#modal');
let timer, local=true;
function toast(s){$('.toast').textContent=s;$('.toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('.toast').classList.remove('show'),2400)}
function validKey(s){
 return typeof s==='string'&&/^[tpqv][1-9]\d?$/.test(s)&&+s.slice(1)<=({t:14,p:17,q:56,v:34})[s[0]]
}
function normalize(s){
 const list=(v,test)=>Array.isArray(v)?[...new Set(v.filter(test))]:[];
 const numbers=(v,n)=>list(v,i=>Number.isInteger(i)&&i>=1&&i<=n);
 const answers={},notes={};
 for(const [k,v] of Object.entries(s.answers||{}))if(/^\d+$/.test(k)&&+k>0&&+k<=56&&typeof v==='boolean')answers[+k]=v;
 for(const [k,v] of Object.entries(s.notes||{}))if(validKey(k)&&typeof v==='string'&&v.trim())notes[k]=v.slice(0,8000);
 let run=null;
 if(s.run&&Array.isArray(s.run.ids)){
  const ids=numbers(s.run.ids,56),responses={};
  if(ids.length){
   for(const i of ids){const r=s.run.responses?.[i];if(typeof r==='number'&&Number.isFinite(r))responses[i]=r}
   run={ids,responses,i:readNum(s.run.i,0,ids.length,0),mode:typeof s.run.mode==='string'?s.run.mode.slice(0,30):'自测练习'}
  }
 }
 return {mocks:cleanMocks(s.mocks),master:numbers(s.master,14),videos:numbers(s.videos,34),solved:numbers(s.solved,17),review:numbers(s.review,17),saved:list(s.saved,validKey),last:readNum(s.last,1,14,1),speed:[1,1.25,1.5,1.75,2].includes(s.speed)?s.speed:1,answers,notes,run}
}
function loadState(){try{return normalize(JSON.parse(localStorage.getItem(key)||'{}'))}catch{local=false;return normalize({})}}
let st=loadState();
function persist(){try{localStorage.setItem(key,JSON.stringify(st));local=true}catch{local=false;toast('浏览器未能保存进度，请在页底导出备份。')}}
const has=(group,n)=>st[group].includes(n);
function flip(group,n){if(has(group,n))st[group]=st[group].filter(x=>x!==n);else st[group].push(n);persist()}
const wrongIDs=()=>quizBank.filter(q=>st.answers[q.id]===false).map(q=>q.id);
const practiced=()=>Object.keys(st.answers).length;
const nextTopic=()=>!has('master',st.last)?st.last:(lessons.find(l=>l.id>st.last&&!has('master',l.id))||lessons.find(l=>!has('master',l.id)))?.id||st.last;
const nextPart=p=>partIDs[p].find(n=>!has('master',n))||partIDs[p][0];
const tabs=(pairs,active)=>`<div class="tabs">${pairs.map(([k,l])=>`<a class="${active===k?'active':''}" href="#${k}" ${active===k?'aria-current="page"':''}>${l}</a>`).join('')}</div>`;
const mark=(id,wide=false)=>b('mark:'+id,ic('mark',19)+(wide?has('saved',id)?'已收藏':'收藏':''),'mark'+(wide?' btn':' iconbtn')+(has('saved',id)?' saved':''),`aria-label="${has('saved',id)?'取消收藏':'收藏'}" title="${has('saved',id)?'取消收藏':'收藏'}" aria-pressed="${has('saved',id)}"`);
const actionsFor=id=>`<div class="actions">${b('note:'+id,ic('note',18)+(st.notes[id]?'查看笔记':'记笔记'),'btn')+mark(id,true)}</div>`;
function nav(view){
 const links=[['home','复习首页'],['topics','考点学习'],['papers','历年真题'],['quiz','自测练习'],['videos','视频课程'],['library','资料库']];
 $('#header').innerHTML=`<div class="shell headrow"><a href="#home" class="brand">${logo}理论力学</a><nav>${links.map(([id,name])=>`<a href="#${id}" ${id===view?'class="chosen" aria-current="page"':''} aria-label="${name}"><span>${name}</span><small>${({home:'首页',topics:'考点',papers:'真题',quiz:'自测',videos:'视频',library:'资料'})[id]}</small></a>`).join('')}</nav><div class="topactions">${b('search',ic('search',19)+'<span>搜索考点、题目</span><kbd>/</kbd>','search','aria-label="搜索考点、题目"')}<a class="iconbtn" href="#saved" aria-label="我的收藏和笔记" title="我的收藏和笔记">${ic('mark',22)}</a></div></div>`;
 $('#footer').innerHTML=`<span>理论力学　/　MEC2201A　·　${sheetPDF==='review-a4.pdf'?'在线版':'单文件版'}</span><span>${local?'进度保存在此浏览器':'当前仅临时保存'} ${b('data',ic('save',16)+'进度备份','textlink')}</span>`
}
function home(){
 const t=nextTopic(),finished=st.master.length===14;
 const hero=`<section class="hero"><div class="blue-grid"></div>${machine()}<div class="herocopy"><div class="term"><i></i>MEC2201A <em></em>2026–2027 秋季学期</div>
 <h1>理论力学期末复习</h1><p>${finished?'已掌握全部 14 个考点，试试独立完成一套真题。':`${st.master.length||st.last!==1?'继续学习':'从这里开始'}<span class="divide"></span>${num(t)}　${lessons[t-1].name}`}</p>
 <div class="heroactions"><a class="btn white" href="#${finished?'papers':'learn/'+t}">${finished?'真题练习':st.master.length||st.last!==1?'继续复习':'开始复习'} ${ic('arrow',19)}</a>${b('start:random',ic('shuffle',18)+'随机自测','btn ghost')}</div>
 </div></section>`;
 const cards=modules.map((m,p)=>{
  const n=partIDs[p].filter(i=>has('master',i)).length;
  return `<a class="module plate${flavor(p)}" href="#learn/${nextPart(p)}"><div class="split"><h3>${m}</h3>${ic('upRight',18)}</div>${motif(p)}<div class="modulefoot"><span>已掌握 ${n} / ${partIDs[p].length} 个考点</span> <b>${pct(n,partIDs[p].length)}</b></div>${bar(n,partIDs[p].length)}</a>`
 }).join('');
 const shortcuts=[['formulas','formula','公式速查','blue'],['sheet','print','A4 速记表','teal'],['errors','errors','错题本','orange'],['saved','mark','收藏与笔记','violet']];
 const head=`<div class="homemain">${section('复习路线','topics','全部考点')}<div class="modulegrid">${cards}</div>
 <div class="below">${section('历年真题','papers')}<div class="plate examsummary">${sets.map((s,i)=>setRow(i)).join('')}</div></div></div>`;
 const aside=`<aside class="homeside">${section('学习进度')}<div class="plate dashboard">
 <div class="dashrow"><div class="ring" style="--p:${pct(st.master.length,14)}"><div><strong>${pct(st.master.length,14)}</strong><small>考点掌握</small></div></div>
 <div class="counts">${[['已掌握考点',st.master.length,14],['已练自测题',practiced(),56],['已看视频',st.videos.length,34]].map(([l,n,d])=>`<div><span>${l}</span><b>${n} <i>/ ${d}</i></b></div>`).join('')}</div></div>
 <div class="dashfoot">${ic('clockback',17)}<span>${st.run&&st.run.i<st.run.ids.length?'有一组未完成的自测':wrongIDs().length+st.review.length?`${wrongIDs().length+st.review.length} 道题待重练`:st.master.length===14?'全部考点已掌握':'下个考点 · '+lessons[t-1].name}</span><a href="#${st.run&&st.run.i<st.run.ids.length?'session':wrongIDs().length+st.review.length?'errors':'learn/'+t}" aria-label="继续学习">${ic('right',17)}</a></div>
 </div><div class="below">${section('快捷工具')}<div class="tools plate">${shortcuts.map(([url,icon,name,c])=>`<a href="#${url}"><i class="ibox ${c}">${ic(icon,20)}</i>${name}${url==='errors'&&wrongIDs().length+st.review.length?`<small>${wrongIDs().length+st.review.length}</small>`:''}${ic('right',16)}</a>`).join('')}</div></div></aside>`;
 return hero+`<div class="homegrid">${head+aside}</div>`
}
function setRow(i){
 checkDeadline(i);
 const qs=papers.filter(q=>q.set===i),n=qs.filter(q=>has('solved',q.id)).length,m=st.mocks[i];
 const pending=m&&m.mode!=='finished';
 return `<a class="setrow" href="#${pending?'mock':'papers'}/${i}"><div class="papericon${flavor(i)}">${ic('exam',23)}</div><div class="grow"><h3>${fullSets[i]}</h3><p>${qs.length} 道大题　·　${total(qs.map(q=>q.score))} 分　·　${pending?'<strong class="activeExam">继续计时练习</strong>':i?'含答案与复核':'含分步推导'}</p></div><span class="light">${pending?(m.mode==='paused'?'已暂停':'计时中'):'已完成 '+n+'/'+qs.length}</span>${ic('right',18)}</a>`
}
function topicRow(l,brief=false){
 const ok=has('master',l.id);
 return `<a class="topicrow" href="#learn/${l.id}"><span class="num ${ok?'done':''}">${ok?ic('check',17):num(l.id)}</span><div class="grow"><h3>${l.name}</h3>${brief?'':`<p>${l.lead}</p>`}</div>${brief?'':`<span class="duration">${ic('movie',16)}${dur(videoTime(l.v))}</span>`}${ic('right',17)}</a>`
}
function topics(){
 return pageTitle('考点学习','14 个考点按课堂顺序编排。每节都有推导提示、例题和四道自测。',`<a class="btn blue" href="#formulas">${ic('formula')}公式速查</a>`)+listJoin(modules,(m,p)=>`<section class="stack">${section(m)}<div class="plate">${partIDs[p].map(i=>topicRow(lessons[i-1])).join('')}</div></section>`)
}
function sideNav(t){
 return `<aside class="plate outline"><h3>${ic('book',20)} 考点目录</h3>${listJoin(modules,(m,p)=>`<details ${part(t)===p?'open':''}><summary>${m} <span>${partIDs[p].filter(i=>has('master',i)).length}/${partIDs[p].length}</span>${ic('down',14)}</summary>${listJoin(partIDs[p],i=>`<a class="${i===t?'on':''}" href="#learn/${i}"><span>${has('master',i)?ic('ok',16):num(i)}</span>${lessons[i-1].name}</a>`)}</details>`)}<a class="sidetool" href="#formulas">${ic('formula',17)} 公式速查</a></aside>`
}
const stepList=rows=>`<ol class="steps">${listJoin(rows,([l,s])=>`<li><h4>${l}</h4><p>${math(s)}</p></li>`)}</ol>`;
const formulasOf=l=>`<div class="formulaList">${l.formulas.map(([title,f,exp])=>`<div><h4>${title}</h4><div class="equation">${math(f)}</div><p>${math(exp)}</p></div>`).join('')}</div>`;
const trail=(url,label,title)=>`<div class="trail"><a href="#${url}">${ic('left',16)}${label}</a><span>/</span>${title}</div>`;
const hwLink=code=>{
 const [m,n]=code.split('-').map(Number);
 return b('hw:'+code,`<small>${modules[m]} P${n}</small><span>${hwTitles[m][n-1]}</span>${ic('zoom',16)}`,'hwrow');
};
function lesson(i){
 const l=lessons[i-1],done=has('master',i),qs=papers.filter(q=>q.t.includes(i));
 st.last=i;persist();
 const ref=[...l.ppt.map(s=>localFile(s)),...l.ch.map(n=>localFile('第'+n+'章'))];
 return trail('topics','考点学习',modules[part(i)]+'　/　'+num(i))+`<div class="splitpage">${sideNav(i)}<div class="reading">
 <article class="plate article"><div class="split">${tag(part(i),modules[part(i)]+' · '+num(i))}${actionsFor('t'+i)}</div><h1>${l.name}</h1><p class="intro">${l.lead}</p>
 <div class="quicklearn">${b('jump:lesson-videos',ic('movie',17)+'配套视频 '+l.v.length+' 集')}${b('start:t'+i,ic('quiz',17)+'考点自测')}${b('jump:lesson-work',ic('file',17)+'作业原题')}${labs[i]?b('jump:lab-output',ic('lab',17)+'互动演示'):''}</div>
 <h2>核心公式与条件</h2>${formulasOf(l)}
 <h2>解题步骤</h2>${stepList(l.steps)}
 <div class="example"><h3>${ic('light',19)} ${l.example[0]}</h3><p>${math(l.example[1])}</p></div>
 ${makeLab(i)}
 <div class="warn"><b>易错点</b>${math(l.tip)}</div>
 <div class="lessonfoot">${b('start:t'+i,ic('quiz')+'考点自测 · 4 题','btn blue')}${b('master:'+i,ic(done?'ok':'check')+(done?'已掌握':'标为已掌握'),'btn '+(done?'good':''))}</div>
 </article>
 <section id="lesson-videos" class="plate subarticle">${section('对应视频','videos','课程目录')}${l.v.map(videoRow).join('')}</section>
 ${qs.length?`<section class="plate subarticle">${section('相关真题','papers')}${qs.map(q=>paperRow(q,true)).join('')}</section>`:''}
 <section id="lesson-work" class="plate subarticle">${section('配套作业','library')}${l.hw.map(hwLink).join('')}</section>
 <div class="spread">${i>1?`<a href="#learn/${i-1}" class="btn">${ic('left',16)} 上一考点</a>`:'<span></span>'}<a class="btn blue" href="#${i===14?'papers':'learn/'+(i+1)}">${i===14?'历年真题':'下一考点'} ${ic('right',16)}</a></div></div></div>`
}


const cn=['一','二','三','四','五','六'];
const paperLabel=q=>sets[q.set]+' · 第'+cn[q.n-1]+'题';
function paperRow(q,showSet=false){
 return `<a class="topicrow prows" href="#paper/${q.id}"><span class="num ${has('solved',q.id)?'done':''}">${has('solved',q.id)?ic('check',18):num(q.n)}</span><div class="grow"><h3>${q.title}</h3><p>${showSet?paperLabel(q):q.t.map(n=>lessons[n-1].name).join('、')}</p></div>${has('review',q.id)?'<span class="flag">待重练</span>':''}<b class="score">${q.score} 分</b>${ic('right',17)}</a>`;
}
function exams(n){
 checkDeadline(n);
 const mock=st.mocks[n];
 const qs=papers.filter(q=>q.set===n);
 return pageTitle('历年真题','先在纸上独立作答，再看提示和推导。大题由你对照解法标记完成。',`<a class="btn" href="#errors">${ic('errors')} 我的错题</a>`)+tabs(sets.map((k,i)=>['papers/'+i,k]),'papers/'+n)+
 `<div class="plate article"><div class="spread"><h2 style="margin:0">${fullSets[n]}</h2>${source(localFile(paperSource[n]),n?'原卷与答案':'原试卷')}</div>
 <div class="metaWithAction"><div class="meta">共 ${qs.length} 道大题　·　${total(qs.map(q=>q.score))} 分　·　已完成 ${qs.filter(q=>has('solved',q.id)).length} / ${qs.length}</div>${mock?`<a class="btn blue" href="#mock/${n}">${ic('clock')}${examStatus(mock)}</a>`:b('mt-begin:'+n,ic('clock')+'整卷计时','btn blue')}</div>
 ${n===0?`<div class="dist"><div><i></i>静力学 30 分</div><div><i></i>运动学 30 分</div><div><i></i>动力学 40 分</div></div>`:''}
 ${qs.map(q=>paperRow(q)).join('')}
 <p class="caption">${n?'按原卷题干整理。遇到原答案与平衡式不一致的地方，推导中会单独说明。':'分值来自这份往年试卷，供安排练习使用。本卷未附标准答案，以下为独立推导的参考解。'}</p></div>
`;
}
function pic(k,desc){
 return `<button type="button" class="figure ${k==='0-2'?'cube':''}" data-act="image:${k}" aria-label="放大${desc}"><img src="${figures[k]}" alt="${desc}"><span>${ic('zoom',17)}</span></button>`;
}
function paperDetail(id){
 const q=papers[id-1],ns=papers.filter(o=>o.set===q.set),src=localFile(paperSource[q.set]),done=has('solved',id),review=has('review',id);
 return trail('papers/'+q.set,sets[q.set],'第'+cn[q.n-1]+'题')+`<div class="paperlayout"><div class="reading">
 <article class="plate article"><div class="split"><div class="actions">${tag(part(q.t[0]))}<b>${q.score} 分</b></div>${actionsFor('p'+id)}</div>
 <h1>${q.title}</h1><p class="stem">${math(q.question)}</p>
 ${q.pic.length?`<div class="figures">${q.pic.map(k=>pic(k,q.title+'原图')).join('')}</div>`:''}
 <details class="reveal"><summary>${ic('light',20)} 看一点提示 ${ic('down',18)}</summary><p>${math(q.hint)}</p></details>
 <details class="reveal solve"><summary>${ic('listcheck',20)} 查看分步解析 ${ic('down',18)}</summary>
 <p class="caption">${q.set?'结合原卷答案整理，计算按图示条件复核。':'参考推导 · 原试卷未附标准答案'}</p>
 ${solutionFigures(q)}${stepList(q.steps)}<div class="example"><h3>参考结果</h3><p>${math(q.result)}</p></div>
 ${q.answers.length?`<details class="reveal"><summary>原答案图 ${ic('down',18)}</summary>${q.answers.map(k=>pic(k,'原卷答案图')).join('')}</details>`:''}
 </details>
 <div class="lessonfoot">${b('solved:'+id,ic(done?'ok':'check')+(done?'已完成':'标为已完成'),'btn '+(done?'good':'blue'))}${b('review:'+id,ic('errors')+(review?'移出错题本':'加入错题本'),'btn')}</div>
 </article>
 <div class="spread">${q.n>1?`<a class="btn" href="#paper/${id-1}">${ic('left',16)} 上一题</a>`:'<span></span>'}<a class="btn" href="#${q.n===ns.length?'papers/'+q.set:'paper/'+(id+1)}">${q.n===ns.length?'回到试卷':'下一题'} ${ic('right',16)}</a></div>
 </div>
 <aside class="paperaside">
 <div class="plate"><h3>${sets[q.set]}</h3><div class="numbers">${ns.map(o=>`<a class="${o.id===id?'on':has('solved',o.id)?'done':''}" href="#paper/${o.id}">${o.n}</a>`).join('')}</div>${source(src,q.set?'查看原卷和答案':'打开原试卷')}</div>
 <div class="plate"><h3>考点回顾</h3>${q.t.map(i=>topicRow(lessons[i-1],true)).join('')}${q.hw?`<h3>相关作业</h3>${hwLink(q.hw)}`:''}</div>
 <div class="plate"><h3>配套视频</h3>${[...new Set(q.t.flatMap(i=>lessons[i-1].v))].sort((a,b)=>a-b).map(videoRow).join('')}</div>
 </aside></div>`;
}
function videoRow(i){
 const seen=has('videos',i);
 return `<div class="videorow ${seen?'seen':''}"><a href="${vidUrl(i)}" target="_blank" rel="noopener noreferrer" title="在哔哩哔哩打开 P${i}"><span class="pl">${ic('play',16)}</span><small>P${num(i)}</small><span class="grow">${safe(videoTitle(i))}</span>${ic('upRight',15)}<time>${dur(videos[i-1][1])}</time></a>${b('videos:'+i,ic('check',14),'watched',`title="${seen?'取消已看':'标记已看'}" aria-label="P${i} ${seen?'取消已看':'标记已看'}" aria-pressed="${seen}"`)}</div>`
}
function videoPage(arg){
 const n=readNum(arg,0,4,0),sp=st.speed;
 const groups=[indices(1,34),indices(2,19),indices(20,25),indices(26,33),[1,34]],ids=groups[n],left=ids.filter(i=>!has('videos',i)),d=videoTime(ids);
 return pageTitle('理论力学期末急救','凌云师兄-期末加油站　·　共 34 集　·　原速 9 小时 17 分 53 秒')+
 `<div class="plate vidheader"><div><h3>${ids.length-left.length} / ${ids.length} 集已看</h3>${bar(ids.length-left.length,ids.length)}</div><div><small>选中范围总时长</small><b>${dur(d/sp)}</b></div><div><small>还需观看</small><b>${readable(videoTime(left)/sp)}</b></div><label>估算倍速<select id="speed">${[1,1.25,1.5,1.75,2].map(x=>`<option ${x===sp?'selected':''} value="${x}">${x}×</option>`).join('')}</select></label></div>
 <p class="caption">点击标题在 B 站打开对应分 P，看完后点右侧圆圈打勾。倍速仅用于估算时间，播放速度请在 B 站调整。</p>`+
 tabs(['全部','静力学','运动学','动力学','导览与拓展'].map((l,i)=>['videos/'+i,l]),'videos/'+n)+
 `<div class="plate article videos">${ids.map(videoRow).join('')}</div><p class="caption">P34 虚位移原理在本学期进度表中未单列，作为拓展保留。P12 和 P13 是桁架例题，可用于练习平衡方程。</p>`
}
function library(arg){
 const n=[2,3].includes(+arg)?+arg:0;

 let html=pageTitle('课程资料','三册作业共 34 页。点开题目即可查看，视频需要联网。')+tabs([['library/0','作业预览'],['library/2','历年真题'],['library/3','课程安排'],['sheet','A4 速记表']],'library/'+n);
 if(n===0)return html+`<div class="hwgrid">${hwTitles.map((set,i)=>`<section class="plate"><h2>${modules[i]}作业</h2>${source(localFile('附件10-'+(i+1)),'原始 PDF · '+set.length+' 页')}${set.map((x,k)=>hwLink(i+'-'+(k+1))).join('')}</section>`).join('')}</div>`;
 if(n===2)html+=`<div class="plate">${sets.map((s,i)=>setRow(i)).join('')}</div>`;
 if(n===3)html+=`<section class="plate article"><h2 style="margin-top:0">2026–2027 秋季进度表</h2><p>${ic('calendar',17)} 第 2–6 周学习静力学，第 7–9 周学习运动学，第 11–14 周学习动力学。第 10 周、第 15–17 周安排复习。</p><p>进度表注明期末覆盖全部内容，期末卷面成绩不低于 40 分，可携带 A4 单面小抄。请以任课老师最新通知为准。</p>
 <div class="warn"><b>两份文件的占比不同</b>课程大纲写明平时 30%、项目 10%、期末 60%。进度表将项目列为 20%、平时 20%，静力学、运动学和期末考试各占 20%。网站不据此计算总评，历年题中的分值只属于该卷。</div>
 <p>大纲强调受力图、力系平衡、点的合成运动、刚体平面运动、动力学三大定理与动静法。章节题库还包括碰撞、虚位移等扩展题目。</p></section>`;


 return html;
}


function quizHome(){
 const statuses=st.run&&st.run.i<st.run.ids.length?`<div class="resume plate"><div><h3>${safe(st.run.mode)} · 继续上次练习</h3><p>已答 ${Object.keys(st.run.responses).length} / ${st.run.ids.length} 题。新练习会替换本组，保留答题记录。</p></div><a class="btn blue" href="#session">继续答题 ${ic('arrow',16)}</a></div>`:'';
 return pageTitle('自测练习','按课件和真题考点另编，含 42 道单选、14 道计算。每道题按最近一次作答统计。',`<a href="#errors" class="btn">${ic('errors')} 错题本 (${wrongIDs().length+st.review.length})</a>`)+statuses+
 `<div class="plate quizintro"><div><h2>${practiced()} <small>/ 56 题已练</small></h2>${bar(practiced(),56)}<p>最近答对 ${practiced()-wrongIDs().length} 题　·　待重练 ${wrongIDs().length} 题</p></div><div class="actions">${b('start:random',ic('shuffle')+'随机 5 题','btn blue')}${b(practiced()===56?'start:all':'start:unseen',practiced()===56?'再练全部':'练未做题')}${b('start:numeric','计算专项')}</div></div>
 <div class="hwgrid quizlist">${modules.map((m,p)=>`<div class="plate"><h2>${m}</h2>${b('start:m'+p,'全章练习 · '+partIDs[p].length*4+' 题 '+ic('arrow',15),'textlink')+partIDs[p].map(t=>b('start:t'+t,`<span>${lessons[t-1].name}</span><small>${quizBank.filter(q=>q.t===t&&q.id in st.answers).length}/4</small>${ic('right',15)}`,'hwrow')).join('')}</div>`).join('')}</div>`
}
const isCorrect=(q,v)=>q.numeric?Math.abs(q.ans-v)<0.000001:v===q.ans;
function startQuiz(kind){
 let title,arr=quizBank.map(q=>q.id);
 if(kind==='random'){
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  title='随机自测';arr=arr.slice(0,5)
 }else if(kind==='unseen'){title='未做题';arr=arr.filter(i=>!(i in st.answers))}
 else if(kind==='numeric'){title='计算专项';arr=arr.filter(i=>quizBank[i-1].numeric)}
 else if(kind==='wrong'){title='错题重练';arr=wrongIDs()}
 else if(kind==='retry'){title='本组错题';arr=st.run.ids.filter(i=>!isCorrect(quizBank[i-1],st.run.responses[i]))}
 else if(kind[0]==='t'){const i=+kind.slice(1);title=lessons[i-1].name;arr=arr.filter(n=>quizBank[n-1].t===i)}
 else if(kind[0]==='m'){const i=+kind.slice(1);title=modules[i];arr=arr.filter(n=>part(quizBank[n-1].t)===i)}
 else if(kind[0]==='q'){title='单题练习';arr=[+kind.slice(1)]}
 else title='全部自测';
 if(!arr.length){toast('该组题目已全部完成');return}
 st.run={ids:arr,i:0,responses:{},mode:title};persist();go('session')
}
function quizRow(q){
 return b('start:q'+q.id,`<span class="num">${num(q.id)}</span><span class="grow"><b>${lessons[q.t-1].name}</b><span>${math(q.stem)}</span></span>${ic('right',16)}`,'topicrow quizrow')
}
function quizSession(){
 const r=st.run;
 if(!r?.ids.length)return quizHome();
 const len=r.ids.length,preamble=trail('quiz','自测练习',safe(r.mode));
 if(r.i===len){
  const missed=r.ids.filter(i=>!isCorrect(quizBank[i-1],r.responses[i]));
  return preamble+`<section class="plate finish"><div class="ring" style="--p:${pct(len-missed.length,len)}"><div><strong>${len-missed.length} / ${len}</strong><small>本组答对</small></div></div><h1>${missed.length?'本组完成':'本组全部答对'}</h1><p>${missed.length?`有 ${missed.length} 道题值得再练一次。`:'可以回到考点页标记掌握，或者继续挑战真题。'}</p><div class="actions">${missed.length?b('start:retry',ic('reset')+'重做本组错题','btn blue'):'<a href="#papers" class="btn blue">挑战真题</a>'}<a href="#quiz" class="btn">返回自测</a></div></section>`+(missed.length?`<div class="plate missed">${missed.map(i=>quizRow(quizBank[i-1])).join('')}</div>`:'')
 }
 const id=r.ids[r.i],q=quizBank[id-1],value=r.responses[id],answered=value!==undefined,ok=isCorrect(q,value);
 const input=q.numeric?`<form id="numeric"><label><input name="value" type="text" maxlength="28" inputmode="text" required autocomplete="off" aria-label="输入数值" placeholder="只填数值，保留正负号" value="${value??''}" ${answered?'disabled':''}><span>${q.opts[0]}</span></label>${answered?'':'<button class="btn blue">提交答案</button>'}</form>`:
 `<div class="options">${q.opts.map((s,i)=>b('answer:'+i,`<em>${'ABCD'[i]}</em><span>${math(s)}</span>${answered&&i===q.ans?ic('check',21):value===i?ic('x',21):''}`,'option '+(answered?i===q.ans?'correct':value===i?'incorrect':'':''),answered?'disabled':'')).join('')}</div>`;
 return preamble+`<section class="plate article question">
 <div class="split"><div>${tag(part(q.t),q.numeric?'数值计算':'单项选择')}　${r.i+1} / ${len}</div>${actionsFor('q'+id)}</div>
 ${bar(r.i+(answered?1:0),len)}
 <h2>${math(q.stem)}</h2>${input}
 ${answered?`<div class="feedback ${ok?'right':'wrong'}" role="status"><h3>${ic(ok?'ok':'light')}${ok?'回答正确':'需再练习 · 已收入错题本'}</h3><p><b>参考答案　${q.numeric?q.ans+' '+q.opts[0]:'ABCD'[q.ans]}</b></p><p>${math(q.why)}</p></div>`:''}
 <div class="spread"><a class="textlink" href="#learn/${q.t}">${ic('book',16)} ${lessons[q.t-1].name}</a>${answered?b('advance',(r.i+1===len?'查看结果':'下一题')+ic('arrow',17),'btn blue'):'<a class="textlink" href="#quiz">稍后继续</a>'}</div></section>`
}
function answer(value){
 const r=st.run,id=r.ids[r.i],q=quizBank[id-1];
 if(!q||r.responses[id]!==undefined||!Number.isFinite(value))return;
 r.responses[id]=value;st.answers[id]=isCorrect(q,value);persist();render(true);
 $('.feedback')?.scrollIntoView({block:'nearest'});
}
function errors(){
 const ids=wrongIDs(),ps=st.review;
 return pageTitle('错题本','自测题答对后自动移出。真题按你的标记保留，掌握后可手动移出。',ids.length?b('start:wrong',ic('reset')+'重练自测错题','btn blue'):'')+
 (ids.length+ps.length===0?blank('ok','目前没有错题','做几道题，看看哪些知识点需要回顾。','quiz','去自测'):'')+
 (ids.length?section('自测错题 · '+ids.length)+`<div class="plate">${ids.map(i=>quizRow(quizBank[i-1])).join('')}</div>`:'')+(ps.length?`<div class="stack">${section('待重练真题 · '+ps.length)}<div class="plate">${ps.map(i=>paperRow(papers[i-1],true)).join('')}</div></div>`:'')
}
function saved(){
 const ids=[...new Set([...st.saved,...Object.keys(st.notes)])];
 return pageTitle('收藏与笔记','在考点或题目右上方收藏、记录思路。笔记仅保存在本机，可随进度一起导出。')+
 (!ids.length?blank('mark','还没有收藏或笔记','把不熟悉的公式和解题思路记在相应考点下面。','topics','浏览考点'):
 `<section class="plate savedlist">${ids.map(k=>{
  const i=+k.slice(1);
  const row=k[0]==='q'?quizRow(quizBank[i-1]):k[0]==='t'?topicRow(lessons[i-1],true):k[0]==='v'?videoRow(i):paperRow(papers[i-1],true);
  return `<div class="saveditem"><div class="split">${row}${actionsFor(k)}</div>${st.notes[k]?`<p>${safe(st.notes[k])}</p>`:''}</div>`
 }).join('')}</section>`)
}


function allFormulas(arg){
 const n=readNum(arg,0,3,0);
 return pageTitle('公式速查','按适用条件选公式。点开标题，可回到对应考点看推导和例题。',`<a class="btn blue" href="#sheet">${ic('print')} A4 速记表</a>`)+tabs(['全部',...modules].map((x,i)=>['formulas/'+i,x]),'formulas/'+n)+`<div class="formcatalog">${lessons.filter(l=>!n||part(l.id)===n-1).map(l=>`<section class="plate"><div class="split"><a href="#learn/${l.id}"><h3>${num(l.id)}　${l.name} ${ic('right',16)}</h3></a>${mark('t'+l.id)}</div>${formulasOf(l)}</section>`).join('')}</div>`
}
const crib=String.raw`受力图|绳沿绳拉，光滑接触沿法线。光滑直槽反力垂直槽。铰支有两力分量，固定端另加 $M_A$。理想内铰不传矩。|无重二力杆两端力等大反向且共线。三力平衡且不平行时必汇交。整体隐藏内力，拆开反向成对画。|均布 $Q=qL$ 过中点。三角形 $Q=q_mL/2$，距大端 $L/3$。重心 $x_C=\sum m_ix_i/\sum m_i$。
力矩与简化|$M_O=xF_y-yF_x$，大小 $Fd_\perp$。取逆时针为正。力偶矩与矩心无关，移力到 O 须补原力对 O 的矩。|$\mathbf R=\sum\mathbf F$，$M_O=\sum M_O(F_i)+\sum M_i$。|平面内 $R\ne0$ 则 $d=|M_O|/R$。若 $R=0$，只剩力偶，主矩也为零才平衡。
物体系与平衡|$\sum F_x=0$，$\sum F_y=0$，$\sum M_O=0$。|二矩式投影轴不垂直两矩心连线，三矩心不共线。先拆内铰选未知量少的一段，再用整体复核。|桁架节点法选未知杆不超过两根的节点。截面法优先对另两未知力作用线的交点取矩。拉正压负。
空间力系|$\mathbf M_O=\mathbf r\times\mathbf F$，$M_u=\mathbf e_u\cdot\mathbf M_O$，O 在轴上。|$M_x=yF_z-zF_y$，$M_y=zF_x-xF_z$，$M_z=xF_y-yF_x$。固定端有三力三矩，反力与外载合力反向，反力偶与外载主矩反向。毫米先除以 1000。
摩擦与临界|$|F_s|\le\mu_sN$，临界滑动才取等号，$N\ge0$。滑动 $F_k=\mu_kN$，方向反相对滑动。摩擦角 $\tan\varphi_f=\mu_s$。比较滑移与倾倒门槛，倾倒临界对支承边缘取矩。
点的运动及定轴转动|$\mathbf v=\dot{\mathbf r}$，$\mathbf a=\dot{\mathbf v}$，$a_\tau=\dot v$，$a_n=v^2/\rho$。|法向指向曲率中心，$a=\sqrt{a_\tau^2+a_n^2}$。|$\omega=2\pi n/60$（n 为 r/min），$\alpha=\dot\omega$。|定轴 $v=|\omega|r$，$a_\tau=\alpha r$，$a_n=\omega^2r$。匀速转动仍有法向项，铰点共用速度和加速度。
点的合成运动|先写动点、动系。$\mathbf v_a=\mathbf v_e+\mathbf v_r$。|$\mathbf a_a=\mathbf a_e+\mathbf a_r+2\boldsymbol\omega_e\times\mathbf v_r$。|平面科氏项大小 $2|\omega_e|v_r$，将相对速度沿牵连转向转 $90^\circ$。平移动系无科氏项。|槽中销取销为动点，槽为动系。偏心轮取圆心为动点，直杆为动系。沿槽法向投影消相对直线加速度。牵连项含切向和法向，相对轨迹弯曲时也有法向项。|动系原点固定时，$\mathbf a_e=\boldsymbol\alpha_e\times\mathbf r-\omega_e^2\mathbf r$（平面）。
刚体平面运动 · 速度|$\mathbf v_B=\mathbf v_A+\boldsymbol\omega\times\mathbf r_{AB}$。位置矢量 $\mathbf r_{AB}$ 从 A 指向 B。两点速度沿杆的有向投影相等。|速度法线交于瞬心 P，$v_A=|\omega|PA$。两点速度矢量相同则瞬时平移，$\omega=0$ 但 $\alpha$ 未必为零。固定面纯滚动 P 为接触点，轮顶速率 $2v_C$。
刚体平面运动 · 加速度|$\mathbf a_B=\mathbf a_A+\boldsymbol\alpha\times\mathbf r_{AB}-\omega^2\mathbf r_{AB}$。|相对切向 $|\alpha|AB$ 垂直杆，法向 $\omega^2 AB$ 指向 A。先速度后加速度。不要假设瞬心加速度为零。|内滚轮心轨迹半径 $R-r$，外滚 $R+r$。轮心法向 $v_C^2/\rho$ 指向轨迹圆心，与连杆法向分别列。
动量与质心|$\mathbf p=\sum m_i\mathbf v_i=m\mathbf v_C$，$\Delta\mathbf p=\int\sum\mathbf F_e\,dt$。|$\sum\mathbf F_e=m\mathbf a_C=\sum m_i\mathbf a_i$。某方向合外力恒为零则该向动量守恒。只用绝对速度、加速度。|小车相对平台向右加速 b，平台加速度为 a。|$(m_1+m_2)a+m_2b=\sum F_{e,x}$，平台左滑时摩擦向右。
动量矩与惯量|固定点或质心 $\dot{\mathbf L}_O=\sum\mathbf M_O^{e}$。质点 $\mathbf L_O=\mathbf r\times m\mathbf v$。定轴 $\sum M_z=J_z\alpha$，平面运动 $\sum M_C=J_C\alpha$。|平行轴 $J_O=J_C+md^2$。均质盘 $mR^2/2$，薄环 $mR^2$，细杆垂直质心轴 $ml^2/12$，端轴 $ml^2/3$。|滑轮 $(T_1-T_2)R=J\alpha$，不滑绳 $a_t=R\alpha$。动滑轮先写绳长不变再求导。非固定瞬心慎取矩。
功、动能与能量|$T_2-T_1=\sum W_e+\sum W_i$。平动 $mv_C^2/2$，定轴 $J_O\omega^2/2$，平面 $T=(mv_C^2+J_C\omega^2)/2$。|$W_g=mg(h_1-h_2)$，$W_k=k(x_1^2-x_2^2)/2$。|$W=\int\mathbf F\cdot d\mathbf r$，$W_M=\int M\,d\theta$，$a_\tau=v\,dv/ds$。|$P=\mathbf F\cdot\mathbf v+M\omega$，v 取力作用点速度。势能和对应保守力的功不重复计。
纯滚动综合|固定面纯滚动 $v_C=R|\omega|$，$|a_{C\tau}|=R|\alpha|$，静摩擦功率为零。均质实心盘 $T=3mv_C^2/4$。|绳系轮心时绳速等于轮心速率，定滑轮有转动动能。等速比机构令 $T=m_*v^2/2$，$m_*$ 恒定时 $m_*a=\sum dW/ds$。先整体求加速度，再分体求张力。
达朗贝尔原理|$\mathbf F_I=-m\mathbf a_C$，$M_{I,C}=-J_C\alpha$。平面刚体在质心加惯性力和惯性力偶，再按平衡列式。|$\sum\mathbf F+\mathbf F_I=0$，$\sum M_O+M_O(F_I)+M_{I,C}=0$。勿重复计惯性项。检查方向、单位与摩擦上限。`.replace(/\$[^$]*\$/g,s=>s.replaceAll('|',String.raw`\vert `)).split('\n').map(s=>s.split('|'));
function sheet(){
 const col=rows=>rows.map(i=>`<section><h3>${num(i)}　${crib[i-1][0]}</h3>${crib[i-1].slice(1).map(x=>`<p>${math(x)}</p>`).join('')}</section>`).join('');
 return pageTitle('A4 单面速记表','按 A4 纵向、单面设计。打印时选实际大小并关闭浏览器页眉页脚。考试携带要求以老师通知为准。','<div class="actions">'+(sheetPDF?b('pdf',ic('save')+'下载单页 PDF','btn blue'):'')+b('print',ic('print')+'打印')+'</div>')+`<div class="sheetwrap"><article class="sheet"><header><b>理论力学　公式与解题速记</b><span>汕头大学　 /　 MEC2201A</span></header><div><div>${col(indices(1,7))}</div><div>${col(indices(8,14))}</div></div></article></div>`
}


const route=()=>location.hash.slice(1).split('/');
function go(href){if(location.hash==='#'+href)render();else location.hash=href}
const closeButton=b('close',ic('x',20),'iconbtn','aria-label="关闭"');
function pop(title,body,cls=''){
 modal.className=cls;
 modal.innerHTML=`<div class="dialogHead"><h2>${safe(title)}</h2>${closeButton}</div>${body}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function preview(code){
 const [m,n]=code.split('-').map(Number),list=hwTitles[m];
 pop(modules[m]+'作业 · 第 '+n+' 页',`<div class="hwcontrols"><div>${n>1?b('hw:'+m+'-'+(n-1),ic('left',16)+'上一页'):''}${n<list.length?b('hw:'+m+'-'+(n+1),'下一页'+ic('right',16)):''}</div>${source(localFile('附件10-'+(m+1)),'原件',n)}</div>
 <div class="hwpreview"><button data-act="zoom" title="切换缩放"><img src="${figures['h'+code]}" alt="${list[n-1]}"></button></div>`,'imgmodal')
}
const entries=[
 ...lessons.map(l=>['考点',l.name,'learn/'+l.id,[l.lead,l.tip,...l.steps.flat(),...l.example,...l.formulas.flat()].join(' ')]),
 ...papers.map(p=>[paperLabel(p),p.title,'paper/'+p.id,[p.question,p.hint,...p.steps.flat()].join(' ')]),
 ...hwTitles.flatMap((set,i)=>set.map((title,n)=>[modules[i]+'作业 P'+(n+1),title,'@hw:'+i+'-'+(n+1),''])),
 ...videos.map((v,n)=>['视频 P'+num(n+1),videoTitle(n+1),vidUrl(n+1),v[0]]),

 ...[['工具','公式速查','formulas','公式表'],['工具','A4 单面速记表','sheet','打印 公式 小抄'],['练习','错题本','errors','重练'],['资料','本学期课程安排','library/3','大纲 进度 考核 占比']]
];
function search(term){
 const simpler=s=>s.toLowerCase().replaceAll('伯','贝').replaceAll('哥氏','科氏').replace(/[ ·、]/g,'');
 const str=simpler(term);
 const results=!str?entries.slice(0,4):entries.filter(e=>simpler(e[0]+e[1]+e[3]).includes(str)).sort((a,b)=>+simpler(b[1]).includes(str)-+simpler(a[1]).includes(str));
 $('#results').innerHTML=`<small>${!str?'从基础开始':results.length+' 条匹配'}</small>`+(results.length?results.map(([type,label,path])=>{
  const more=path[0]==='@'?`data-act="${path.slice(1)}"`:path.startsWith('http')?`href="${path}" target="_blank" rel="noopener"`:`href="#${path}"`;
  return `<a ${more} tabindex="0"><em>${safe(type)}</em><span>${safe(label)}</span>${ic('right',16)}</a>`
 }).join(''):'<p>试试“动量矩”“滚动”或作业题号“8-13”。</p>')
}
let pending=null;
function openSearch(){
 pop('搜索复习资料',`<label class="searchbox">${ic('search',20)}<input autofocus type="search" id="kw" aria-label="搜索" placeholder="输入考点、题目、视频或作业题号" autocomplete="off"></label><div id="results"></div>`,'searchmodal');search('');$('#kw').focus()
}
function dataDialog(){
 pop('进度备份',`<p>考点掌握状态、真题、计时自评、自测、视频标记、收藏和笔记保存在此浏览器。更换设备、移动网页或清除浏览器数据前，可以导出 JSON 文件。</p><div class="dialogfoot">${b('download',ic('save')+'导出进度','btn blue')}<label class="btn import">${ic('upload')}导入备份<input type="file" id="import" accept=".json,application/json"></label></div><p class="caption" id="filemsg" role="status"></p>`)
}
function exportData(){
 const blob=new Blob([JSON.stringify({format:key,state:st},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='理论力学进度-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function getBackup(file){
 if(!file)return;
 try{
  if(file.size>8000000)throw Error();
  const obj=JSON.parse(await file.text());
  if(![key,'stu-mechanics-review-26-v1'].includes(obj.format)||!obj.state||!Array.isArray(obj.state.master)||!obj.state.answers)throw Error();
  pending=normalize(obj.state);
  pop('导入这份进度？',`<p>此备份含 ${pending.master.length} 个已掌握考点、${Object.keys(pending.answers).length} 道已练自测和 ${Object.keys(pending.notes).length} 条笔记。导入会覆盖本浏览器中的现有进度。</p><div class="dialogfoot">${b('download','先导出现有进度')}${b('confirm-import','确认导入','btn blue')}</div>`);
 }catch{if($('#filemsg'))$('#filemsg').textContent='文件无法识别，请选择从本网站导出的 JSON 备份。'}
}
function render(keep=false){
 const [page,arg]=route();
 const views={home:['home',home],topics:['topics',topics],learn:['topics',()=>lesson(readNum(arg,1,14,1))],
 mock:['papers',()=>mockPage(readNum(arg,0,2,0))],papers:['papers',()=>exams(readNum(arg,0,2,0))],paper:['papers',()=>paperDetail(readNum(arg,1,17,1))],
 videos:['videos',()=>videoPage(arg)],library:['library',()=>library(arg)],
 quiz:['quiz',quizHome],session:['quiz',quizSession],errors:['quiz',errors],saved:['saved',saved],formulas:['topics',()=>allFormulas(arg)],sheet:['topics',sheet]};
 const [tab,make]=views[Object.hasOwn(views,page)?page:'home'];
 const pos=scrollY,opened=keep?[...document.querySelectorAll('main details')].map(d=>d.open):[];
 if(modal.open)modal.close();
 document.body.classList.toggle('printsheet',page==='sheet');
 $('#main').innerHTML=make();nav(tab);
 document.title=($('#main h1')?.innerText||({learn:'考点学习',session:'自测练习',paper:'历年真题'})[page]||'复习首页')+' · 理论力学';
 if(!keep){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
 else{document.querySelectorAll('main details').forEach((d,n)=>{if(n<opened.length)d.open=opened[n]});window.scrollTo(0,pos)}
 if(matchMedia('(max-width: 840px)').matches){const link=$('nav .chosen');if(link)$('nav').scrollLeft=link.offsetLeft-36}
}
window.addEventListener('hashchange',()=>render());
document.addEventListener('click',e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();return}
 const target=e.target.closest('[data-act],a[href]');
 if(!target)return;
 if(target.matches('a[href]')){
  if(target.classList.contains('skip')){e.preventDefault();$('#main').focus();return}
  if(modal.open)modal.close();
  if(target.hash&&target.getAttribute('href')===location.hash){e.preventDefault();render()}
  return
 }
 const [op,k]=target.dataset.act.split(':'),id=+k;
 if(op.startsWith('mt-')){handleMock(op,k);return}
 if(['master','solved','review','videos','mark'].includes(op)){
  const group=op==='mark'?'saved':op,val=op==='mark'?k:id;
  flip(group,val);const on=has(group,val);render(true);
  if(op!=='videos')toast(({
   master:['已取消掌握标记','已标记掌握'],mark:['已取消收藏','已加入收藏'],solved:['已取消完成标记','已完成这道真题'],review:['已移出错题本','已加入错题本']
  })[op][+on]);
  return
 }
 switch(op){
  case 'jump':{const section=document.getElementById(k);(section.closest('.lab')||section).scrollIntoView({block:'start'});break}
  case 'start':startQuiz(k);break;
  case 'answer':answer(id);break;
  case 'advance':if(st.run&&st.run.responses[st.run.ids[st.run.i]]!==undefined){st.run.i++;persist();render()}break;
  case 'hw':preview(k);break;
  case 'image':pop('题图预览',`<div class="hwpreview"><button data-act="zoom" title="切换缩放" class="${k==='0-2'?'cube':''}"><img alt="试卷原图" src="${figures[k]}"></button></div>`,'imgmodal original');break;
  case 'zoom':target.classList.toggle('enlarged');break;
  case 'note':pop('我的笔记',`<textarea class="notebox" placeholder="记下解题思路、待核对的步骤或容易遗漏的条件…" maxlength="8000" aria-label="笔记内容" autofocus>${safe(st.notes[k])}</textarea><div class="dialogfoot"><span class="caption">清空内容后保存可删除笔记</span>${b('savenote:'+k,'保存笔记','btn blue')}</div>`);break;
  case 'savenote':{const text=$('.notebox').value.trim();if(text)st.notes[k]=text;else delete st.notes[k];persist();modal.close();render(true);toast(text?'笔记已保存':'已清空笔记');break}
  case 'pdf':{const a=document.createElement('a');a.download='理论力学-A4单面速记表.pdf';a.href=sheetPDF==='review-a4.pdf'?sheetPDF:'data:application/pdf;base64,'+sheetPDF;a.click();break}
  case 'print':document.fonts.ready.then(()=>window.print());break;
  case 'search':openSearch();break;
  case 'close':modal.close();break;
  case 'data':dataDialog();break;
  case 'download':exportData();break;
  case 'confirm-import':if(pending){st=pending;persist();pending=null;modal.close();render();toast('进度已导入')}break
 }
});
document.addEventListener('change',e=>{
 if(e.target.id==='speed'){st.speed=+e.target.value;persist();render(true)}
 if(e.target.id==='import')getBackup(e.target.files[0])
});
document.addEventListener('input',e=>{
 if(e.target.id==='kw')search(e.target.value);
 if(e.target.dataset.lab){
  const i=+e.target.dataset.lab,v=+e.target.value;
  $('#lab-output').innerHTML=graph(i,v);$('#lab-value').textContent=v+' '+labs[i][7]
 }
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='numeric')return;
 e.preventDefault();
 const value=e.target.elements.value.value.trim().replace(/[−－]/g,'-').replace('．','.');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)){toast('请填写数字和必要的正负号，单位已列在右侧。');return}
 answer(Number(value))
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Enter'&&e.target.id==='kw'){e.preventDefault();$('#results a')?.click();return}
 if(e.key==='Enter'&&e.target.matches('#results a[data-act]')){e.target.click();return}
 if(modal.open||e.target.matches('input,textarea,select'))return;
 if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();openSearch();return}
 if(route()[0]==='session'&&/^[1-4]$/.test(e.key))document.querySelectorAll('.option:not(:disabled)')[+e.key-1]?.click()
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
render();

