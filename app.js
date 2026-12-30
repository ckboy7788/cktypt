{
const KEY='cktypt',$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],m=$('#m');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const EX=[7,8,10,13,14],PROB=Array.from({length:17},(_,i)=>i+1).filter(n=>!EX.includes(n)),PF=['第 1 場','第 2 場','第 3 場','第 4 場','第 5 場','決賽'],TRI=['R','O','V'];
const S=Object.assign({final:0,n:3,teams:['','','',''],round:0,i:0,rem:null,at:0,run:0,mute:0,role:'R',q:0,jury:3,g:{},ref:[0,0,0,0],prob:{},names:['','','','',''],line:{},ck:{}},(()=>{try{return JSON.parse(localStorage[KEY])}catch{return{}}})());
let tErr;const save=()=>{try{localStorage[KEY]=JSON.stringify(S)}catch{if(!tErr){tErr=1;toast('這個瀏覽器不能儲存，關掉後內容會消失')}}};
let tt;const toast=x=>{const e=$('#toast');e.textContent=x;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
const team=i=>S.teams[i]||'第 '+(i+1)+' 隊';

/* 計時 */
const stages=()=>STAGES.filter(s=>!S.final||!s[6]).map(s=>S.final&&s[2]=='正方準備'?[s[0],1,...s.slice(2)]:s);
const who=r=>r=='J'?-1:(S.round+'ROVB'.indexOf(r)-0)%S.n;
const left=()=>S.run?S.rem-(Date.now()-S.at):S.rem;
const fmt=ms=>{const s=ms>=0?Math.ceil(ms/1000):Math.floor(-ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let ac,lock,prev=null;
const beep=(n,f)=>{if(S.mute||!ac)return;for(let k=0;k<n;k++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*.32;o.frequency.value=f;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3)}};
const awake=async on=>{try{if(on)lock=await navigator.wakeLock?.request('screen');else{await lock?.release();lock=null}}catch{}};
const setStage=i=>{const L=stages();S.i=Math.max(0,Math.min(i,L.length-1));S.rem=L[S.i][1]*6e4;S.at=Date.now();S.run=0;prev=null;awake(0);save()};
const toggle=()=>{if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)()}catch{}ac?.resume();if(S.run){S.rem=left();S.run=0}else{S.at=Date.now();S.run=1}awake(S.run);save();timer()};
const adjust=d=>{S.rem=left()+d;S.at=Date.now();save();tick()};
if(S.rem==null)setStage(0);
S.i=Math.min(S.i,stages().length-1);

