/* 隊員區：這個檔案是空殼，討論、數據、模擬與文獻都在資料庫裡，登入並且在老師名單內才讀得到。
   老師的帳號不寫在這裡，由資料庫規則判斷：只有老師讀得到整份名單。 */
(()=>{
const CFG={apiKey:'AIzaSyCPG4lSuB_d-6o5E3ae3kTH2lcArOrf33w',authDomain:'ckboy7788-38ec2.firebaseapp.com',projectId:'ckboy7788-38ec2',appId:'1:68566039822:web:ffb6a2ae6e3404b9916b5f'},FB='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const Q=[1,2,3,4,5,6,9,11,12,15,16,17],URL_Q='https://iypt.org/iypt-2027-problems/';
const KIND={talk:'討論',ask:'問題',todo:'待辦',model:'理論想法',mock:'模擬賽紀錄'};
const $=(s,e=document)=>e.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let auth,db,me,team,names={A:'甲隊',B:'乙隊'},posts=[],data=[],offs=[],frame=null,simCache={},pending=null;
const say=t=>{const e=$('#say');if(e)e.textContent=t},toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)};
const denied=e=>e&&e.code==='permission-denied',oops=e=>toast(denied(e)?'沒有權限，請重新登入或問老師。':'沒有存到：'+(e.message||e));
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error('連不到登入服務，請檢查網路。'));document.head.append(s)});
const late=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('太久沒有回應，請重新整理再試。')),ms))]);
const when=t=>{if(!t||!t.toDate)return '剛剛';return t.toDate().toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})};
const now=()=>firebase.firestore.FieldValue.serverTimestamp(),coach=()=>me.team==='*';
const byTime=(a,b)=>(b.at?b.at.toMillis():9e15)-(a.at?a.at.toMillis():9e15);

