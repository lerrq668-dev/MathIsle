import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=['bank','app'].map(f=>readFileSync(new URL('./dist/'+f+'.js',import.meta.url),'utf8')).join('\n');
let saved;
function load(){
 const stub={setAttribute(){},focus(){},showModal(){},close(){},getBoundingClientRect(){return {bottom:0}},querySelector(){return stub}};
 const env=vm.createContext({
  document:{querySelector(){return stub},documentElement:{classList:{toggle(){}}},addEventListener(){}},
  localStorage:{getItem(){return saved},setItem(k,v){saved=v}},
  window:{scrollTo(){}},innerHeight:800,setInterval(){}
 });
 vm.runInContext(code,env);
 return src=>vm.runInContext(src,env);
}
let run=load();
assert.equal(run('bank.length'),72);
assert.equal(run('chapters.flatMap(c=>c[3]).length'),24);
assert.ok(run('bank.every((q,i)=>q.id===i && q.options.length===4 && new Set(q.options).size===4 && q.steps.length>=2 && q.options.every(Boolean))'));
assert.ok(run("bank.every(q=>![q.expr,...q.options].some(t=>/mat\\{|frac\\{|lim_|∫_/.test(math(t))))"));
run("act('daily')");
assert.equal(run('new Set(data.session.ids).size'),10);
assert.equal(run('data.session.ids.filter(x=>x<36).length'),5);
run("act('choose',2);act('choose',0);act('save',data.session.ids[0]);act('move',1)");
assert.equal(run('data.attempts'),1);
assert.equal(run('count(data.wrong)'),1);
run=load();
assert.equal(run('data.session.index'),1);
assert.equal(run('data.session.answers[0]'),2);
assert.equal(run('data.saved.length'),1);
run("finish();act('errors');act('retry');act('choose',0);act('submit')");
assert.equal(run('count(data.wrong)'),0);
assert.equal(run('data.correct'),1);
run("act('exam');act('amount',2);act('scope',1);act('begin');act('choose',2);act('choose',0)");
assert.equal(run('data.session.ids.length'),30);
assert.ok(run('data.session.ids.every(i=>i>=36)'));
assert.equal(run('data.attempts'),2);
run=load();
run('data.session.deadline=Date.now()-1;tick()');
assert.equal(run('data.history[0].score'),3);
assert.equal(run('count(data.wrong)'),29);
assert.equal(run('page'),'result');
run("act('formulas');act('filter',2);query='斜渐近线'");
assert.ok(run("formulaCards().includes('斜渐近线')"));
run("act('home');for(let c=0;c<12;c++){act('chapter',c);for(let j=0;j<6;j++){act('move',j);act('choose',0)}act('submit')}");
assert.equal(run('count(data.seen)'),72);
assert.equal(run('count(data.wrong)'),0);
assert.equal(run('data.report.score'),100);
console.log('Passed: 72 questions, 24 cards, all chapters, grading, shuffle, resume, error review, bookmarks, search, timed submission.');
