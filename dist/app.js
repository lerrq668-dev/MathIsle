'use strict';
const $ = s => document.querySelector(s);
const paths = {
 home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',
 exam:'M8 5H5v16h14V5h-3M8 3h8v4H8ZM8 12h8M8 16h5',
 errors:'M5 3h14v18H5zM9 3v18M12 9l4 4m0-4-4 4',
 formulas:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 settings:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
 play:'M7 4 20 12 7 20Z', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 layers:'m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 chart:'M4 20v-6h3v6ZM11 20V9h3v11ZM18 20V4h3v16Z',
 done:'m5 12 4 4 10-10', close:'m6 6 12 12M18 6 6 18',
 star:'m12 3 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
 goal:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 8-8M16 3v5h5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 book:'M5 4h14v17l-7-5-7 5Z'
};
function icon(k,n=19,fill=false){
 return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
}
const subjects=['高等数学','线性代数'],pages={home:'复习首页',exam:'模拟测验',errors:'错题本',formulas:'公式手册'};
const bank=chapters.flatMap(([name,,,cards,items],c)=>items.map(([title,expr,options,steps],i)=>({
 id:c*6+i,c,name,title,expr,options:options.split('|'),steps:steps.split('|')
})));
function math(t){
 return t.replace(/mat\{([^}]+)\}/g,(_,m)=>'<span class="matrix">'+m.split(';').map(r=>'<span>'+r.split(',').map(x=>'<i>'+x+'</i>').join('')+'</span>').join('')+'</span>')
 .replace(/frac\{([^}]+)\}\{([^}]+)\}/g,'<span class="frac"><span>$1</span><span>$2</span></span>')
 .replace(/lim_\{([^}]+)\}/g,'<span class="lim">lim<small>$1</small></span>')
 .replace(/∫_\{([^}]+)\}\^\{([^}]+)\}/g,'<span class="integral">∫<span><small>$2</small><small>$1</small></span></span>')
 .replaceAll('\n','<br>');
}
const key='math-isle-v1';
const defaults=()=>({subject:0,night:false,attempts:0,correct:0,seen:{},wrong:{},saved:[],days:{},history:[],session:null,report:null});
let data=defaults(),persistent=true;
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{persistent=false}
const day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
const count=o=>Object.keys(o).length;
const rate=(a,b)=>b?Math.round(a/b*100)+'%':'—';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const btn=(a,t,c='')=>'<button class="'+c+'" data-act="'+a+'">'+t+'</button>';
const play=icon('play',16,true);
const main=$('main'),dialog=$('dialog');
let page=data.session?'quiz':'home',filter=0,query='',review=0,scope='2',minutes=20,amount=10,notice;
function toast(t){$('#toast').textContent=t;clearTimeout(notice);notice=setTimeout(()=>$('#toast').textContent='',3500)}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{persistent=false}}
function tabs(labels,active,act){return '<div class="tabs">'+labels.map((l,i)=>btn(act+':'+i,l,active===i?'active':'')).join('')+'</div>'}
function title(t,sub=''){return '<div class="heading"><h1>'+t+'</h1><p>'+sub+'</p></div>'}
function box(t,inside){return '<section class="box"><h2>'+t+'</h2>'+inside+'</section>'}
function modal(t,body){dialog.innerHTML='<div class="row"><h2>'+t+'</h2>'+btn('close',icon('close'),'iconbtn')+'</div>'+body;dialog.querySelector('button').setAttribute('aria-label','关闭');if(!dialog.open)dialog.showModal()}
function paint(scroll=true){
 document.documentElement.classList.toggle('dark',data.night);
 $('#theme').innerHTML=icon(data.night?'sun':'moon',21);
 $('#theme').setAttribute('aria-label',data.night?'切换日间模式':'切换夜间模式');
 $('#settings').innerHTML=icon('settings',21);
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>btn(k,icon(k)+v,k===page?'active':'')).join('');
 main.innerHTML=(persistent?'':'<p class="alert">浏览器存储不可用，本次进度只能保留到关闭页面。</p>')+({home,exam,errors,formulas,quiz,result}[page])();
 if(page==='formulas')$('#query').value=query;
 if(scroll){window.scrollTo(0,0);main.focus({preventScroll:true})}
 tick();
}
function home(){
 const d=new Date(),s=data.session,i=data.subject,week='日一二三四五六',today=data.days[day()]||0;
 const chaptersUI=chapters.map(([name,info,symbol,,qs],c)=>{
  if(Math.floor(c/6)!==i)return '';
  const done=qs.filter((_,j)=>data.seen[c*6+j]).length;
  return '<button class="chapter" data-act="chapter:'+c+'"><span class="badge b'+c%6+'">'+symbol+'</span><span class="details"><strong>'+name+'</strong><small>'+info+'</small></span><span class="meter"><small>'+done+' / '+qs.length+' 题</small><span><i style="width:'+done/qs.length*100+'%"></i></span></span><span class="go">'+(done===qs.length?icon('done'):play)+'</span></button>'
 }).join('');
 const calendar=Array.from({length:7},(_,j)=>{
  const dt=new Date(d);dt.setDate(d.getDate()-(d.getDay()+6)%7+j);
  const n=data.days[day(dt)]||0;
  return '<div title="'+(dt.getMonth()+1)+'月'+dt.getDate()+'日 · '+n+' 题" class="'+(n?'studied ':'')+(day(dt)===day()?'today':'')+'">'+week[dt.getDay()]+'<span>'+(n?icon('done',16):dt.getDate())+'</span></div>'
 }).join('');
 return '<section class="hero"><div class="copy"><div class="date">'+icon('calendar',17)+(d.getMonth()+1)+'月'+d.getDate()+'日　星期'+week[d.getDay()]+'</div><h1>'+(s?'继续'+(s.timed?'模拟测验':'上次练习'):'每日混合练习')+'</h1><p>'+(s?s.label+' · 已答 '+s.answers.filter(x=>x!==null).length+' / '+s.ids.length+' 题':'高等数学与线性代数 · 10 道精选题 · 约 15 分钟')+'</p>'+btn(s?'resume':'daily',play+(s?'继续作答':'开始练习'),'primary')+'</div><img alt="" src="books.svg"></section>'+
 '<div class="layout"><div><div class="row sectiontitle"><h2>'+icon('layers',23)+'章节练习</h2>'+tabs(subjects,i,'subject')+'</div><div class="list">'+chaptersUI+'</div></div><aside>'+
 box(icon('chart',21)+'学习概览','<div class="stats"><div class="ring" style="--pct:'+Math.min(today*10,100)+'%"><div><strong>'+today+'<small> / 10</small></strong><small>今日做题</small></div></div><div class="metrics"><div>累计答题<b>'+data.attempts+' 题</b></div><div>正确率<b>'+rate(data.correct,data.attempts)+'</b></div><button data-act="errors">待复习错题<b>'+count(data.wrong)+' 题</b></button></div></div><div class="weektitle">本周学习记录</div><div class="week">'+calendar+'</div>')+
 box(icon('book',20)+'今日公式',todayCard(d))+'</aside></div>';
}
function todayCard(d){
 const c=(d.getDate()+d.getMonth())%chapters.length,card=chapters[c][3][d.getDate()%2];
 return '<p>'+card[0]+'</p><div class="formula">'+math(card[1])+'</div>'+btn('card:'+c,'查看公式详解','text')
}
function formulaCards(){
 return chapters.map(([name,,,cards],c)=>{
  if(filter!==2&&Math.floor(c/6)!==filter)return '';
  return cards.map(([t,f,n])=>[t,f,n,name].join('').toLowerCase().includes(query.toLowerCase())?'<article class="box"><small>'+name+'</small><h3>'+t+'</h3><div class="formula">'+math(f)+'</div><p>'+n+'</p>'+btn('chapter:'+c,'练习本章','text')+'</article>':'').join('')
 }).join('')||'<p>未找到匹配的公式，试试其他关键词。</p>';
}
function formulas(){
 return title('公式手册','按章节查找常用公式，复习适用条件。')+'<div class="bar">'+tabs([...subjects,'全部'],filter,'filter')+'<label class="search">'+icon('search')+'<input aria-label="搜索公式" placeholder="搜索公式或考点" id="query"></label></div><div class="grid" id="cards">'+formulaCards()+'</div>'
}
function exam(){
 return title('模拟测验','限时作答，交卷后查看分数和逐题解析。')+'<div class="layout"><section class="box setup"><h2>组卷设置</h2><h3>考试科目</h3>'+tabs([...subjects,'两科混合'],+scope,'scope')+'<h3>题目数量</h3>'+tabs(['10 题','20 题','30 题'],amount/10-1,'amount')+'<h3>考试时长</h3>'+tabs(['20 分钟','40 分钟','60 分钟'],minutes/20-1,'minutes')+'<p>每题分值相同，未答题按 0 分计。计时开始后离开页面也会继续。</p>'+btn('begin',play+'开始测验','primary')+'</section><aside>'+box(icon('clock')+'最近测验',data.history.map(h=>'<p class="row">'+h.date+' · '+h.n+' 题<b>'+h.score+' 分</b></p>').join('')||'<p>完成第一次测验后，这里会显示你的成绩。</p>')+'</aside></div>'
}
function errors(){
 const ids=errorIds();
 return title('错题本','答错的题会自动收录，重做答对后移出错题本。')+'<div class="bar">'+tabs(['待复习 '+count(data.wrong),'我的收藏 '+data.saved.length],filter,'filter')+(ids.length?btn('retry',play+'全部练习','primary'):'')+'</div>'+
 (ids.length?'<div class="list">'+ids.map(id=>{const q=bank[id];return '<button class="chapter" data-act="single:'+id+'"><span class="badge b'+q.c%6+'">'+chapters[q.c][2]+'</span><span class="details"><small>'+q.name+'</small><strong>'+q.title+'</strong><span class="expr">'+math(q.expr)+'</span></span><span class="go">'+play+'</span></button>'}).join('')+'</div>':'<div class="box empty">'+icon(filter?'book':'done',40)+'<h2>'+(filter?'还没有收藏的题目':'目前没有待复习的错题')+'</h2>'+btn('home','去做练习','primary')+'</div>')
}
function errorIds(){return filter?data.saved:Object.keys(data.wrong).map(Number)}
function pick(sub,n,prefer=false){
 const pool=shuffle(bank.filter(q=>Math.floor(q.c/6)===sub));
 if(prefer)pool.sort((a,b)=>(data.seen[a.id]||0)-(data.seen[b.id]||0));
 return pool.slice(0,n).map(q=>q.id)
}
function start(ids,label,timed=false,force=false){
 if(data.session&&!force){
  pending=()=>start(ids,label,timed,true);
  return modal('还有未完成的任务','<p>新开练习会结束「'+data.session.label+'」。已判分的练习记录会保留，未交卷的测验将作废。</p><div class="actions">'+btn('replace','结束并新开','secondary')+btn('resume','继续上次','primary')+'</div>')
 }
 data.session={label,ids,timed,deadline:timed?Date.now()+minutes*60000:null,index:0,answers:ids.map(()=>null),orders:ids.map(()=>shuffle([0,1,2,3]))};
 save();page='quiz';paint();
}
let pending;
function record(id,a){
 data.attempts++;data.seen[id]=(data.seen[id]||0)+1;
 data.days[day()]=(data.days[day()]||0)+1;
 if(a===0){data.correct++;delete data.wrong[id]}else data.wrong[id]=true;
}
function mark(s,i){return s.answers[i]===null?'':s.timed?'answered':s.answers[i]===0?'ok':'bad'}
function strip(s,index,act){
 return '<div class="strip">'+s.ids.map((_,i)=>btn(act+':'+i,i+1,mark(s,i)+(i===index?' current':''))).join('')+'</div>'
}
function question(s,i,checking){
 const id=s.ids[i],q=bank[id],a=s.answers[i],order=s.orders[i],saved=data.saved.includes(id);
 const letter=x=>'ABCD'[order.indexOf(x)];
 return '<section class="box problem"><div class="row"><small>'+subjects[Math.floor(q.c/6)]+' · '+q.name+'</small>'+btn('save:'+id,icon('star',18,saved)+(saved?'已收藏':'收藏'),'text')+'</div><h2>'+q.title+'</h2>'+(q.expr?'<div class="expr">'+math(q.expr)+'</div>':'')+
 '<div class="choices">'+order.map((x,j)=>'<button data-act="choose:'+x+'" '+(checking?'disabled':'')+' class="choice '+(checking?(x===0?'ok':x===a?'bad':''):a===x?'selected':'')+'"><b>'+letter(x)+'</b><span>'+math(q.options[x])+'</span>'+(checking&&x===0?icon('done'):'')+'</button>').join('')+'</div>'+
 (checking?'<section class="explain"><h3>'+(a===0?'回答正确':a===null?'本题未答':'回答错误，你选了 '+letter(a))+' · 正确答案 '+letter(0)+'</h3><ol>'+q.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol></section>':'')+'</section>'
}
function quiz(){
 const s=data.session,i=s.index,n=s.ids.length,checked=!s.timed&&s.answers[i]!==null;
 return '<div class="row heading"><h2>'+s.label+'</h2>'+(s.timed?'<b class="timer">'+icon('clock')+'<span id="time"></span></b>':btn('home','保存并退出','text'))+'</div><div class="layout"><div>'+question(s,i,checked)+'<div class="actions">'+(i?btn('move:'+(i-1),'上一题','secondary'):'')+
 (i<n-1?btn('move:'+(i+1),'下一题','primary'):btn('submit',s.timed?'交卷':'结束练习','primary'))+'</div></div><aside>'+box('答题卡 · '+(i+1)+' / '+n,strip(s,i,'move')+'<p>已答 '+s.answers.filter(x=>x!==null).length+' 题</p>'+btn('submit',s.timed?'提前交卷':'结束练习','secondary'))+'</aside></div>';
}
function finish(auto=false){
 dialog.close();
 const s=data.session;if(!s)return;
 const n=s.ids.length,score=Math.round(100*s.answers.filter(x=>x===0).length/n);
 if(s.timed){
  s.ids.forEach((id,i)=>{if(s.answers[i]!==null)record(id,s.answers[i]);else data.wrong[id]=true});
  data.history.unshift({date:day(),n,score});data.history=data.history.slice(0,8)
 }
 data.report={...s,exam:s.timed,timed:false,score,auto};data.session=null;
 save();review=0;page='result';paint()
}
function result(){
 const r=data.report,n=r.ids.length,right=r.answers.filter(x=>x===0).length,skip=r.answers.filter(x=>x===null).length;
 return title((r.auto?'时间到，已交卷 · ':'')+(r.exam?r.score+' 分':'练习结束'),'答对 '+right+' 题 · 答错 '+(n-right-skip)+' 题 · 未答 '+skip+' 题')+
 '<div class="layout"><div>'+question(r,review,true)+'<div class="actions">'+btn('home','返回首页','secondary')+(review<n-1?btn('review:'+(review+1),'下一题解析','primary'):'')+'</div></div><aside>'+box('逐题回顾',strip(r,review,'review')+(right<n?btn('again','重练错题和未答题','primary'):'')+btn('home','完成复习','text'))+'</aside></div>'
}
function tick(){
 const s=data.session;if(!s?.timed)return;
 const t=Math.ceil((s.deadline-Date.now())/1000);
 if(t<=0){finish(true);return}
 if($('#time'))$('#time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
function act(a,x){
 const s=data.session;
 if(s?.timed&&s.deadline<=Date.now())return finish(true);
 if(a in pages){page=a;filter=page==='formulas'?data.subject:0;query='';return paint()}
 switch(a){
 case 'theme':data.night=!data.night;save();paint(false);break;
 case 'settings':modal('学习设置','<p>学习记录保存在当前设备的浏览器中。每日目标为 10 题，重复练习也会计入。</p>'+btn('last','最近一次答题解析','secondary')+btn('reset','清空学习记录','text'));break;
 case 'last':if(!data.report)return modal('最近一次答题解析','<p>完成一组练习或测验后，即可在这里回顾解析。</p>');dialog.close();review=0;page='result';paint();break;
 case 'reset':modal('确定清空所有记录？','<p>练习进度、错题、收藏和测验成绩都将被清除，操作无法撤销。</p>'+btn('close','取消','secondary')+btn('confirmreset','确认清空','text'));break;
 case 'confirmreset':data=defaults();dialog.close();save();page='home';paint();break;
 case 'close':dialog.close();break;
 case 'subject':data.subject=x;save();paint(false);break;
 case 'daily':start(shuffle([...pick(0,5,true),...pick(1,5,true)]),'每日混合练习');break;
 case 'begin':start(+scope===2?shuffle([...pick(0,amount/2),...pick(1,amount/2)]):pick(+scope,amount),'模拟测验 · '+(subjects[+scope]||'两科混合'),true);break;
 case 'chapter':dialog.close();start(bank.filter(q=>q.c===x).map(q=>q.id),chapters[x][0]);break;
 case 'card':modal(chapters[x][0],chapters[x][3].map(([t,f,n])=>'<h3>'+t+'</h3><div class="formula">'+math(f)+'</div><p>'+n+'</p>').join('')+btn('chapter:'+x,'练习本章','primary'));break;
 case 'resume':dialog.close();page='quiz';paint();break;
 case 'replace':dialog.close();pending();break;
 case 'retry':start([...errorIds()],filter?'收藏练习':'错题重练');break;
 case 'single':start([x],filter?'收藏练习':'错题重练');break;
 case 'again':start(data.report.ids.filter((_,i)=>data.report.answers[i]!==0),'巩固练习');break;
 case 'scope':scope=x;paint(false);break;
 case 'amount':amount=(x+1)*10;paint(false);break;
 case 'minutes':minutes=(x+1)*20;paint(false);break;
 case 'filter':filter=x;paint(false);break;
 case 'move':s.index=x;save();paint();break;
 case 'review':review=x;paint();break;
 case 'save':data.saved=data.saved.includes(x)?data.saved.filter(i=>i!==x):[x,...data.saved];save();paint(false);break;
 case 'choose':
  if(page!=='quiz'||(!s.timed&&s.answers[s.index]!==null))return;
  s.answers[s.index]=x;if(!s.timed)record(s.ids[s.index],x);
  save();paint(false);
  if(!s.timed&&$('.explain').getBoundingClientRect().bottom>innerHeight)$('.explain').scrollIntoView({block:'nearest',behavior:'smooth'});
  break;
 case 'submit':{
  const left=s.answers.filter(x=>x===null).length;
  if(!s.timed&&!left)return finish();
  modal(s.timed?'确认交卷？':'结束这组练习？','<p>'+(left?'还有 '+left+' 道题未作答。':'已完成所有题目。')+(s.timed?'交卷后不能修改，未答题按 0 分计。':'已答题的记录将保留。')+'</p><div class="actions">'+btn('close','继续作答','secondary')+btn('finish','确认提交','primary')+'</div>');break}
 case 'finish':finish();break;
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-act]');if(el){const [a,x]=el.dataset.act.split(':');act(a,+x)}});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value.trim();$('#cards').innerHTML=formulaCards()}});
document.addEventListener('keydown',e=>{
 if(page!=='quiz'||dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 const s=data.session,i=s.index,j='abcd'.indexOf(e.key.toLowerCase());
 if(j>=0)act('choose',s.orders[i][j]);
 if(e.key==='ArrowRight'&&i<s.ids.length-1)act('move',i+1);
 if(e.key==='ArrowLeft'&&i>0)act('move',i-1);
});
paint();setInterval(tick,1000);
