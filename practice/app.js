import {icons} from './icons.js'
import {skills,levels,grades,editions,curriculum,generate,success,mastery,adapt} from './math.js?v=1'
const el=s=>document.querySelector(s),main=el('main'),dlg=el('dialog')
const icon=(name,n=19)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
const act=(id,label,cls='',arg='')=>'<button class="'+cls+'" data-act="'+id+'" data-val="'+arg+'">'+label+'</button>'
const options=(arr,selected)=>arr.map((v,i)=>'<option value="'+i+'" '+(selected===i?'selected':'')+'>'+v+'</option>').join('')
const title=(ico,name)=>'<h2><span class="tile">'+icon(ico,21)+'</span>'+name+'</h2>'
const storageKey='little-fox-practice-v1'
const defaults=(ed=0,grade=1)=>({ed,grade,unit:0,topics:curriculum(ed,grade)[0].topics.slice(0,2),level:0,count:6})
const fresh=()=>({config:defaults(),log:[],active:null,limit:0,hintLimit:2,pin:null,lock:false})
let temporary=false
function load(){
 try{return JSON.parse(localStorage.getItem(storageKey))||fresh()}catch{temporary=true;return fresh()}
}
let data=load(),page='home',unlocked=false,timer
function toast(msg){
 el('#toast').textContent=msg;el('#toast').classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>el('#toast').classList.remove('show'),3000)
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{temporary=true;toast('浏览器无法保存记录，关闭页面后将丢失。')}
}
function date(t=Date.now()){const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('/')}
function stamp(t){return date(t)+' '+new Date(t).toTimeString().slice(0,5)}
const course=c=>curriculum(c.ed,c.grade)[c.unit]
const book=c=>editions[c.ed]+' · '+grades[c.grade]
const label=c=>course(c).name
const history=()=>[...data.log,...(data.active?[data.active]:[])]
const rows=()=>history().flatMap(s=>s.qs.filter(q=>q.status))
const answered=s=>s.qs.filter(q=>q.status)
const totalHints=qs=>qs.reduce((a,q)=>a+q.hints,0)
const summary=qs=>qs.length?'独立答对 '+qs.filter(success).length+' / '+qs.length+' 题 · 提示 '+totalHints(qs)+' 次':'等待作答'
const navs=[['home','pencil-line','今日练习'],['records','chart-column','学习记录'],['parents','users-round','家长中心']]
function render(){
 const c=data.config
 el('header').innerHTML='<div class="wrap headrow">'+act('home','<img src="practice/fox.svg" width="42" height="42" alt="">小狐练习','brand')+
 '<nav>'+navs.map(([key,i,t])=>act(key,icon(i)+t,(page===key||key==='home'&&['quiz','done'].includes(page))?'current':'')).join('')+'</nav>'+
 act('book',icon('book-open',18)+book(c)+icon('chevron-down',16),'book')+'</div>'
 el('footer').innerHTML=act('privacy',icon('shield-check',16)+(temporary?'临时模式，记录无法保存':'练习数据仅保存在本机')+' · 隐私说明')+'<span>·</span><a href="archive.html">旧站资料</a>'
 main.innerHTML=({home,records,parents,quiz,done}[page])()
 if(page==='quiz')el('#answer')?.focus({preventScroll:true})
}
function go(next){
 if(next!=='parents')unlocked=false
 page=next;render();scrollTo(0,0)
}
function modal(heading,content){
 dlg.innerHTML='<div class="between"><h2 id="dlgTitle">'+heading+'</h2><button data-act="close" aria-label="关闭">'+icon('x',23)+'</button></div>'+content
 if(!dlg.open)dlg.showModal()
}
function cancel(){dlg.close()}
function home(){
 const c=data.config, u=course(c)
 const active=data.active
 const heading=u.name.length>6?u.name:u.name+'<span>小挑战</span>'
 return '<section class="hero"><div class="hero-art"></div><div class="hero-copy"><div class="badge">'+icon('sparkles',16)+(c.level?'定制练习':'智能推荐')+'</div>'+
 '<h1 class="'+(u.name.length>6?'long':'')+'">'+heading+'</h1><div class="meta"><span>'+icon('layers')+c.topics.length+' 个知识点</span><i></i><span>'+icon('file-text',18)+c.count+' 道题</span><i></i><span>'+icon('clock-3',18)+'约 '+Math.ceil(c.count*.8)+' 分钟</span></div>'+
 '<div class="ctas">'+act('start','开始练习 '+icon('arrow-right',21),'primary')+act('print',icon('printer',20)+'打印练习纸','white')+'</div></div></section>'+
 (active?'<section class="resume between"><div>上次练到「'+label(active.c)+'」第 '+active.qs.length+' 题</div>'+act('resume','继续练习 '+icon('arrow-right'),'link')+'</section>':'')+
 '<div class="grid"><section class="panel custom"><div class="between">'+title('sliders-horizontal','定制练习')+act('reset',icon('rotate-ccw',15)+'重置','quiet')+'</div>'+
 '<div class="form"><label class="row"><b>练习单元</b><span class="select"><select id="unit">'+options(curriculum(c.ed,c.grade).map(v=>v.name),c.unit)+'</select>'+icon('chevron-down',17)+'</span></label>'+
 '<div class="row topics"><b>知识点</b><div class="chips">'+u.topics.map(t=>'<button data-act="topic" data-val="'+t+'" aria-pressed="'+c.topics.includes(t)+'">'+(c.topics.includes(t)?icon('check',16):icon('plus',16))+skills[t]+'</button>').join('')+'</div></div>'+
 '<div class="row"><b>练习难度</b>'+segments('level',levels,c.level)+'</div>'+
 '<div class="row"><b>每次题量</b>'+segments('count',[4,6,8,10],c.count)+'</div></div></section>'+
 '<div class="sidebar">'+week()+'<section class="tip">'+icon('lightbulb',25)+'<div><h3>陪练小贴士</h3><p>'+advice(c)+'</p></div></section></div></div>'
}
function segments(key,items,current){
 return '<div class="segments">'+items.map((v,i)=>'<button data-act="'+key+'" data-val="'+(key==='level'?i:v)+'" aria-pressed="'+((key==='level'?i:v)===current)+'">'+(key==='level'&&!i?icon('sparkles',16):'')+v+(key==='level'?'':' 题')+'</button>').join('')+'</div>'
}
function week(){
 let now=new Date(),days=[],daysDone=new Set(rows().map(q=>date(q.at)))
 for(let i=0;i<7;i++){
  let dt=new Date(now);dt.setDate(now.getDate()-(now.getDay()+6)%7+i)
  days.push(date(dt))
 }
 const practice=rows().filter(q=>days.includes(date(q.at)))
 return '<section class="panel week"><div class="between">'+title('calendar-days','本周足迹')+act('records','查看记录'+icon('chevron-right',16),'link')+'</div><div class="days">'+days.map((d,i)=>'<div class="'+(d===date()?'today ':'')+(daysDone.has(d)?'filled':'')+'"><span>'+(d===date()?'今天':'一二三四五六日'[i])+'</span><div aria-label="'+(daysDone.has(d)?'已练习':'未练习')+'">'+icon('star',18)+'</div></div>').join('')+'</div><div class="stats">'+[[days.filter(d=>daysDone.has(d)).length,'练习天数'],[practice.length,'完成题目'],[practice.filter(success).length,'独立答对']].map(([n,t])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div></section>'
}
function advice(c){
 const t=c.topics[0]
 if(t.startsWith('times'))return '忘记口诀时，试着用小棒摆出几组，让孩子自己数一数，再说出乘法算式。'
 if(t.startsWith('div'))return '用积木模拟平均分，先问可以分成几组，再一起用乘法验算。'
 if(['area','square','perimeter','cube','volume'].includes(t))return '一起画出图形，标出题目给的长度，让孩子说说应该用什么单位。'
 if(['percent','frac','ratio'].includes(t))return '先画一条线段，标出总量和份数，让孩子说说问题求的是哪一部分。'
 return '给孩子一点独立思考的时间。遇到卡点，可以先问“你打算从哪一步开始？”'
}
function nextQ(s){
 const used=s.qs.map(q=>q.text)
 const id=s.c.topics[s.qs.length%s.c.topics.length]
 const past=rows().filter(q=>q.id===id).slice(-16)
 let lev=s.c.level||adapt(past),q
 for(let i=0;i<120;i++){
  q=generate(id,lev)
  if(!used.includes(q.text))break
 }
 if(used.includes(q.text)){
  for(let i=0;i<500;i++){
   q=generate(id,lev)
   if(!used.includes(q.text))break
  }
 }
 return q
}
function start(){
 const c={...data.config,topics:[...data.config.topics]}
 if(data.limit&&data.log.filter(s=>date(s.end)===date()).length>=data.limit)return toast('今天的练习已完成，休息一下吧！')
 if(data.active)return modal('还有未完成的练习','<p>继续上次练习，或结束它并保存已经作答的题目。</p><div class="actions">'+act('replace','结束并重新开始','white')+act('resume','继续上次练习','primary')+'</div>')
 const s={c,qs:[],start:Date.now()}
 s.qs.push(nextQ(s));data.active=s;save();go('quiz')
}
function finish(){
 const s=data.active;s.end=Date.now()
 if(!s.qs.at(-1).status)s.qs.pop()
 if(s.qs.length)data.log=[...data.log,s].slice(-100)
 data.active=null;save()
}
function quiz(){
 const s=data.active,q=s.qs.at(-1),n=s.qs.length
 return '<div class="narrow"><div class="between sectionbar">'+act('home',icon('arrow-left')+'稍后继续','quiet')+'<b>'+label(s.c)+'</b><span>'+n+' / '+s.c.count+'</span></div>'+
 '<progress max="'+s.c.count+'" value="'+(n-(q.status?0:1))+'"></progress><section class="panel question"><span class="badge">'+skills[q.id]+' · '+levels[q.level]+'</span><h1 class="'+(q.text.length>16?'word':'')+'">'+q.text+'</h1>'+
 (q.status?'<div class="feedback '+q.status+'"><h2>'+(q.status==='ok'?'答对啦！':'一起看看思路')+'</h2><p>'+q.how+'</p></div>'+act('next',(n===s.c.count?'查看练习结果':'下一题')+icon('arrow-right'),'primary'):
 '<form id="solve"><input aria-label="答案" id="answer" type="text" inputmode="decimal" maxlength="10" placeholder="输入答案" autocomplete="off" required><button class="primary">确认答案'+icon('check')+'</button></form>'+
 '<p id="feedback" aria-live="polite">'+(q.wrong?'再试一次，留意一下运算符号。':'')+'</p>'+
 '<div class="tools">'+(data.hintLimit?'<button class="hint" data-act="hint" '+(q.hints>=data.hintLimit?'disabled':'')+'>'+icon('lightbulb')+'提示 '+q.hints+' / '+data.hintLimit+'</button>':'')+act('skip','暂时跳过','quiet')+'</div>')+
 q.tips.slice(0,q.hints).map((tip,i)=>'<p class="hintline">提示 '+(i+1)+'　'+tip+'</p>').join('')+'</section></div>'
}
function mark(status){
 const q=data.active.qs.at(-1)
 if(q.status)return
 q.at=Date.now();q.status=status;save();render()
 el('[data-act=next]').focus({preventScroll:true})
}
function review(s){
 return s.qs.map((q,i)=>'<div class="review"><div><b>'+(i+1)+'.　'+q.text+'</b><p>'+(q.status?'答案 '+q.answer+'　':'')+'提示 '+q.hints+' 次 · 尝试 '+(q.wrong+(q.status==='ok'?1:0))+' 次</p></div><span class="'+(success(q)?'green':'amber')+'">'+(success(q)?'独立答对':q.status==='ok'?q.hints?'提示后答对':'重试答对':q.status?'跳过':'作答中')+'</span></div>').join('')
}
function done(){
 const s=data.log.at(-1)
 return '<div class="narrow"><section class="panel score"><img width="72" height="72" src="practice/fox.svg" alt=""><h1>完成今天的小挑战！</h1><p>'+summary(s.qs)+'</p>'+act('home','返回今日练习','primary')+'</section><section class="panel">'+title('list-checks','逐题回顾')+review(s)+'</section></div>'
}
function timeline(){
 return [...data.log].reverse().map(s=>'<details><summary>'+label(s.c)+'<small>'+stamp(s.end)+' · '+book(s.c)+'</small><span>'+summary(s.qs)+'</span></summary>'+review(s)+'</details>').join('')||'<div class="empty">'+icon('notebook-pen',42)+'<h3>还没有完成的练习</h3><p>完成一组练习后，就能在这里回顾每道题。</p>'+act('home','去练习','primary')+'</div>'
}
function levelsView(){
 const all=rows(),ids=[...new Set([...data.config.topics,...all.map(q=>q.id).reverse()])]
 return '<section class="panel">'+title('target','知识点掌握情况')+'<p class="note">按每个知识点最近 16 题估计。首次答对且没用提示，计为独立答对。</p>'+ids.map(id=>{
 const list=all.filter(q=>q.id===id).slice(-16),p=mastery(list)
 return '<div class="metric"><div class="between"><b>'+skills[id]+'</b><span>'+(list.length<3?'观察中':p>.81?'较熟练':p<.33?'需要帮助':'巩固中')+'</span></div><progress value="'+(list.length?p:0)+'" max="1"></progress><small>'+summary(list)+'</small></div>'
 }).join('')+'</section>'
}
function records(){
 return '<div class="sectionbar between"><h1>学习记录</h1>'+act('home',icon('arrow-left')+'回到练习','link')+'</div><div class="grid"><section class="panel">'+title('history','练习回顾')+timeline()+'</section><div class="sidebar">'+week()+levelsView()+'</div></div>'
}
function parents(){
 if(data.pin&&!unlocked)return '<div class="panel narrow empty">'+icon('lock-keyhole',36)+'<h2>家长中心已锁定</h2>'+act('parents','输入家长码','primary')+'</div>'
 const live=data.active,q=live?.qs.at(-1),s=live||data.log.at(-1)
 const reminder=q?(q.status?'第 '+live.qs.length+' 题已完成。':q.wrong>=2||q.hints>=2?'孩子可能卡住了，试着请孩子讲讲思路。':q.hints?'正在使用提示，先让孩子自己想一想。':'正在独立思考，可以先安静等待。'):'开始练习后，这里会逐题更新。'
 return '<div class="sectionbar between"><h1>家长中心</h1>'+act('home','回到练习'+icon('arrow-right'),'link')+'</div><div class="grid"><div class="sidebar"><section class="panel">'+title('users-round',live?'正在练习 · 第 '+live.qs.length+' 题':'陪练提醒')+'<p class="note">在同一浏览器中另开标签页，即可同步查看。纸质练习不自动计入。</p><p class="hintline">'+reminder+'</p>'+(s?'<h3>'+(live?'本次':'上次')+'练习 · '+label(s.c)+'</h3>'+review(s):'')+'</section>'+levelsView()+'</div>'+
 '<div class="sidebar"><section class="panel controls">'+title('settings-2','家长设置')+
 '<label>每日完成组数<select id="limit">'+options(['不限制','1 组','2 组','3 组','4 组','5 组'],data.limit)+'</select></label>'+
 '<label>每题提示上限<select id="hintLimit">'+options(['关闭提示','1 次','2 次'],data.hintLimit)+'</select></label>'+
 '<label>锁定练习设置<input type="checkbox" id="lock" '+(data.lock?'checked':'')+'></label>'+
 '<p class="note">设置后自动保存。离开家长中心后，家长码生效。锁定后，孩子仍可使用已选内容练习。</p>'+
 act('setpin',icon('key-round')+(data.pin?'修改家长码':'设置家长码'),'white full')+
 (data.pin?act('unpin','移除家长码','quiet full'):'')+act('erase','清除练习记录','danger full')+'</section>'+
 '<section class="panel">'+title('sparkles','如何调整难度')+'<p class="note">自适应模式用本地贝叶斯知识追踪模型估计掌握情况。它参考独立答对、提示、重试和跳过，在下一题调整难度。估计仅供陪练参考。</p></section></div></div>'
}
function makeSheet(){
 const s={c:data.config,qs:[]}
 while(s.qs.length<s.c.count)s.qs.push(nextQ(s))
 const c=s.c,desc=book(c)+'　/　'+label(c)+'　/　'+levels[c.level]+'　/　'+c.count+' 题'
 const head=name=>'<div class="between"><h1>'+name+'</h1><b>小狐练习</b></div><p>'+desc+'</p>'
 const paper='<section class="a4">'+head('数学练习纸')+'<div class="between fields">日期 ______ 月 ______ 日<span>独立完成 ______ 题</span></div><div class="printgrid">'+s.qs.map((q,i)=>'<article><small>第 '+(i+1)+' 题</small><h3>'+q.text+'</h3><p>答 __________</p></article>').join('')+'</div><small>小狐练习　·　学生页　　　　　　　　　　　　　　　　　　　1 / 2</small></section>'+
 '<section class="a4">'+head('家长陪练指南')+'<div class="guide"><b>先独立思考，再分步提示</b><p>'+advice(c)+' 每次只给一个提示，记录实际使用次数。</p></div>'+s.qs.map((q,i)=>'<div class="solution"><b>'+(i+1)+'.　答案 '+q.answer+'　　'+skills[q.id]+'</b><span>提示　○ 0　○ 1　○ 2</span><p>① '+q.tips[0]+'　② '+q.tips[1]+'</p></div>').join('')+'<small>小狐练习　·　家长页　　　　　　　　　　　　　　　　　　　2 / 2</small></section>'
 el('#paper').innerHTML=paper
 modal('打印练习纸','<p>'+desc+'</p><p class="note">A4 纵向共 2 页。第 1 页是练习题，第 2 页是答案和家长指导。建议单面打印，关闭浏览器页眉和页脚。</p><div class="preview">'+s.qs.map((q,i)=>'<p>'+(i+1)+'.　'+q.text+'</p>').join('')+'</div><div class="actions">'+act('print',icon('refresh-cw',17)+'换一组','white')+act('printNow',icon('printer')+'打印 / 存为 PDF','primary')+'</div>')
}
function selectBook(){
 modal('选择教材与年级','<form id="course"><label>小学数学教材<select id="ed">'+options(editions,data.config.ed)+'</select></label><label>所在年级<select id="grade">'+options(grades,data.config.grade)+'</select></label><p class="note">当前提供两个版本的部分数学知识点，包含复习内容。不同印次的单元顺序可能不同，请按孩子的课本选择。</p><button class="primary full">确认选择</button></form>')
}
function pinModal(set=false){
 modal(set?'设置家长码':'进入家长中心','<form id="'+(set?'set':'unlock')+'"><p class="note">'+(set?'设置 4～8 位数字，防止误改。本机家长码不提供账户安全保护，清除站点数据会同时移除家长码与记录。':'请输入本机的家长码。')+'</p><input required aria-label="家长码" id="pin" type="password" placeholder="输入家长码" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="off">'+(set?'<input required aria-label="确认家长码" type="password" id="confirm" placeholder="再输入一次" inputmode="numeric" maxlength="8" autocomplete="off">':'')+'<p id="error" role="alert"></p><button class="primary full">确认</button></form>')
 el('#pin').focus()
}
async function pinHash(pin,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits'])
 return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),iterations:210000,hash:'SHA-256'},key,256))).join('-')
}
function checkLock(){
 if(data.lock&&!unlocked){toast('练习设置已锁定，请在家长中心解锁');return true}
 return false
}
const actions={
 home:()=>go('home'),records:()=>go('records'),parents:()=>data.pin&&!unlocked?pinModal():go('parents'),
 book:()=>!checkLock()&&selectBook(),close:cancel,
 reset:()=>{data.config=defaults(data.config.ed,data.config.grade);save();render();toast('已恢复本年级的推荐练习')},
 topic:t=>{
  let a=data.config.topics
  if(a.includes(t)){
   if(a.length===1)return toast('请至少选择一个知识点')
   a.splice(a.indexOf(t),1)
  }else a.push(t)
  save();render()
 },
 level:v=>{data.config.level=+v;save();render()},count:v=>{data.config.count=+v;save();render()},
 print:makeSheet,printNow:()=>{cancel();document.body.classList.add('printing');window.print()},
 start,resume:()=>{cancel();go('quiz')},replace:()=>{finish();cancel();go('home');start()},
 hint:()=>{
  const q=data.active.qs.at(-1)
  if(q.status||q.hints>=data.hintLimit)return
  const value=el('#answer').value
  q.hints++;save();render();el('#answer').value=value
 },
 skip:()=>mark('skip'),next:()=>{
  const s=data.active
  if(!s?.qs.at(-1).status)return
  if(s.qs.length>=s.c.count){finish();go('done')}
  else{s.qs.push(nextQ(s));save();render()}
 },
 privacy:()=>modal('隐私与数据','<p>无需注册。练习页不要求孩子填写姓名、学校或联系方式，不使用第三方分析工具。题目由本地模板生成，答案在浏览器中核对。</p><p>当前浏览器保存教材设置、家长设置、未完成练习及最近 100 组记录，包含题目、时间、提示和尝试次数。不会上传作答内容。共用浏览器的其他人可以看到学习记录。</p><p>家长中心可以清除练习记录。清除浏览器站点数据也会重置家长设置。页面访问会向网站托管和网络服务商发起常规请求。旧站资料与外部链接不属于练习功能。</p>'),
 setpin:()=>pinModal(true),unpin:()=>{data.pin=null;save();render()},
 erase:()=>modal('清除练习记录？','<p>当前浏览器中的所有练习记录和未完成题目将被删除，无法撤销。教材和家长设置保留。</p><div class="actions">'+act('close','取消','white')+act('confirmErase','确认清除','danger')+'</div>'),
 confirmErase:()=>{data.active=null;data.log=[];save();cancel();render();toast('本机练习记录已清除')}
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]')
 if(!btn)return
 const k=btn.dataset.act
 if(['reset','topic','level','count'].includes(k)&&checkLock())return
 actions[k](btn.dataset.val)
})
document.addEventListener('change',e=>{
 const id=e.target.id
 if(id==='unit'){
  if(checkLock())return render()
  const c=data.config;c.unit=+e.target.value;c.topics=course(c).topics.slice(0,2)
 }else if(id==='lock')data.lock=e.target.checked
 else if(['limit','hintLimit'].includes(id))data[id]=+e.target.value
 else return
 save();render()
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const id=e.target.id
 if(id==='course'){
  let ed=+el('#ed').value,g=+el('#grade').value
  if(ed!==data.config.ed||g!==data.config.grade)data.config=defaults(ed,g)
  cancel();save();go('home')
 }else if(id==='solve'){
  const q=data.active.qs.at(-1),value=el('#answer').value.trim().normalize('NFKC')
  if(!/^\d+(\.\d+)?$/.test(value))return el('#feedback').textContent='请填写一个数字。'
  if(+value===q.answer)mark('ok')
  else{q.wrong++;save();render()}
 }else if(id==='unlock'||id==='set'){
  const p=el('#pin').value
  if(id==='set'&&el('#confirm').value!==p)return el('#error').textContent='两次输入不一致，请重试。'
  if(!crypto.subtle)return el('#error').textContent='请使用 HTTPS 打开网站。'
  const salt=id==='set'?[...crypto.getRandomValues(new Uint8Array(16))]:data.pin.salt
  const hash=await pinHash(p,salt)
  if(!dlg.open||!e.target.isConnected)return
  if(id==='set'){data.pin={salt,hash};save()}
  else if(hash!==data.pin.hash)return el('#error').textContent='家长码不正确，请重试。'
  cancel();unlocked=true;go('parents')
 }
})
window.addEventListener('afterprint',()=>{document.body.classList.remove('printing');el('#paper').innerHTML=''})
window.addEventListener('storage',e=>{
 if(e.key!==storageKey&&e.key!==null)return
 const prev=data
 data=load()
 if(prev.pin?.hash!==data.pin?.hash)unlocked=false
 if(page==='quiz'&&JSON.stringify(prev.active)===JSON.stringify(data.active)&&prev.hintLimit===data.hintLimit)return
 if((page==='quiz'&&!data.active)||(page==='done'&&!data.log.length))page='home'
 if(data.lock&&!unlocked&&el('#course'))cancel()
 render()
})
render()