async function enter(u){
 const mail=(u.email||'').toLowerCase(),school=/@ms\.mingdao\.edu\.tw$/.test(mail);say('確認身分中…');
 const U=db.collection('typtusers'),ask=p=>late(p,20000).then(x=>x,e=>{if(denied(e))return null;throw e});
 const [own,all]=await Promise.all([ask(U.doc(mail).get()),ask(U.limit(1).get())]),master=!!all;
 if(!own&&!master){await auth.signOut();throw Error('這個網頁還沒有開放，請等老師完成設定。')}
 if(!master&&(!own.exists||!school)){await auth.signOut();throw Error(school?`「${mail}」不在隊員名單裡，請老師把這個帳號加進來。`:`「${mail}」不是明道的學校帳號，請換一個帳號。`)}
 const c=await ask(db.collection('typtcfg').doc('main').get());if(c&&c.exists)names={...names,...c.data()};
 me={mail,uid:u.uid,master,...(master?{team:'*',nick:'老師'}:own.data())};team=coach()?'A':me.team;
 $('#nav').hidden=false;addEventListener('hashchange',route);listen();route();
}
function listen(){
 offs.forEach(f=>f());offs=[];posts=[];const er=e=>{if(auth.currentUser)oops(e)},get=s=>s.docs.map(d=>({id:d.id,...d.data()})).sort(byTime);
 offs.push(db.collection('typtposts').where('team','==',team).onSnapshot(s=>{posts=get(s);paint('posts')},er));
 offs.push(db.collection('typtdata').onSnapshot(s=>{data=get(s);paint('data')},er));
}
const loc=()=>{const m=location.hash.match(/^#q(\d+)(?:\/(\w+))?/);if(m&&Q.includes(+m[1]))return{q:+m[1],t:['talk','data','sim'].includes(m[2])?m[2]:'talk'};return{p:location.hash==='#mock'?'mock':location.hash==='#people'&&me.master?'people':'home'}};
function paint(k){const l=loc();if(l.p==='home')drawHome();else if((l.t==='talk'||l.p==='mock')&&k==='posts')drawPosts(l);else if(l.t==='data'&&k==='data')drawData(l)}
function route(){
 frame=null;const l=loc();
 $('#nav').innerHTML=[['#home','題目',l.p==='home'||l.q],['#mock','模擬賽',l.p==='mock'],...(me.master?[['#people','名單',l.p==='people']]:[])].map(x=>`<a href="${x[0]}" ${x[2]?'aria-current="page"':''}>${x[1]}</a>`).join('')+'<button class="lk" id="bye">登出</button>';
 $('#bye').onclick=async()=>{offs.forEach(f=>f());await auth.signOut();location.hash='';location.reload()};
 const sw=coach()?`<label class="row">看哪一隊<select id="tm"><option value="A">${esc(names.A)}</option><option value="B">${esc(names.B)}</option></select></label>`:`<p class="mut">${esc(names[team])}，${esc(me.nick)}</p>`,m=$('#m');scrollTo(0,0);
 if(l.q){m.innerHTML=`<div class="stack"><div class="qh"><h1>第 ${l.q} 題</h1><a href="${URL_Q}" target="_blank" rel="noopener noreferrer">看官方題目</a><a href="#home">回題目列表</a></div>${sw}<div class="tb">${[['talk','討論'],['data','數據'],['sim','模擬與文獻']].map(t=>`<button data-t="${t[0]}" aria-pressed="${l.t===t[0]}">${t[1]}</button>`).join('')}</div></div><div id="v"></div>`;m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>location.hash=`q${l.q}/${b.dataset.t}`)}
 else m.innerHTML=(l.p==='people'?'<h1>名單</h1>':`<div class="stack"><h1>${l.p==='mock'?'模擬賽紀錄':'今年的題目'}</h1>${sw}</div>`)+'<div id="v"></div>';
 const s=$('#tm');if(s){s.value=team;s.onchange=()=>{team=s.value;listen();route()}}
 if(l.p==='home')drawHome();else if(l.p==='people')people();else if(l.t==='data')dataView(l);else if(l.t==='sim')simView(l);else talkView(l);
}
function drawHome(){$('#v').innerHTML=`<ul class="qs">${Q.map(q=>{const p=posts.filter(x=>x.q===q&&x.kind!=='mock'),o=p.filter(x=>(x.kind==='todo'||x.kind==='ask')&&!x.done).length,d=data.filter(x=>x.q===q).length;return`<li><a href="#q${q}"><i>${q}</i><b>${p.length?`${p.length} 則討論`:'還沒有討論'}</b><span>${d} 筆數據${o?`，${o} 件未完成`:''}</span></a></li>`}).join('')}</ul>`}

// 討論與模擬賽紀錄
function talkView(l){
 const mock=l.p==='mock';
 $('#v').innerHTML=`<div class="two"><div id="ls"></div><form id="f">${mock?`<label>哪一題<select id="fq">${Q.map(q=>`<option value="${q}">第 ${q} 題</option>`).join('')}</select></label>`:`<label>類型<select id="fk"><option value="talk">討論</option><option value="ask">問題</option><option value="todo">待辦</option><option value="model">理論想法</option></select></label>`}<label>${mock?'對手、角色、分數、被問倒的問題、下次要改的事':'內容'}<textarea id="ft" maxlength="4000" required></textarea></label><p class="mut">只有${esc(names[team])}和帶隊老師看得到。推導和論證要自己寫，兩隊的簡報不能雷同。</p><button>送出</button></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();const b=$('#f button'),t=$('#ft').value.trim();if(!t)return;b.disabled=true;const box=$('#ft');box.value='';try{await late(db.collection('typtposts').add({team,q:mock?+$('#fq').value:l.q,kind:mock?'mock':$('#fk').value,text:t,nick:me.nick,uid:me.uid,at:now(),done:false}),15000);toast('已送出')}catch(x){box.value=t+(box.value?'\n'+box.value:'');oops(x)}b.disabled=false};
 drawPosts(l);
}
function drawPosts(l){
 const el=$('#ls');if(!el)return;const mock=l.p==='mock',p=posts.filter(x=>mock?x.kind==='mock':x.q===l.q&&x.kind!=='mock');
 el.innerHTML=p.length?p.map(x=>`<article class="post ${x.done?'done':''}"><div class="by"><b>${KIND[x.kind]||''}${mock?`　第 ${+x.q} 題`:''}</b><span>${esc(x.nick)}</span><span>${when(x.at)}</span></div><p>${esc(x.text)}</p><div class="by">${x.kind==='todo'||x.kind==='ask'?`<button data-d="${x.id}">${x.done?'改回未完成':x.kind==='ask'?'問題解決了':'做完了'}</button>`:''}${me.master||x.uid===me.uid?`<button data-x="${x.id}">刪除</button>`:''}</div></article>`).join(''):`<p class="mut">${mock?'還沒有模擬賽紀錄。':'還沒有人寫。可以先寫下你們看到的現象，或想先量什麼。'}</p>`;
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.dataset.d){const x=posts.find(y=>y.id===b.dataset.d);await db.collection('typtposts').doc(x.id).update({done:!x.done})}else if(b.dataset.x){if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='再按一次就刪除';return}await db.collection('typtposts').doc(b.dataset.x).delete();toast('已刪除')}}catch(x){oops(x)}};
}

// 數據
const parse=t=>{const r=t.replace(/\r/g,'').split('\n').filter(x=>x.trim()).map(x=>(x.includes('\t')?x.split('\t'):x.split(/[,，;]/)).map(y=>y.trim()));if(!r.length)return{h:[],r:[]};const hd=!r[0].some(y=>y!==''&&isFinite(+y)),n=Math.max(...r.map(x=>x.length));return{h:Array.from({length:n},(_,i)=>hd&&r[0][i]||`第 ${i+1} 欄`),r:(hd?r.slice(1):r).map(x=>Array.from({length:n},(_,i)=>x[i]===undefined||x[i]===''?NaN:+x[i]))}};
const fit=p=>{const n=p.length;if(n<3)return null;const m=i=>p.reduce((a,q)=>a+q[i],0)/n,sx=m(0),sy=m(1);let xx=0,xy=0,yy=0;p.forEach(q=>{xx+=(q[0]-sx)**2;xy+=(q[0]-sx)*(q[1]-sy);yy+=(q[1]-sy)**2});if(!xx)return null;const b=xy/xx,rs=Math.max(0,yy-b*xy);return{a:sy-b*sx,b,sb:Math.sqrt(rs/(n-2)/xx),r2:yy?1-rs/yy:1}};
const sg=(x,n=3)=>{if(!isFinite(x))return'—';const a=Math.abs(x);if(a&&(a>=1e5||a<1e-3)){const[m,e]=x.toExponential(n-1).split('e');return+m+'×10'+String(+e).replace(/./g,c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}return String(+x.toPrecision(n))};
function ticks(a,b,log){const r=[];if(log){for(let e=Math.floor(Math.log10(a));e<=Math.ceil(Math.log10(b));e++)for(const m of b/a>60?[1]:[1,2,5]){const v=m*10**e;if(v>=a*.999&&v<=b*1.001)r.push(v)}return r}const s=(b-a)/5,p=10**Math.floor(Math.log10(s)),q=s/p,t=(q<1.5?1:q<3.5?2:q<7.5?5:10)*p;for(let v=Math.ceil(a/t-1e-9)*t;v<=b+t*1e-6;v+=t)r.push(Math.abs(v)<t*1e-9?0:v);return r}
function chart(T,o){
 const p=T.r.map(r=>[r[o.x],r[o.y],o.e>=0&&isFinite(r[o.e])?Math.abs(r[o.e]):0]).filter(q=>isFinite(q[0])&&isFinite(q[1])&&(!o.lx||q[0]>0)&&(!o.ly||q[1]>0));if(!p.length)return'<p class="warn">這兩欄沒有可以畫的數字。</p>';
 const W=Math.max(320,Math.min(640,$('#ch').clientWidth||560)),H=Math.round(W*.66),L=62,B=52,TT=14,R=20,xs=p.map(q=>q[0]),ys=p.flatMap(q=>[q[1]-q[2],q[1]+q[2]]).filter(v=>!o.ly||v>0);
 let a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 if(o.lx){a/=1.15;b*=1.15}else{const m=(b-a)*.06||1;a=a>=0&&a-m<0?0:a-m;b+=m}
 if(o.ly){c/=1.2;d*=1.2}else{const m=(d-c)*.08||1;c=c>=0&&c<.4*d?0:c-m;d+=m}
 const X=x=>L+(W-L-R)*(o.lx?Math.log(x/a)/Math.log(b/a):(x-a)/(b-a)),Y=y=>H-B-(H-B-TT)*(o.ly?Math.log(y/c)/Math.log(d/c):(y-c)/(d-c));
 let s='',txt='';
 ticks(c,d,o.ly).forEach(v=>s+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e2e2e2"/><text x="${L-7}" y="${Y(v)+5}" text-anchor="end">${sg(v)}</text>`);
 ticks(a,b,o.lx).forEach(v=>s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${H-B}" y2="${H-B+5}" stroke="#777"/><text x="${X(v)}" y="${H-B+20}" text-anchor="middle">${sg(v)}</text>`);
 s+=`<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="#777"/><text x="${(L+W-R)/2}" y="${H-6}" text-anchor="middle" font-weight="700">${esc(T.h[o.x])}</text>`;
 if(o.f!=='no'){
  const pw=o.f==='pow',k=fit(pw?p.filter(q=>q[0]>0&&q[1]>0).map(q=>[Math.log(q[0]),Math.log(q[1])]):p);
  if(k){const f=x=>pw?Math.exp(k.a)*x**k.b:k.a+k.b*x;let m='';for(let i=0;i<=80;i++){const u=i/80,x=o.lx?a*(b/a)**u:a+(b-a)*u,y=f(x);if(isFinite(y)&&(!o.ly||y>0))m+=(m?'L':'M')+X(x).toFixed(1)+' '+Math.max(-999,Math.min(1999,Y(y))).toFixed(1)}
   s+=`<clipPath id="kk"><rect x="${L}" y="${TT}" width="${W-L-R}" height="${H-B-TT}"/></clipPath><path clip-path="url(#kk)" d="${m}" fill="none" stroke="#c92c17" stroke-width="2.2"/>`;
   txt=pw?`冪次擬合：y = ${sg(Math.exp(k.a))} · x^(${sg(k.b)} ± ${sg(k.sb,2)})，R² = ${sg(k.r2,4)}`:`直線擬合：y = ${sg(k.b)} x ${k.a<0?'−':'+'} ${sg(Math.abs(k.a))}，斜率 ± ${sg(k.sb,2)}，R² = ${sg(k.r2,4)}`}
  else txt='至少要 3 個點才能擬合。'}
 p.forEach(q=>{if(q[2]){const y1=Y(q[1]+q[2]),y2=o.ly&&q[1]-q[2]<=0?H-B:Y(q[1]-q[2]);s+=`<path d="M${X(q[0])} ${y1}V${y2}M${X(q[0])-5} ${y1}h10M${X(q[0])-5} ${y2}h10" stroke="#1746d1" stroke-width="1.6"/>`}s+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="5" fill="#1746d1" stroke="#fff" stroke-width="2"><title>${esc(T.h[o.x])} ${sg(q[0],4)}，${esc(T.h[o.y])} ${sg(q[1],4)}</title></circle>`});
 return`<p class="mut">縱軸：${esc(T.h[o.y])}</p><svg viewBox="0 0 ${W} ${H}" font-size="14" role="img" aria-label="數據圖">${s}</svg><p class="warn">${txt}</p>`;
}
function dataView(l){
 $('#v').innerHTML=`<div class="two"><div class="stack"><div id="dl"></div><div id="ch"></div></div><form id="f"><p class="warn">這裡兩隊都看得到，只放原始數據。分析和結論請寫在討論裡。</p><label>這筆數據的名稱<input id="dn" maxlength="80" required placeholder="例如 改變轉速，球半徑 3 mm"></label><label>怎麼量的（器材、固定的條件、誤差怎麼估）<textarea id="dh" maxlength="1000"></textarea></label><label>數據表（從 Excel 直接貼上，第一列放欄名和單位）<textarea id="dt" class="mono" maxlength="200000"></textarea></label><label>影片或檔案的學校雲端連結（沒有就留空）<input id="du" type="url" maxlength="500" placeholder="https://"></label><button>存起來</button></form></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();const b=$('#f button'),t=$('#dt').value.trim(),u=$('#du').value.trim(),n=$('#dn').value.trim();if(!n)return;if(!t&&!u)return toast('請貼數據表，或放一個連結。');if(u&&!/^https:\/\//.test(u))return toast('連結要用 https:// 開頭。');b.disabled=true;try{await late(db.collection('typtdata').add({team,q:l.q,title:n,how:$('#dh').value.trim(),table:t,link:u,nick:me.nick,uid:me.uid,at:now()}),15000);$('#f').reset();toast('已存起來')}catch(x){oops(x)}b.disabled=false};
 drawData(l);
}
function drawData(l){
 const el=$('#dl');if(!el)return;const d=data.filter(x=>x.q===l.q);
 el.innerHTML=d.length?d.map(x=>`<article class="post"><div class="by"><b>${esc(x.title)}</b><span>${esc(names[x.team]||'')} ${esc(x.nick)}</span><span>${when(x.at)}</span></div>${x.how?`<p>${esc(x.how)}</p>`:''}<div class="by">${x.table?`<button data-p="${x.id}">作圖</button><button data-c="${x.id}">複製數據</button><button data-s="${x.id}">帶到模擬比較</button>`:''}${/^https:\/\//.test(x.link||'')?`<a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">開啟檔案</a>`:''}${me.master||x.uid===me.uid?`<button data-x="${x.id}">刪除</button>`:''}</div></article>`).join(''):'<p class="mut">這一題還沒有數據。</p>';
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset,x=data.find(y=>y.id===(k.p||k.c||k.s||k.x));if(!x)return;if(k.p)plotUI(x);else if(k.c){try{await navigator.clipboard.writeText(x.table);toast('已複製')}catch{toast('這個瀏覽器不能複製')}}else if(k.s){pending=x;location.hash=`q${l.q}/sim`}else{if(k.z!=='1'){b.dataset.z='1';b.textContent='再按一次就刪除';return}try{await db.collection('typtdata').doc(x.id).delete();$('#ch').innerHTML='';toast('已刪除')}catch(z){oops(z)}}};
}
function plotUI(x){
 const T=parse(x.table);if(T.h.length<2||!T.r.length)return toast('數據表至少要兩欄。');
 const o={x:0,y:1,e:-1,lx:false,ly:false,f:'lin'},op=(v,n)=>(n?'<option value="-1">沒有</option>':'')+T.h.map((h,i)=>`<option value="${i}" ${i===v?'selected':''}>${esc(h)}</option>`).join(''),el=$('#ch');
 el.innerHTML=`<div class="stack"><h2>${esc(x.title)}</h2><div class="row"><label>橫軸 <select data-o="x">${op(0)}</select></label><label>縱軸 <select data-o="y">${op(1)}</select></label><label>誤差 <select data-o="e">${op(-1,1)}</select></label><label>擬合 <select data-o="f"><option value="lin">直線</option><option value="pow">冪次</option><option value="no">不擬合</option></select></label><label><input type="checkbox" data-o="lx" style="min-height:0"> 橫軸對數</label><label><input type="checkbox" data-o="ly" style="min-height:0"> 縱軸對數</label></div><div id="cc"></div><details><summary>看數據表</summary><div class="scroll"><table><tr>${T.h.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${T.r.slice(0,300).map(r=>`<tr>${r.map(v=>`<td>${isFinite(v)?sg(v,6):'—'}</td>`).join('')}</tr>`).join('')}</table></div></details></div>`;
 const go=()=>$('#cc').innerHTML=chart(T,o);el.onchange=e=>{const k=e.target.dataset.o;if(!k)return;o[k]=e.target.type==='checkbox'?e.target.checked:k==='f'?e.target.value:+e.target.value;go()};go();el.scrollIntoView({behavior:'smooth',block:'start'});
}

// 模擬：放在隔離的框裡，碰不到登入資料
async function simView(l){
 const v=$('#v');v.innerHTML='<p role="status">讀取中…</p>';let h=simCache[l.q];
 if(!h)try{const d=await late(db.collection('typtsims').doc(String(l.q)).get(),20000);h=d.exists&&d.data().html;if(h)simCache[l.q]=h}catch(e){const c=loc();if(c.q===l.q&&c.t==='sim')$('#v').innerHTML='<p class="warn">讀不到模擬，請重新整理。</p>';return}
 const c=loc();if(c.q!==l.q||c.t!=='sim')return;if(!h){$('#v').innerHTML='<p>這一題的模擬還沒有放進來。</p>';return}
 const f=document.createElement('iframe');f.title=`第 ${l.q} 題模擬`;f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');f.srcdoc=h;
 f.onload=()=>{if(pending&&pending.q===l.q){f.contentWindow.postMessage({typtData:parse(pending.table).r.map(r=>r.slice(0,2).join('\t')).join('\n')},'*');toast('數據帶進去了，選好圖再按「疊上去」')}pending=null};
 $('#v').innerHTML='';$('#v').append(f);frame=f;
}
addEventListener('message',e=>{if(!frame||e.source!==frame.contentWindow||!e.data)return;if(typeof e.data.typtH==='number')frame.style.height=Math.min(9000,Math.max(300,e.data.typtH+4))+'px';if(typeof e.data.typtY==='number')scrollTo({top:frame.getBoundingClientRect().top+scrollY+e.data.typtY-12,behavior:'smooth'})});

// 名單（只有老師）
async function people(){
 const v=$('#v');v.innerHTML='<p role="status">讀取中…</p>';let L;try{L=(await db.collection('typtusers').get()).docs.map(d=>({mail:d.id,...d.data()}))}catch(e){v.innerHTML='<p class="warn">讀不到名單。</p>';return}
 if(loc().p!=='people')return;const tn=t=>t==='*'?'帶隊老師（兩隊都看）':names[t];
 v.innerHTML=`<div class="two"><div class="scroll">${L.length?`<table><tr><th>暱稱</th><th>帳號</th><th>隊伍</th><th></th></tr>${L.sort((a,b)=>a.team<b.team?-1:1).map(x=>`<tr><td>${esc(x.nick)}</td><td>${esc(x.mail)}</td><td>${esc(tn(x.team))}</td><td><button class="lk" data-x="${esc(x.mail)}">移出名單</button></td></tr>`).join('')}</table>`:'<p class="mut">名單還是空的。</p>'}</div><div class="stack"><form id="f"><h2>加人</h2><label>學校帳號，一行一位，後面空一格寫暱稱<textarea id="pm" class="mono" required></textarea></label><label>隊伍<select id="pt"><option value="A">${esc(names.A)}</option><option value="B">${esc(names.B)}</option><option value="*">帶隊老師（兩隊都看）</option></select></label><button>加進名單</button></form><form id="g"><h2>隊名</h2><label>第一隊<input id="na" maxlength="20" required value="${esc(names.A)}"></label><label>第二隊<input id="nb" maxlength="20" required value="${esc(names.B)}"></label><button>存隊名</button></form><form id="h"><h2>模擬與文獻</h2><label>選 typt-sims.json，12 題會一次更新<input type="file" id="sf" accept=".json,application/json"></label></form></div></div>`;
 v.onclick=async e=>{const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='再按一次就移出';return}try{await db.collection('typtusers').doc(b.dataset.x).delete();people()}catch(x){oops(x)}};
 $('#f').onsubmit=async e=>{e.preventDefault();const t=$('#pt').value,rows=$('#pm').value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const[a,...n]=x.split(/[\s,，]+/);return{m:a.toLowerCase(),n:(n.join(' ')||a.split('@')[0]).slice(0,20)}}),bad=rows.find(r=>!/^[^@\s/]+@ms\.mingdao\.edu\.tw$/.test(r.m));if(bad)return toast(`不是學校帳號：${bad.m}`);try{const b=db.batch();rows.forEach(r=>b.set(db.collection('typtusers').doc(r.m),{team:t,nick:r.n}));await late(b.commit(),15000);toast(`加了 ${rows.length} 位`);people()}catch(x){oops(x)}};
 $('#g').onsubmit=async e=>{e.preventDefault();const n={A:$('#na').value.trim(),B:$('#nb').value.trim()};if(!n.A||!n.B)return;try{await late(db.collection('typtcfg').doc('main').set(n),15000);names=n;toast('隊名已存');people()}catch(x){oops(x)}};
 $('#sf').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.typtsims)||!j.typtsims.every(s=>Q.includes(s.q)&&typeof s.html==='string'))throw 0;const b=db.batch();j.typtsims.forEach(s=>b.set(db.collection('typtsims').doc(String(s.q)),{html:s.html,name:s.name,ver:j.ver||''}));await late(b.commit(),60000);simCache={};toast(`放進 ${j.typtsims.length} 題`)}catch(x){x&&(x.code||x.message)&&!(x instanceof SyntaxError)?oops(x):toast('這個檔案不對，請選 typt-sims.json。')}e.target.value=''};
}