const timer=()=>{const L=stages(),s=L[S.i],t=who(s[0]),last=S.i==L.length-1,tot=L.reduce((a,x)=>a+x[1],0);
m.innerHTML=`<section class="stage ${s[0]} ${s[5]?'prep':''}" id="st">
<p class="who">${ROLE[s[0]][0]} ${ROLE[s[0]][1]}${t>=0?'：'+esc(team(t)):''}</p><h1>${s[2]}</h1>
<button class="clock" data-a="toggle" aria-label="開始或暫停"><span id="ck"></span><small id="cs"></small></button>
<div class="bar"><i id="bi"></i>${s[1]==14?'<b style="left:'+(400/14)+'%" title="反方發言上限 4 分鐘"></b>':''}</div>
<p class="en" lang="en">${s[3]}</p><p id="hint">${s[4]}</p>
<div class="row btns"><button class="k go" data-a="toggle" id="go"></button><button class="k" data-a="next">${last?(S.round<S.n-1?'下一回合':'回到第 1 回合'):'下一段'}</button><button class="g" data-a="back" ${S.i?'':'disabled'}>上一段</button><button class="g" data-a="reset">重設</button><button class="g" data-a="m30">減 30 秒</button><button class="g" data-a="p30">加 30 秒</button><button class="g" data-a="mute">${S.mute?'開啟提示音':'關閉提示音'}</button></div></section>
<div class="wrap"><div class="two"><section class="box"><h2>第 ${S.round+1} 回合流程，共 ${tot} 分鐘</h2><ol class="list">${L.map((x,i)=>`<li><button class="${x[0]} ${i<S.i?'done':''}" data-a="jump" data-v="${i}" ${i==S.i?'aria-current="step"':''}><b>${ROLE[x[0]][0]}</b><span>${x[2]}</span><span>${x[1]}</span></button></li>`).join('')}</ol></section>
<section class="box"><h2>這一場的設定</h2>
<div class="row"><button data-a="final" data-v="0" aria-pressed="${!S.final}">第 1 至 4 場</button><button data-a="final" data-v="1" aria-pressed="${!!S.final}">第 5 場、決賽</button></div>
<div class="row"><button data-a="n" data-v="3" aria-pressed="${S.n==3}">三隊</button><button data-a="n" data-v="4" aria-pressed="${S.n==4}">四隊</button></div>
<div class="row">${Array.from({length:S.n},(_,i)=>`<button data-a="round" data-v="${i}" aria-pressed="${S.round==i}">第 ${i+1} 回合</button>`).join('')}</div>
<div class="teams">${Array.from({length:S.n},(_,i)=>{const r='ROVB'[(i-S.round+S.n)%S.n];return`<label class="${r}"><b>${ROLE[r][0]}</b><input id="t${i}" data-t="${i}" maxlength="16" placeholder="第 ${i+1} 隊" value="${esc(S.teams[i])}"></label>`}).join('')}</div>
<p class="mut">角色會依回合自動輪替。3 分鐘以上的段落，剩 1 分鐘響一聲；時間到響三聲，之後開始計算超時。電腦可按空白鍵開始或暫停，左右鍵換段。</p></section></div></div>`;tick()};
const tick=()=>{const e=$('#ck');if(!e)return;const s=stages()[S.i],T=s[1]*6e4,r=left(),ov=r<=-1000;
e.textContent=(ov?'+':'')+fmt(ov?r:Math.max(0,r));$('#cs').textContent=ov?'超時':'';$('#st').classList.toggle('over',r<=0&&!!S.run);
$('#bi').style.width=Math.max(0,Math.min(100,100-r/T*100))+'%';$('#go').textContent=S.run?'暫停':r<T?'繼續':'開始';
if(s[1]==14)$('#hint').textContent=T-r<24e4?s[4]:'反方發言時間已到 4 分鐘，進入討論。';
if(S.run&&prev!=null){if(prev>6e4&&r<=6e4&&s[1]>=3)beep(1,880);if(prev>0&&r<=0)beep(3,660)}prev=r};
setInterval(tick,200);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.run)awake(1)});

