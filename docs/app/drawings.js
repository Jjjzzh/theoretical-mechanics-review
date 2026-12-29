const icons={
 home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
 search:'M21 21l-5-5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 book:'M3 4.5Q7 3 12 5.5V21Q7 18 3 19ZM12 5.5Q17 3 21 4.5V19Q17 18 12 21Z',
 arrow:'M4 12H20M13 5l7 7-7 7',upRight:'M6 18 18 6M7 6h11v11',
 right:'m9 5 7 7-7 7', left:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',
 mark:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4.5L5 21Z',
 check:'m4 12 5 5L20 6',ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.8 12.1l3 2.8 5.8-6',
 play:'M5 3.7v16.6L20 12z', movie:'M3 5h18v14H3zM10 9l5 3-5 3z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 print:'M6 8V3H18V8M6 17H2V8H22V17H18M6 14H18V21H6ZM17 11h1',
 cards:'M3 5h18v14H3ZM8 2h8M8 22h8M8 10h8M8 14h5',
 x:'M5 5l14 14M5 19 19 5', formula:'M3 3h13l1 4M3 3l8 9-8 9h14l2-5M12 12h9',
 quiz:'M7 4H4v17h16V4h-3M8 2h8v4H8ZM8 13l3 3 5-6',
 note:'M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M10 11l8.5-8.5 3 3L13 14l-4 1Z',
 errors:'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17h16M9 8l5 5m0-5-5 5',
 file:'M5 2.5h9l5 5v14H5ZM14 3v5h5M9 12h6M9 16h5',
 folder:'M2 5h8l2 2h10v12H2ZM2 10h20',
 reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 zoom:'M20.5 20.5l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8M10 6v8',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.4',
 shuffle:'M3 6h3c5 0 7 12 12 12h3M18 15l3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3M18 3l3 3-3 3',
 save:'M4 15v5h16v-5M12 3v13m-5-5 5 5 5-5',
 upload:'M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.2m-.2 6h.2M3 18h.2',
 listcheck:'M10 6h11M10 12h11M10 18h11M2 6l1.5 1.5 3-3M2 12l1.5 1.5 3-3M2 18l1.5 1.5 3-3',
 light:'M9 17c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8ZM10 21h4',
 exam:'M5 3h14v18H5ZM9 8h6M9 12h6M9 16h3',
 calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M7 14h3m4 0h3m-10 3h3',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 tools:'M6 3h12v18H6zM6 8h4M6 12h7M6 16h4',
 lab:'M12 2v4M4 21l8-15 8 15M3 12q9 9 18 0M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 clockback:'M3 10a9 9 0 1 1 2 8M3 5v5h5M12 7v5l3 2'
};
function ic(key,size=18,cls=''){return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`}
const logo=`<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><path fill="#235ef0" d="M15 4h8L6 35H1z"/><path fill="#173aab" d="m24 5 15 29h-8L20 12z"/><path fill="#4287ff" d="M16 23h11l4 7H12z"/><circle cx="20" cy="26.5" r="3.25" fill="white"/></svg>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function machine(){
 const marks=repeat(48,i=>`<path transform="rotate(${i*7.5})" d="M0-83v${i%6?3:6}" />`);
 const ports=repeat(6,i=>`<g transform="rotate(${i*60+12}) translate(0 -52)"><circle r="17.8" fill="#214cb8"/><path d="M-15 9a18 18 0 0 1 30-17A16 16 0 0 0-15 9" fill="#d7eeff" fill-opacity=".18"/><circle r="15" stroke-opacity=".57"/></g>`);
 const bolt=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#metal)"/><circle r="${r*.72}" fill="#1e4dbb"/><path d="M-${r+6} 0h${r*2+12}M0 -${r+6}v${r*2+12}" stroke-width=".7" stroke-dasharray="9 2 2 2"/></g>`;
 return `<svg class="machine" viewBox="0 0 590 298" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <defs>
  <linearGradient id="metal" x1="0" x2=".25" y2="1"><stop stop-color="#709bfa"/><stop offset=".32" stop-color="#376de0"/><stop offset="1" stop-color="#1e4db7"/></linearGradient>
  <linearGradient id="side" x2=".7" y2="1"><stop stop-color="#a7cfff" stop-opacity=".55"/><stop offset=".6" stop-color="#2456c6"/><stop offset="1" stop-color="#153f9e"/></linearGradient>
  <pattern id="hatch" width="5" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><path d="M0 0v8" stroke="#c4e0ff" opacity=".5" stroke-width="1.3"/></pattern>
  <marker id="arrowhead" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto-start-reverse"><path d="m0 0 9 3.5-9 3.5 2-3.5z" fill="#ffde7b"/></marker>
  <marker id="small" markerWidth="9" markerHeight="6" refX="8" refY="3" orient="auto-start-reverse"><path d="m0 0 9 3-9 3z" fill="#d2edff"/></marker>
 </defs>
 <g transform="matrix(1 -.166 0 1 161 184)" stroke="#daeeff" stroke-width="1.25">
 <g opacity=".57" stroke-width=".85" stroke-dasharray="10 4 2 4">
 <path d="M-145 0H402M0-133v240M-128-86H74M-124 86h208M-86-129v231M86-105v210M264-100V87M-120-93 99 77M-49-23H337"/></g>
 <g stroke-width="1.15">
 <path d="M152 17H336L380 52H196Z" fill="url(#metal)"/><path d="M196 52H380V64H196Z" fill="#2452b5"/>
 <path d="M152 17v12l44 35V52z" fill="url(#hatch)"/>
 <path d="M159 17V1H333v16l-6 4H164Z" fill="#2451b8"/>
 <path d="M159 1H333l8 6H167z" fill="#6f9cff"/><path d="M167 7v14h174V7Z" fill="#1d48b5"/>
 <path d="M168 25h176l10 8H178z" fill="url(#hatch)"/><path d="M179 29h168M192 46H371"/>
 <path d="M215-30h99v67h-99Z" fill="url(#metal)"/>
 <path d="M215-30l-27-22h99l27 22Z" fill="#608ff3"/>
 <path d="M215-30l-27-22v66l27 23Z" fill="#2753bb"/><path d="M219-26H310V33H219zm-26-22h90l17 14h-90z" stroke-width=".8" opacity=".78"/>
 <path d="M188-41l27 22v42l-27-22z" fill="url(#hatch)" opacity=".65"/>
 <path d="M190 34H362l10 8H200z" fill="#83adff"/><path d="M200 42H372V51H200Z" fill="#234eb0"/>
 <path d="M190 34V44l10 7v-9z" fill="url(#metal)"/>
 <path d="M190 37h162M207 47h155" opacity=".7" stroke-width=".7"/>
 ${repeat(6,i=>`<circle cx="${i*32+207}" cy="58" r="2"/>`)}
 ${[228,300].map(x=>[-16,20].map(y=>bolt(x,y,4.5)).join('')).join('')}
 </g>
 <g><path d="M-54-62A86 86 0 0 0 -55 72L-83 50A86 86 0 0 1 22-87L54-65Z" fill="url(#side)"/>
 <circle cx="-26" cy="-21" r="86" stroke-opacity=".92" fill="url(#side)"/>
 <path d="M-59 63l-24-19A86 86 0 0 1 27-89l26 21A86 86 0 0 0-59 63Z" fill="url(#side)"/>
 <path d="M-59 63l-24-19A86 86 0 0 1 27-89l26 21A86 86 0 0 0-59 63Z" fill="url(#hatch)" opacity=".76"/>
 <circle r="86" fill="url(#metal)" stroke-width="1.8"/><circle r="75" fill="#3266d7"/><circle r="72" stroke-width=".8"/>
 <g stroke-width=".8">${marks}</g>${ports}
 <circle r="29" fill="url(#side)"/><path d="M-18 16l18 13M13-20 32-6"/><circle cx="15" cy="11" r="24" fill="url(#metal)"/>
 ${bolt(15,11,14)}
 <path d="M-112-84 75 57M-26-20l73 55M-77 0H99M0-106v203" stroke-width=".7" stroke-dasharray="10 3 2 3" opacity=".78"/>
 <g transform="rotate(-60)"><path d="M23-12h45a13 13 0 1 1 0 24H23z" fill="#386bdf" /><path d="M17 0h74" stroke-dasharray="8 3 2 3" stroke-width=".8"/></g></g>
 <g transform="translate(35 -59) rotate(14.44)">
 <path d="M-14-15q13-14 30 1l190 0a22 22 0 0 1 38 12l5 8L3 13Z" fill="url(#side)"/>
 <path d="M16-10h191a23 23 0 1 1 0 20H16a19 19 0 1 1 0-20Z" fill="url(#metal)" stroke-width="1.8"/>
 <path d="M28-5h171a5 5 0 0 1 0 10H28a5 5 0 0 1 0-10z" fill="#234fbf" stroke-width=".95"/>
 <path d="M26 2h174" stroke-width=".65"/>
 ${bolt(0,0,12.6)}${bolt(229,0,15.3)}
 <path d="M-28 0h289M0-40v67M229-40v67" stroke-dasharray="9 4 2 4" stroke-width=".8"/>
 <path d="M1-32h227" stroke-width=".9" marker-start="url(#small)" marker-end="url(#small)"/>
 <text x="114" y="-38" fill="white" stroke="none" font-size="18" font-style="italic" font-family="Georgia">l</text></g>
 <path d="M-124 12A126 126 0 0 1-64-110" stroke="#ffdf83" stroke-width="2.35" marker-end="url(#arrowhead)"/>
 <path d="M265-2V-96M374-41v-53" stroke-opacity=".76" stroke-width=".8" stroke-dasharray="6 4"/>
 <path d="M265-72H375" stroke="#ffdf83" stroke-width="2.3" marker-end="url(#arrowhead)"/>
 <g stroke-width=".92"><path d="M0 86v30M264 68v47M-9 105H273"/><path d="M0 105H264" marker-start="url(#small)" marker-end="url(#small)"/></g>
 </g>
 <g font-size="18" font-family="Georgia, Times New Roman, serif" font-style="italic" fill="#fff">
 <text x="145" y="207">O</text><text x="190" y="76">A</text><text x="463" y="113">B</text><text x="289" y="261">x</text>
 <g fill="#ffe28d" font-size="25"><text x="19" y="126">ω</text><text x="468" y="50">v<tspan font-size="14" dy="4">B</tspan></text></g>
 </g></svg>`
}

function motif(p){
 const ground=(x,y,n)=>`<g transform="translate(${x} ${y})" stroke-width="1.25"><path d="M-3 0h${n*5+5}"/>${repeat(n,i=>`<path d="M${i*5+2} 0l-4 5"/>`)}</g>`;
 const label=(x,y,s)=>`<text x="${x}" y="${y}" font-size="14" stroke="none" fill="currentColor" font-family="Georgia,Times New Roman" font-style="italic">${s}</text>`;
 const arrow=(x,y,d,len)=>`<g transform="translate(${x} ${y}) rotate(${d})"><path d="M0 0h${len-1}" stroke-width="2.25"/><path d="M${len} 0l-9 -3 2 3-2 3z" fill="currentColor" stroke="none"/></g>`;
 const pin=(x,y,r=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="white"/>`;
 return `<svg class="motif" viewBox="0 0 216 108" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${[
 `<path d="M31 63V44M185 62V44M22 95h172" stroke-width=".85" stroke-dasharray="4 3" opacity=".65"/>
 <path d="M31 61l-12 15h24zm154 0-10 10h20z" fill="currentColor" fill-opacity=".14"/>
 ${pin(180,74,2.6)}${pin(190,74,2.6)}${ground(17,77,6)}${ground(171,77,6)}
 <rect x="22" y="51" width="172" height="10" rx="1" fill="currentColor" fill-opacity=".19"/>
 ${pin(31,61)}${pin(185,61)}${arrow(92,11,90,37)}${label(100,24,'F')}${label(15,45,'A')}${label(190,45,'B')}
 <g stroke-width=".95"><path d="M31 87v13m154-13v13M92 65v35M28 98l6-6m55 6 6-6m87 6 6-6"/></g>${label(57,91,'a')}${label(134,91,'b')}`,
 `<circle cx="76" cy="60" r="37" stroke-dasharray="5 4" stroke-width="1.1" opacity=".6"/>
 <path d="M15 60H201M76 13v86" stroke-dasharray="7 4 1 4" stroke-width=".9" opacity=".64"/>
 ${ground(61,83,6)}<path d="M76 60 65 83h22z" fill="currentColor" fill-opacity=".16"/>
 <rect x="153" y="50" width="34" height="20" fill="currentColor" fill-opacity=".18" rx="2"/><path d="M141 46h58M141 74h58"/>${ground(143,74,11)}
 <path d="M76 60 99 31 170 60" stroke-width="8"/><path d="M76 60 99 31 170 60" stroke="#d7f6f1" stroke-width="4"/>
 ${pin(76,60,5)}${pin(99,31,5)}${pin(170,60,4)}
 <path d="M54 54Q57 39 73 37"/><path d="M74 37l-8-1 3 4z" fill="currentColor"/>
 ${label(43,36,'ω')}${label(59,73,'O')}${label(103,23,'A')}${label(174,40,'B')}${arrow(150,31,0,44)}${label(168,23,'v')}`,
 `<path d="M20 87 144 27V87z" fill="currentColor" fill-opacity=".07"/>
 ${ground(19,87,25)}
 <path d="M52 87a32 32 0 0 0-3-13M144 33l8-9"/>
 <circle cx="153" cy="23" r="13.4" fill="currentColor" fill-opacity=".16"/>
 <circle cx="153" cy="23" r="8.7"/>${pin(153,23,2.6)}<path d="M86 40 147 11M166.5 23v37"/>
 <rect transform="rotate(-25.8 85 42)" x="68" y="30" height="24" width="35" rx="2" fill="#ffe2bb"/>
 <rect x="156" y="59" height="27" width="21" rx="1.5" fill="currentColor" fill-opacity=".22"/>
 ${label(76,47,'m₁')}${label(181,77,'m₂')}${label(59,81,'θ')}${arrow(66,32,154,33)}${label(38,32,'a')}`
 ][p]}</svg>`
}
const labs={
 3:['简支梁上的载荷','把 12 kN 的向下集中力沿 6 m 长的无重梁移动。观察哪一端的支座反力更大。','距左端的距离',0,6,.1,2,'m'],
 5:['斜面上的静摩擦','物块重 100 N，静摩擦因数 0.5。绿色箭头表示保持静止所需的摩擦力。缓慢增大斜角，比较它与静摩擦上限。','斜角',0,55,1,20,'°'],
 7:['滑块的科氏加速度','水平直杆以 3 rad/s 逆时针转动。调节滑块沿杆的相对速度，向右为正。','相对速度',-4,4,.25,2,'m/s'],
 8:['纯滚动车轮的速度','轮心以 2 m/s 向右运动。沿轮缘选择一点，观察该点的对地速度。角度从顶部顺时针量起。','轮缘位置',0,360,5,60,'°'],
 13:['滚子与滑轮的等效质量','沿用 A 卷第五题的系绳方式。两个均质圆盘各为 2 kg，斜角 30°，取 g = 9.8 m/s²。下坡为正。','悬挂质量',.2,3,.1,.5,'kg']
};
function makeLab(id){
 if(!labs[id])return '';
 const [name,lead,label,min,max,step,v,unit]=labs[id];
 return `<section class="lab"><h3>${ic('lab',21)}${name}</h3><p>${lead}</p><div class="experiment" id="lab-output">${graph(id,v)}</div><label>${label}<output id="lab-value">${v} ${unit}</output><input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${v}" data-lab="${id}"></label></section>`;
}
function graph(id,v){
 const pin=(x,y,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
 const vec=(x,y,u,w,color='#225be2')=>Math.hypot(u,w)<.05?'':`<g transform="translate(${x} ${y}) rotate(${Math.atan2(w,u)*180/Math.PI})" stroke="${color}"><path d="M0 0h${Math.hypot(u,w)}" stroke-width="3"/><path d="M${Math.hypot(u,w)} 0l-7-3v6z" fill="${color}"/></g>`;
 let svg='',data=[];
 const green='#0c957f',red='#db6c1d',a=v*Math.PI/180;
 if(id===3){
  const x=40+v*40,A=12-2*v,B=2*v;
  svg=`<rect x="36" y="65" width="248" height="8" fill="#d1e3ff"/><path d="M40 73l-9 13h18zm240 0-9 13h18zM25 90h30m210 0h30"/>${pin(40,73)}${pin(280,73)}${vec(x,14,0,49,red)}${vec(40,95+4*A,0,-4*A)}${vec(280,95+4*B,0,-4*B)}`;
  data=[['左端反力',A.toFixed(1)+' kN'],['右端反力',B.toFixed(1)+' kN'],['合力校验',(A+B).toFixed(0)+' − 12 = 0']];
 }else if(id===5){
  const n=100*Math.cos(a),f=100*Math.sin(a);
  svg=`<path d="M80 142H278" stroke-dasharray="5 3"/><g transform="translate(80 142) rotate(${-v})"><path d="M0 0h155"/><rect x="55" y="-37" width="50" height="37" fill="#d7e8ff"/>${vec(80,-18,0,-n*.54)}${vec(80,0,f*.6,0,green)}<g transform="translate(80 -18) rotate(${v})">${vec(0,0,0,38,red)}</g></g>`;
  data=[['静止所需摩擦',f.toFixed(1)+' N'],['静摩擦上限',(n*.5).toFixed(1)+' N'],['接触状态',f<=n*.5?'可静止':'将下滑']];
 }else if(id===7){
  svg=`<rect x="40" y="74" width="240" height="12" rx="6" fill="#e1ecff"/>${pin(48,80)}<rect x="145" y="66" width="30" height="28" fill="#c0d8ff"/>${vec(160,80,v*25,0)}${vec(160,80,0,-v*16,green)}${pin(160,80,3)}`;
  data=[['相对速度 · 蓝',v+' m/s'],['科氏加速度 · 绿',Math.abs(v*6)+' m/s²'],['方向',v>0?'竖直向上':v<0?'竖直向下':'大小为零']];
 }else if(id===8){
  const x=123+52*Math.sin(a),y=80-52*Math.cos(a),vx=2+2*Math.cos(a),vy=-2*Math.sin(a);
  svg=`<path d="M19 132h277" />${pin(123,80,52)}<path d="M123 132V80L${x} ${y}" stroke-dasharray="5 3"/>${vec(123,80,44,0)}${vec(x,y,22*vx,-22*vy,green)}${pin(x,y)}${pin(123,132,3)}`;
  data=[['水平分量',(+vx.toFixed(2))+' m/s'],['竖直分量',(+vy.toFixed(2))+' m/s'],['合速率 · 绿',Math.hypot(vx,vy).toFixed(2)+' m/s']];
 }else{
  const k=9.8*(1-v)/(4+v);
  svg=`<path d="M38 153 214 51.38V153z" fill="#e8f0ff"/>${pin(114,86.03,20)}${pin(214,51.38,20)}<path d="M114 86.03 204 34.06 M234 51.38v34.62"/><rect x="218" y="86" width="32" height="${9+16*v}" fill="#c5dcff"/>${vec(114,86.03,-19.05*k,11*k,red)}${vec(267,85,0,-22*k,red)}`;
  data=[['等效质量',(4+v).toFixed(1)+' kg'],['质心加速度',k.toFixed(2)+' m/s²'],['加速度方向',v===1?'大小为零':v>1?'沿坡向上':'沿坡向下']];
 }
 return `<svg viewBox="0 0 320 165" fill="none" stroke="#465d83" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg><div>${data.map(([l,n])=>`<div><span>${l}</span><b>${n}</b></div>`).join('')}</div>`
}

// A 卷解析图。几何和矢量按题意构造，坐标仅用于绘制。
function solutionFigures(q){
 if(q.set!==0)return '';
 const base='#334d75',c='#245fe4',t='#038779',u='#c45a11',w='#8b57c5';
 const line=(x,y,X,Y,dash=false,ink=base,width=1.8)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${ink}" stroke-width="${width}" ${dash?'stroke-dasharray="5 4"':''}/>`;
 const text=(x,y,str,ink=base,anchor='middle')=>`<text x="${x}" y="${y}" fill="${ink}" font-size="14.5" stroke="none" text-anchor="${anchor}" font-family="Georgia, Microsoft YaHei, sans-serif">${str.replace(/_([A-Za-z0-9]+)/g,'<tspan dy="3" font-size="11">$1</tspan><tspan dy="-3"> </tspan>')}</text>`;
 const circle=(x,y,r=3.3,fill='#fff')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${base}" stroke-width="1.7"/>`;
 const arrow=(x,y,X,Y,color=c)=>`<g transform="translate(${x} ${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})" fill="${color}" stroke="${color}"><path d="M0 0h${Math.hypot(X-x,Y-y)-4}" stroke-width="2.4"/><path d="M${Math.hypot(X-x,Y-y)} 0l-9-3.5 1.5 3.5-1.5 3.5Z" stroke="none"/></g>`;
 const rod=(x,y,X,Y)=>line(x,y,X,Y,false,'#adc1df',9)+line(x,y,X,Y,false,base,1.2);
 const panel=(name,art,cap)=>`<figure><strong>${name}</strong><svg role="img" aria-label="${name}" viewBox="0 0 310 197" stroke-linecap="round" stroke-linejoin="round" fill="none">${art}</svg><figcaption>${math(cap)}</figcaption></figure>`;
 let panels='';
 if(q.n===1){
  panels=panel('俯视图 · 刀尖处的外力',
   arrow(86,160,271,160,base)+arrow(86,160,86,12,base)+text(279,167,'x')+text(73,15,'y')+text(71,177,'O')+
   line(131,40,131,160,true)+line(86,40,131,40,true)+line(86,160,131,40,false,'#b4c9e7')+
   arrow(131,40,58,40,c)+arrow(131,40,131,109,t)+text(60,31,'F_x',c)+text(150,110,'F_y',t)+
   circle(131,40,8)+line(126,35,136,45,false,u)+line(136,35,126,45,false,u)+text(202,43,'F_z  指入纸面',u)+
   text(131,180,'75 mm')+text(46,105,'200 mm'),
   '按图中的受力箭头取负分量。左端约束力与所示外力反向。')+
   panel('沿 z 轴看力矩方向',
   arrow(82,157,273,157,base)+arrow(82,157,82,14,base)+text(278,163,'x')+text(69,20,'y')+text(68,173,'O')+
   line(127,37,127,157,true)+line(82,37,127,37,true)+arrow(127,37,60,37,c)+arrow(127,37,127,126,t)+circle(127,37)+
   `<path d="M150 157A68 68 0 0 0 82 89" stroke="${c}" stroke-width="2.2"/><path fill="${c}" d="M81 89l10-4v9Z"/><path d="M82 128A29 29 0 0 1 111 157" stroke="${t}" stroke-width="2.2"/><path fill="${t}" d="M111 157l-5-10h9Z"/>`+
   text(222,81,'+ 30 N·m',c)+text(222,109,'− 5.625 N·m',t),
   '蓝色径向力产生正矩，绿色轴向力产生负矩。两项相加得外力矩 $M_z$。')
 }else if(q.n===2){
  panels=panel('先拆 DF · 看 E 处法向',
   rod(64,93,250,93)+line(105,41,209,145,true)+arrow(157,93,220,30,t)+arrow(64,93,12,93,c)+arrow(64,93,64,119,c)+arrow(250,93,250,137,u)+
   circle(64,93)+circle(157,93)+text(59,79,'D')+text(160,82,'E')+text(242,26,'N_E',t)+text(31,82,'2F',c)+text(47,131,'F',c)+text(265,138,'F',u)+
   line(64,161,250,161,true)+text(110,179,'a')+text(205,179,'a'),
   '对 D 取矩，E 点的竖直分力为 $2F$。E 的两个分量均为正。')+
   panel('再看 AB · 铰力反向',
   rod(135,38,135,160)+arrow(135,38,110,38,t)+arrow(135,38,135,63,t)+arrow(135,99,185,99,c)+arrow(135,99,135,74,c)+arrow(135,160,110,160,u)+
   [38,99,160].map(y=>circle(135,y)).join('')+text(150,34,'A')+text(120,110,'D')+text(150,166,'B')+text(90,42,'F',t)+text(115,74,'F',t)+text(151,71,'F',c)+text(200,104,'2F',c)+text(90,165,'F',u),
   '蓝色箭头是 D 对 AB 的力。AB 对 B 取矩求水平分量，AC 对 C 取矩求竖直分量。')
 }else if(q.n===3){
  panels=panel('速度图 · 同向等大',
   rod(108,67,213,67)+rod(108,67,108,172)+circle(213,67,52.5,'#edf4ff')+line(213,14.5,213,119.5,true)+
   arrow(108,67,30,67,c)+arrow(213,67,135,67,c)+circle(108,67)+circle(213,67)+circle(108,172)+circle(213,14.5,2.3)+text(111,53,'A')+text(227,56,'B')+text(95,185,'O')+text(50,53,'v_A',c)+text(180,53,'v_B',c)+text(229,13,'O₁'),
   '两个速度均向左，大小均为 $2$ m/s。连杆 AB 此刻的角速度为零。')+
   panel('加速度图 · 首尾相接',
   line(54,118,260,118,true)+line(54,166,260,166,true)+line(54,22,260,22,true)+
   arrow(74,118,74,166,u)+arrow(154,166,154,22,t)+arrow(235,118,235,22,c)+
   text(49,151,'a_A',u)+text(74,185,'4',u)+text(154,16,'12',t)+text(184,84,'a_BA',t)+text(235,16,'8',c)+text(259,76,'a_B',c),
   '向上为正，$-4+12=8$ m/s²。中间是 B 相对 A 的转动切向分量，右侧是绝对加速度。')
 }else if(q.n===4){
  panels=panel('速度矢量图 · 以圆心 C 为动点',
   arrow(234,155,160,26.83,t)+arrow(160,26.83,86,155,u)+arrow(234,155,86,155,c)+circle(234,155)+
   text(249,163,'C')+text(223,87,'v_e',t)+text(98,87,'v_r',u)+text(160,177,'v_C',c),
   '绿色为牵连速度，橙色为沿杆向下的相对速度。两者之和水平向左。')+
   panel('加速度矢量图 · 沿杆法向投影',
   arrow(216,33,139.79,33,t)+arrow(139.79,33,101.68,99,u)+arrow(101.68,99,216,165,w)+arrow(216,33,216,165,c)+circle(216,33)+
   text(231,31,'C')+text(178,20,'a_e',t)+text(99,63,'a_r',u)+text(143,154,'a_k',w)+text(236,103,'a_C',c),
   '绿色合并牵连切向与法向项，橙色沿杆，紫色科氏项垂直于杆。合加速度竖直向下。')
 }else if(q.n===5){
  panels=panel('滚子 A · 绳力过轮心',
   line(30,193,264,57)+circle(145,80,48,'#ebf3ff')+line(145,80,169,121.57,true)+
   arrow(145,80,239,25.7,c)+arrow(145,80,145,177,u)+arrow(169,121.57,206,100.2,t)+arrow(169,121.57,121,38.43,w)+
   circle(145,80)+text(163,79,'A')+text(253,24,'T_A',c)+text(153,187,'m₁g',u)+text(221,100,'f',t)+text(109,34,'N',w),
   '若滚子加速下滚，静摩擦沿坡向上。对轮心取矩时，只有它提供转动力矩。')+
   panel('滑轮 B 与重物 C · 分开受力',
   circle(112,78,38,'#ebf3ff')+circle(112,78)+line(112,78,93,45.1,true)+line(112,78,150,78,true)+
   arrow(93,45.1,33,79.74,c)+arrow(150,78,150,152,t)+text(23,96,'T_A',c)+text(153,174,'T_C',t)+text(113,66,'O')+
   `<rect x="219" y="74" width="42" height="43" rx="3" fill="#f1f5fa" stroke="${base}" stroke-width="1.5"/>`+
   arrow(240,74,240,24,t)+arrow(240,117,240,167,u)+text(240,101,'C')+text(262,26,'T_C',t)+text(240,186,'m₂g',u),
   '左侧只画对轴有矩的力，省略轮重和轴反力。两侧绳力的差产生转动。')
 }else if(q.n===6){
  panels=panel('整体受力 · 平台向左滑',
   `<rect x="80" y="88" width="146" height="37" rx="2" fill="#eff4fc" stroke="${base}"/><rect x="89" y="59" width="45" height="21" rx="2" stroke="${base}" fill="#dce9ff"/>`+circle(100,84)+circle(124,84)+line(41,125,260,125)+
   arrow(152,125,152,23,t)+arrow(184,75,184,173,u)+arrow(121,125,245,125,c)+text(139,27,'N',t)+text(188,190,'(m₁ + m₂)g',u)+text(255,116,'f N',c)+text(111,73,'D'),
   '仅示外力方向，作整体研究时内部绳力成对消去。平台左滑，动摩擦向右。')+
   panel('加速度合成 · 向右取正',
   arrow(57,35,253,35,base)+text(264,41,'x')+arrow(129,69,59,69,u)+arrow(59,103,239,103,t)+line(59,78,59,102,true)+
   arrow(129,142,239,142,c)+line(129,90,129,153,true)+line(239,89,239,153,true)+
   text(94,59,'a',u)+text(192,92,'b',t)+text(181,164,'a + b',c),
   '示意平台加速度向左的情形。小车对地加速度等于平台加速度与相对加速度之和。')
 }
 return `<div class="diagramPair">${panels}</div>`
}