const UA=navigator.userAgent,APP=['Line/','FBAN','FBAV','FB_IAB','Instagram','MicroMessenger','; wv)'].some(k=>UA.includes(k)),fail=e=>say(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request'?'':e.message);
const ready=(async()=>{await js(FB+'app-compat.js');await Promise.all([js(FB+'auth-compat.js'),js(FB+'firestore-compat.js')]);firebase.initializeApp(CFG);auth=firebase.auth();db=firebase.firestore();return new Promise(ok=>{let off;off=auth.onAuthStateChanged(x=>{if(off)off();ok(x)})})})();
const B=$('#in');late(ready,20000).then(u=>{B.disabled=false;say('');if(u)return enter(u)}).catch(e=>{B.disabled=false;fail(e)});
B.onclick=async()=>{
 if(UA.includes('Line/')&&!location.search.includes('openExternalBrowser=1'))return location.replace(location.pathname+'?openExternalBrowser=1');
 if(APP)return say('Google 不允許在這個 App 裡登入。請點右上角選單，選「用瀏覽器開啟」，再按一次登入。');if(!auth)return say('還沒連上登入服務，請重新整理。');
 const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account',hd:'ms.mingdao.edu.tw'});say('請在跳出的視窗選擇學校帳號…');
 try{const r=await auth.signInWithPopup(p);await enter(r.user)}catch(e){if(e.code==='auth/popup-blocked')return say('登入視窗被瀏覽器擋住了，請允許彈出視窗後再按一次。');fail(e)}};
})();