/* 角色 */
const li=a=>'<ul class="p">'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const roles=()=>{const r=S.role,c=CARDS[r],mx=Math.max(...c.plan.map(x=>x[1])),q=QUESTIONS[S.q%QUESTIONS.length];
m.innerHTML=`<div class="tabs">${TRI.map(x=>`<button class="${x}" data-a="role" data-v="${x}" aria-pressed="${x==r}">${ROLE[x][0]}<small>${ROLE[x][1]}，權重 ${WEIGHT[x]}</small></button>`).join('')}</div>
<section class="hero ${r}"><p>${c.job}</p></section>
<div class="wrap ${r}"><section class="box"><h2>${{R:'12 分鐘報告',O:'14 分鐘發言與討論',V:'5 分鐘發言'}[r]}怎麼分配</h2><div class="plan">${c.plan.map(p=>`<div><span>${p[0]}</span><i style="width:${p[1]/mx*100}%"></i><span>${p[1]} 分</span></div>`).join('')}</div></section>
<div class="two"><section class="box"><h2>上場時記得</h2>${li(c.tips)}<h2>最常失分</h2>${li(c.bad)}</section><section class="box"><h2>可以直接用的英文</h2><div class="say">${c.say.map(x=>`<div><b lang="en">${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div></section></div>
<section class="draw"><h2>質詢練習</h2><p class="mut">隊友抽一題，用你的研究題目在 30 秒內回答。方向：${q[0]}</p><b lang="en">${q[1]}</b><p>${q[2]}</p><div class="row"><button data-a="draw">再抽一題</button></div></section>
<p><a href="handout.pdf">下載可列印的提示卡、評分表與檢核表（PDF）</a></p></div>`};

/* 評分：最高與最低先平均成一個分數，再與其餘相加，除以（評審數－1） */
const avg=a=>{const v=a.slice().sort((x,y)=>x-y),n=v.length;if(!n)return null;if(n==1)return v[0];return((v[0]+v[n-1])/2+v.slice(1,-1).reduce((s,x)=>s+x,0))/(n-1)};
const w=(t,r)=>r=='R'?3-.2*Math.max(0,S.ref[t]-3):WEIGHT[r];
const valid=x=>Number.isInteger(+x)&&+x>=1&&+x<=10&&x!=='';
const cell=(t,r)=>{const a=Array.from({length:S.jury},(_,j)=>S.g[t+r+j]??'').filter(valid).map(Number);return a.length==S.jury?avg(a):null};
const sp=t=>{const p=TRI.map(r=>{const a=cell(t,r);return a==null?null:a*w(t,r)});return{v:Math.round((p.reduce((s,x)=>s+(x||0),0)+1e-9)*10)/10,full:p.every(x=>x!=null)}};
const score=()=>{const T=Array.from({length:S.n},(_,i)=>i);
m.innerHTML=`<div class="wrap"><section class="box"><h1>模擬賽評分</h1><p>每位評審給每個角色 1 到 10 的整數分。隊名和計時頁共用，三隊或四隊也在那裡設定。</p>
<div class="row"><label class="row">評審人數 <select id="jury" data-c="jury">${[1,2,3,4,5,6].map(x=>`<option ${x==S.jury?'selected':''}>${x}</option>`).join('')}</select></label><button data-a="clear">清除分數</button><button data-a="undo" ${S.old?'':'hidden'}>復原分數</button></div></section>
<section class="box"><h2>這一場的總分</h2><div class="rank" id="rank"></div></section>
${T.map(t=>`<section class="tm"><h2>${esc(team(t))}</h2>${TRI.map(r=>`<div class="gr ${r}"><b>${ROLE[r][0]}</b><div class="js" style="--j:${S.jury}">${Array.from({length:S.jury},(_,j)=>`<input id="g${t}${r}${j}" data-g="${t}${r}${j}" type="number" inputmode="numeric" min="1" max="10" step="1" aria-label="${esc(team(t))} ${ROLE[r][0]} 評審 ${j+1}" value="${esc(S.g[t+r+j]??'')}">`).join('')}</div><span class="r" id="r${t}${r}"></span></div>`).join('')}
<label class="row">初賽累計已拒絕的題數 <select id="ref${t}" data-ref="${t}">${[0,1,2,3,4,5].map(x=>`<option ${x==S.ref[t]?'selected':''}>${x}</option>`).join('')}</select><span class="mut">前 3 題不扣，第 4 題起每題讓正方權重減 0.2</span></label></section>`).join('')}
<section class="box"><h2>給分時看什麼</h2><p class="mut">練習用的摘要，不是官方評分表。</p><div class="cr">${TRI.map(r=>`<div class="${r} box"><h3>${ROLE[r][0]} ${ROLE[r][1]}</h3>${li(CRIT[r])}</div>`).join('')}</div></section>
<section class="box"><h2>總分怎麼算</h2><p>一個角色的最高分和最低分先平均成一個分數，再和其餘分數相加，除以「評審人數減 1」，然後乘上角色權重。三個角色加起來，四捨五入到小數第一位。</p></section></div>`;calc()};
const calc=()=>{const T=Array.from({length:S.n},(_,i)=>({t:i,...sp(i)})).sort((a,b)=>b.v-a.v);
$('#rank').innerHTML=T.map(x=>`<div><b>${esc(team(x.t))}</b><i style="width:${x.v/60*100}%"></i><span>${x.v.toFixed(1)}</span></div>`).join('')+(T.every(x=>x.full)?'':'<p class="mut">分數還沒填完，目前只加總已填滿的角色。滿分 60。</p>');
T.forEach(({t})=>TRI.forEach(r=>{const a=cell(t,r);$('#r'+t+r).textContent=a==null?'權重 '+w(t,r).toFixed(1):(a*w(t,r)).toFixed(1)+' 分'}))};

/* 檢核表 */
const checks=(k,A)=>`<div class="cks">${A.map(([h,l],i)=>`<section><h3>${h}</h3>${l.map((x,j)=>{const id=k+i+'-'+j;return`<label class="ck"><input type="checkbox" id="${id}" data-k="${id}" ${S.ck[id]?'checked':''}><span>${x}</span></label>`}).join('')}</section>`).join('')}</div>`;
const nm=i=>S.names[i]||'隊員 '+'ABCDE'[i];
const ST=['未決定','主攻','備用','拒絕'];
const probMsg=()=>{const c=ST.map((_,i)=>PROB.filter(p=>(S.prob[p]?.s||0)==i).length),ready=c[1]+c[2],u=12-ready,x=Math.min(u,5);
if(c[0]==12)return{none:1,t:'替每一題選好狀態，這裡會算出要不要擔心拒題扣權重。'};
return{bad:u>3,t:`可報告 ${ready} 題（主攻 ${c[1]}、備用 ${c[2]}），其餘 ${u} 題。`+(u>5?`最多只能拒絕 5 題，可能被迫報告沒準備的題目，至少再準備 ${u-5} 題。`:u>3?`最壞情況要拒絕 ${x} 題，正方權重降到 ${(3-.2*(x-3)).toFixed(1)}。`:'對手專挑沒準備的題目，也不會被扣權重。')}};
const lineMsg=()=>{const e=[],rc=[0,0,0,0,0];let miss=0;PF.forEach((p,i)=>{const c=[0,0,0,0,0];TRI.forEach(r=>{const v=S.line[i+r];if(v==null||v===''){miss++;return}c[v]++;if(r=='R'&&i<5)rc[v]++});c.forEach((n,k)=>{if(n>(i==5?1:2))e.push(`${nm(k)}在${p}上場 ${n} 次，上限 ${i==5?1:2} 次`)})});
rc.forEach((n,k)=>{if(n>3)e.push(`${nm(k)}在初賽當正方 ${n} 次，上限 3 次`)});
return{bad:e.length>0,none:!e.length&&miss,t:e.length?e.join('；')+'。':miss?`還有 ${miss} 個位置沒排，已排的都在上限內。`:'六場都排好了，次數都在上限內。'}};
const msgs=()=>{for(const[id,f]of[['pm',probMsg],['lm',lineMsg]]){const o=f(),e=$('#'+id);e.textContent=o.t;e.className='msg '+(o.bad?'bad':o.none?'':'ok')}};
const teamPg=()=>{m.innerHTML=`<div class="wrap"><section class="box"><h1>隊伍備賽</h1><p>先盤點題目，再排主講人。最後用檢核表確認有沒有漏掉的事。</p></section>
<section class="box"><h2>12 題盤點</h2><p class="mut">第 19 屆不採用第 7、8、10、13、14 題。備註可寫題目簡稱、主責的人和目前進度。</p><p id="pm" role="status"></p><div class="pb">${PROB.map(p=>`<div><b>第 ${p} 題</b><input id="pn${p}" data-pn="${p}" maxlength="40" aria-label="第 ${p} 題備註" placeholder="備註" value="${esc(S.prob[p]?.n)}"><select id="ps${p}" data-ps="${p}" aria-label="第 ${p} 題狀態">${ST.map((x,i)=>`<option value="${i}" ${(S.prob[p]?.s||0)==i?'selected':''}>${x}</option>`).join('')}</select></div>`).join('')}</div></section>
<section class="box"><h2>主講人排班</h2><p class="mut">初賽每人每場最多上場 2 次，五場初賽最多當 3 次正方；決賽每人 1 次。</p><div class="names">${S.names.map((x,i)=>`<input id="nm${i}" data-nm="${i}" maxlength="8" aria-label="隊員 ${'ABCDE'[i]} 的稱呼" placeholder="隊員 ${'ABCDE'[i]}" value="${esc(x)}">`).join('')}</div><p id="lm" role="status"></p>
<table><thead><tr><th>場次</th>${TRI.map(r=>`<th class="${r}" style="color:var(--c)">${ROLE[r][0]}</th>`).join('')}</tr></thead><tbody>${PF.map((p,i)=>`<tr><th>${p}</th>${TRI.map(r=>`<td><select id="l${i}${r}" data-l="${i}${r}" aria-label="${p} ${ROLE[r][0]}"><option value="">未排</option>${S.names.map((_,k)=>`<option value="${k}" ${String(S.line[i+r]??'')===String(k)?'selected':''}>${esc(nm(k))}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table>
<div class="row"><button data-a="copy">複製盤點與排班，貼到群組</button></div><textarea id="ct" hidden rows="8" readonly aria-label="盤點與排班文字"></textarea></section>
<section class="box"><h2>學生檢核表</h2>${checks('s',STUDENT)}</section></div>`;msgs()};
const text=()=>'【題目盤點】\n'+probMsg().t+'\n'+PROB.map(p=>`${p}. ${ST[S.prob[p]?.s||0]} ${S.prob[p]?.n||''}`.trim()).join('\n')+'\n\n【主講人排班】正方／反方／評論方\n'+PF.map((p,i)=>p+'：'+TRI.map(r=>{const v=S.line[i+r];return v==null||v===''?'未排':nm(v)}).join('／')).join('\n');
const days=(y,mo,d)=>{const n=new Date();return Math.round((new Date(y,mo-1,d)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
const coach=()=>{const D=[['報名截止',2027,1,28,'1/28（四）中午 12:00'],['比賽開始',2027,3,5,'3/5（五）至 3/8（一）']];
m.innerHTML=`<section class="dates">${D.map(x=>{const n=days(x[1],x[2],x[3]);return`<div>${x[0]}<b>${n>0?n+' 天':n==0?'今天':'已過'}</b>${x[4]}</div>`}).join('')}<div>每校上限<b>2 隊</b>每隊 3 至 5 人</div></section>
<div class="wrap"><section class="box"><h1>帶隊老師</h1><p>第 19 屆 TYPT，日期於 2026/12/30 查自<a href="https://typt.phy.ntnu.edu.tw/">官方網站</a>。老師管進度、安全和行政，實驗設計與推導留給學生。</p></section>${checks('c',COACH)}<p><a href="handout.pdf">下載可列印的提示卡、評分表與檢核表（PDF）</a></p></div>`};

/* 工具 */
const fx=x=>x.replace(/`　(?=[A-Z])/g,'`<br>').replace(/`([^`]+)`/g,(_,c)=>`<code>${esc(c)}</code>`);
const stepH=(k,a,i)=>{const id='t'+k+i;return`<li class="st"><h3>${a[0]}</h3><div class="sb"><ol>${a[1].map(x=>'<li>'+fx(x)+'</li>').join('')}</ol>${a[2]?`<figure class="f-${a[2]}"><a href="tools/img/${a[2]}.webp" title="看原圖"><img src="tools/img/${a[2]}.webp" alt="${esc(a[3])}" loading="lazy"></a><figcaption>${a[3]}</figcaption></figure>`:''}</div>${a[4]?`<details class="chk"><summary>核對答案</summary><p>${a[4]}</p></details>`:''}<label class="ck"><input type="checkbox" data-k="${id}" ${S.ck[id]?'checked':''}><span>這一步完成了</span></label></li>`};
const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const chap=k=>{const c=CH.filter(x=>x[2]==k);return c.length?`<div class="vid"><b>看 CK師示範</b>${c.map(x=>`<a href="${VID}?t=${x[0]}s" target="_blank" rel="noopener"><span>${mm(x[0])}</span>${x[1]}</a>`).join('')}</div>`:''};
const gmsg=v=>{if(v===''||!isFinite(v))return'';v=+v;const a=Math.abs(v),n=(x,t=.06)=>Math.abs(a/x-1)<t;
if(v<0&&n(9.8))return'大小正確，符號反了。確認 y 軸向上，並用 g = −2A。';
if(a>=9.7&&a<=9.9)return'正確。和設定值 9.80 相差在 1% 以內。';
if(n(4.9))return'少了一半。A 是 −½g，所以 g = −2A，要再乘 2。';
if(n(14.7))return'大約是 1.5 倍。校正桿可能還停在畫面中間，沒有拖到黃尺兩端。';
if(n(39.2)||n(2.45))return'差了 4 倍。影格率可能差 2 倍，因為加速度和時間的平方有關。';
if(n(9.8,.08))return'接近，但差超過 1%。放大畫面，把校正桿兩端重新對準刻度，再檢查有沒有標歪的點。';
return'差得比較多。依序檢查校正桿是否為 1.000 m、影格率是否為 30、單位是否為公尺和秒。'};
const tools=()=>{const k=TOOLS[S.tool]?S.tool:'T',t=TOOLS[k];
m.innerHTML=`<div class="tl">${Object.entries(TOOLINTRO).map(([c,[a,b]])=>`<button data-a="tool" data-v="${c}" aria-pressed="${c==k}">${a}<small>${b}</small></button>`).join('')}</div>
<div class="wrap"><section class="box"><h1>${TOOLINTRO[k][0]}</h1><p>${t.lead}${t.time}。四個工具用同一個練習：從一段拋球影片求出重力加速度，最後做成報告和簡報。</p><div class="row dl">${t.files.map(f=>`<a href="tools/${f[0]}" download>下載${f[1]}</a>`).join('')}<a href="tools/guide.pdf">四個工具的講義 PDF</a></div><p class="mut">拋球的影片與數據是電腦模擬產生，設定值 g = 9.80 m/s²，只供練習。${k=='T'?'截圖取自 2026 年 12 月的測試版，正式版的按鈕位置可能略有不同。做完的 Tracker 檔若在舊版打不開，直接從練習影片做一次就好。':'選單名稱以電腦版 Office 為準。'}</p>${chap(k)}</section>
<ol class="sts">${t.steps.map((a,i)=>stepH(k,a,i)).join('')}</ol>
${k=='T'?`<section class="box"><h2>${RAMP.title}</h2><p>${RAMP.lead}</p><div class="row dl"><a href="${RAMP.video}" target="_blank" rel="noopener">打開斜面影片</a></div></section><ol class="sts">${RAMP.steps.map((a,i)=>stepH('R',a,i)).join('')}</ol>`:''}
${k=='T'||k=='X'?`<section class="box gq"><h2>檢查拋球練習的 g</h2><label class="fld" for="gv">輸入練習影片算出的 g（m/s²）</label><input id="gv" inputmode="text" autocomplete="off" placeholder="例如 9.78"><p id="gm" role="status"></p></section>`:''}
<div class="two"><section class="box"><h2>換成自己的實驗時</h2>${li(t.own)}</section><section class="box"><h2>帶隊老師：分 4 次帶</h2>${TEACH.map(x=>`<h3>${x[0]}</h3>${li(x[1])}`).join('')}</section></div></div>`};

/* 路由與事件 */
const V={timer,roles,score,team:teamPg,tools,coach};
const page=()=>V[location.hash.slice(1)]?location.hash.slice(1):'timer';
const show=()=>{V[page()]();$$('nav a').forEach(a=>a.hash=='#'+page()?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
addEventListener('hashchange',show);
const A={toggle,next(){if(S.i<stages().length-1)setStage(S.i+1);else{S.round=(S.round+1)%S.n;setStage(0)}timer()},back(){setStage(S.i-1);timer()},reset(){setStage(S.i);timer()},
m30(){adjust(-3e4)},p30(){adjust(3e4)},mute(){S.mute=+!S.mute;save();timer()},jump(v){setStage(+v);timer();scrollTo(0,0)},
final(v){S.final=+v;setStage(0);timer()},n(v){S.n=+v;S.round=Math.min(S.round,S.n-1);setStage(0);timer()},round(v){S.round=+v;setStage(0);timer()},
tool(v){S.tool=v;save();tools();scrollTo(0,0)},role(v){S.role=v;save();roles();scrollTo(0,0)},draw(){let q;do q=Math.floor(Math.random()*QUESTIONS.length);while(q==S.q);S.q=q;save();const y=scrollY;roles();scrollTo(0,y)},
clear(){S.old=S.g;S.g={};save();score();toast('已清除，可按復原')},undo(){S.g=S.old;delete S.old;save();score()},
async copy(){try{await navigator.clipboard.writeText(text());toast('已複製')}catch{const t=$('#ct');t.hidden=false;t.value=text();t.select();toast('請長按選取文字複製')}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v)});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
if(d.t!=null){S.teams[d.t]=t.value.trim();const s=stages()[S.i],k=who(s[0]);$('.who').textContent=ROLE[s[0]].join(' ')+(k>=0?'：'+team(k):'')}
else if(d.g){S.g[d.g]=t.value;calc()}
else if(d.ref!=null){S.ref[d.ref]=+t.value;calc()}
else if(d.c=='jury'){S.jury=+t.value;save();score();return}
else if(t.id=='gv'){$('#gm').textContent=gmsg(t.value.trim().replace(',','.').replace('−','-'));return}
else if(d.k)S.ck[d.k]=+t.checked;
else if(d.pn)(S.prob[d.pn]??={}).n=t.value;
else if(d.ps){(S.prob[d.ps]??={}).s=+t.value;msgs()}
else if(d.nm!=null){S.names[d.nm]=t.value.trim();$$('[data-l] option[value="'+d.nm+'"]').forEach(o=>o.textContent=nm(d.nm));msgs()}
else if(d.l){S.line[d.l]=t.value;msgs()}else return;save()});
document.addEventListener('keydown',e=>{if(page()!='timer'||e.target.closest('input,select,a')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==' '){e.preventDefault();if(!e.repeat)toggle()}else if(e.key=='ArrowRight')A.next();else if(e.key=='ArrowLeft'&&S.i)A.back()});
document.addEventListener('keyup',e=>{if(e.key==' '&&page()=='timer'&&e.target.closest('button'))e.preventDefault()});
show();
}
