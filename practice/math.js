// Each topic has one generator, vocabulary and mastery history across editions.
export const skills={
 plus10:'10 以内加法',minus10:'10 以内减法',plus20:'进位加法',minus20:'退位减法',
 plus100:'两位数进位加',minus100:'两位数退位减',mix:'加减混合',
 times5:'2～5 的口诀',times6:'6 的口诀',times9:'7～9 的口诀',
 div5:'用 2～5 的口诀',div6:'用 6 的口诀',div9:'用 7～9 的口诀',
 plus1k:'三位数加法',minus1k:'三位数减法',multi:'两位数乘一位数',divs:'两位数除一位数',
 mul2:'两位数乘两位数',mul3:'三位数乘两位数',div2:'除数是两位数',
 perimeter:'长方形周长',area:'长方形面积',square:'正方形面积',
 decimalAdd:'小数加法',decimalSub:'小数减法',decimalMul:'小数乘法',decimalDiv:'小数除法',
 percent:'求一个数的百分之几',ratio:'按比分配',frac:'求一个数的几分之几',volume:'长方体体积',cube:'正方体体积'
}
const units={
 a:['10 以内的加减法','plus10','minus10'],b:['20 以内的加减法','plus20','minus20'],
 c:['100 以内的加减法','plus100','minus100','mix'],
 d:['乘法口诀','times5','times6','times9'],e:['表内除法','div5','div6','div9'],
 f:['万以内的加减法','plus1k','minus1k'],g:['乘除法计算','multi','divs','mul2'],h:['周长与面积','perimeter','area','square'],
 i:['多位数乘除法','mul3','div2'],j:['小数加减法','decimalAdd','decimalSub'],
 k:['小数乘除法','decimalMul','decimalDiv'],l:['立体图形','volume','cube'],
 m:['分数与百分数','frac','percent'],n:['比的应用','ratio']
}
// Selected topics, not a page-by-page sequence. Revisit earlier concepts where relevant.
export const editions=['人教版','北师大版'],grades=['一年级','二年级','三年级','四年级','五年级','六年级']
const plans=[['abc','dec','fgh','ij','k','mnl'],['ab','cde','ghf','ji','kl','nm']]
const aliases={a:'加与减（一）',b:'加与减（二）',c:'100 以内数加与减',d:'乘法口诀',e:'分一分与除法',f:'加与减',g:'乘法与除法',h:'周长和面积',i:'乘法与除法',j:'小数的意义和加减法',k:'小数乘法与除法',l:'长方体',m:'分数乘法与百分数',n:'比的认识'}
export function curriculum(ed,grade){
 return [...plans[ed][grade]].map(id=>({id,name:ed?aliases[id]:units[id][0],topics:units[id].slice(1)}))
}
export const levels=['自适应','基础','巩固','挑战']
export const success=q=>q.status==='ok'&&!q.hints&&!q.wrong
// Bayesian knowledge tracing. Priors are heuristic and not standardized scores.
export function mastery(rows){
 let p=.35
 for(const q of rows){
  const good=success(q),slip=[0,.08,.14,.22][q.level],guess=[0,.26,.16,.08][q.level]
  const a=good?1-slip:slip, b=good?guess:1-guess
  const weight=good||q.status==='skip'?1:Math.min(1,.38+.19*q.hints+.1*q.wrong)
  const post=p*a/(p*a+(1-p)*b)
  p+=(post-p)*weight
  if(q.status==='ok') p+=(1-p)*.12
 }
 return p
}
export function adapt(rows){
 const p=mastery(rows)
 return p<.33?1:p>.81?3:2
}
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rand(0,a.length-1)]
const fix=n=>Number(n.toFixed(4))
export function generate(id,level){
 const easy=level===1, hard=level===3
 let a,b,op,tip,step
 const item=(text,answer,h1,h2,how)=>({id,level,text,answer:fix(answer),tips:[h1,h2],how,hints:0,wrong:0,status:''})
 if(/^(times|div)[569]$/.test(id)){
  let n=+id.at(-1)
  a=n===5?rand(2,5):n===6?6:rand(7,9)
  b=rand(n===6||easy?1:2,easy&&n!==6?Math.min(4,a):a)
  if(rand(0,1))[a,b]=[b,a]
  let c=a*b
  if(id.startsWith('div')){
   if(hard)return item(a+' × □ = '+c,b,'把乘法变成除法。','把 '+c+' 平均分成 '+a+' 份，每份是多少？',c+' ÷ '+a+' = '+b)
   return item(c+' ÷ '+a+' = □',b,'想一想，'+a+' 乘几得到 '+c+'？','从 '+c+' 开始，每次减 '+a+'，数一数要几次才能减到 0。',a+' × '+b+' = '+c)
  }
  if(hard)return item('每盒彩笔有 '+a+' 支，'+b+' 盒共有多少支？',c,'每盒的支数相同，可以用乘法。','先算 '+(b-1)+' 盒有多少支，再加一盒。',a+' × '+b+' = '+c+'（支）')
  return item(a+' × '+b+' = □',c,'可以把它想成 '+b+' 个 '+a+' 相加。',b===1?'只有一组，直接看这一组有几个。':'先算 '+a+' × '+(b-1)+' = '+a*(b-1)+'，再加 '+a+'。',Array(b).fill(a).join(' + ')+' = '+c)
 }
 if(id==='mix'){
  a=rand(10,easy?20:49); b=rand(10,easy?20:50)
  const c=rand(1,a+b-1)
  if(hard)return item(a+' + □ − '+c+' = '+(a+b-c),b,'从结果开始，按相反的顺序计算。','先加上 '+c+'，再减去 '+a+'。',(a+b-c)+' + '+c+' − '+a+' = '+b)
  return item(a+' + '+b+' − '+c+' = □',a+b-c,'从左到右按顺序计算。','先算 '+a+' + '+b+'，再减 '+c+'。',a+b+' − '+c+' = '+(a+b-c))
 }
 if(/^(plus|minus)/.test(id)){
  const limit=+id.replace(/plus|minus/,'').replace('1k','1000')
  if(limit===10){a=rand(1,easy?5:9);b=rand(1,easy?Math.min(5,10-a):10-a)}
  else if(limit===20){a=rand(easy?7:2,9);b=rand(11-a,9)}
  else if(limit===100){
   const m=rand(1,easy?3:6),k=rand(1,(easy?4:8)-m),x=rand(1,9)
   a=m*10+x;b=k*10+rand(10-x,9)
  }else{a=rand(101,easy?399:899);b=rand(100,(easy?599:999)-a)}
  if(id.startsWith('minus')){
   a+=b;op='−'
   tip=limit===10?'先摆出 '+a+' 根小棒，想一想要拿走几根。':'从个位开始减，不够减时向前一位借 1。'
   step=limit<=20?'想一想，'+b+' 加上几等于 '+a+'？':'先减 '+(b-b%10)+'，再减 '+b%10+'。'
  }else{
   op='+';tip='相同数位对齐，从个位开始加。'
   step=limit===10?'从 '+a+' 开始，往后数 '+b+' 个数。':'个位先算 '+a%10+' + '+b%10+'，满十就向十位进 1。'
  }
 }else if(['multi','mul2','mul3','divs','div2'].includes(id)){
  const div=id.startsWith('div')
  b=rand(id==='mul2'||id==='mul3'||id==='div2'?11:2,id==='mul2'||id==='mul3'||id==='div2'?(easy?19:49):9)
  a=div?rand(2,id==='divs'?Math.min(15,Math.floor(99/b)):Math.floor(999/b))*b:id==='mul3'?rand(101,899):rand(11,easy?29:99)
  op=div?'÷':'×';tip=div?'用乘法来试商。':'把第一个乘数拆成整十数和个位数。'
  step=div?'试一试 '+b+' 乘几能得到 '+a+'。':(a-a%10)+' × '+b+' + '+a%10+' × '+b
 }else if(id.startsWith('decimal')){
  a=rand(31,easy?59:99)/10;b=rand(2,easy?9:29)/10
  op={decimalAdd:'+',decimalSub:'−',decimalMul:'×',decimalDiv:'÷'}[id]
  if(op==='÷')a=fix(a*b)
  tip=op==='÷'?'同时扩大被除数和除数，使除数变为整数。':op==='×'?'按整数乘法算，再点上小数点。':'先对齐小数点。'
  step=op==='÷'?fix(a*10)+' ÷ '+fix(b*10)+' 与原式相等。':op==='×'?'把两个数同时扩大到 10 倍，积要再除以 100。':'把两个数都乘 10，算完再除以 10。'
 }else if(['perimeter','area','square','volume','cube'].includes(id)){
  a=rand(2,easy?11:hard?24:16);b=rand(1,a-1);const c=rand(2,easy?6:hard?16:10)
  const [shape,question,formula,expr,out]={
   perimeter:['长方形长 '+a+' 厘米，宽 '+b+' 厘米','周长是多少厘米','周长 =（长 + 宽）× 2','('+a+' + '+b+') × 2',(a+b)*2],
   area:['长方形长 '+a+' 厘米，宽 '+b+' 厘米','面积是多少平方厘米','面积 = 长 × 宽',a+' × '+b,a*b],
   square:['正方形边长 '+a+' 厘米','面积是多少平方厘米','面积 = 边长 × 边长',a+' × '+a,a*a],
   volume:['长方体长 '+a+' 厘米，宽 '+b+' 厘米，高 '+c+' 厘米','体积是多少立方厘米','体积 = 长 × 宽 × 高',a+' × '+b+' × '+c,a*b*c],
   cube:['正方体棱长 '+a+' 厘米','体积是多少立方厘米','体积 = 棱长 × 棱长 × 棱长',a+' × '+a+' × '+a,a*a*a]
  }[id]
  return item(shape+'，'+question+'？',out,formula,'代入数字，算一算 '+expr+'。',expr+' = '+out)
 }else{
  a=rand(2,easy?6:hard?30:15);b=rand(2,easy?5:9)
  const c=rand(1,b-1)
  if(id==='ratio')return item(a*b+' 颗糖按 '+c+' ∶ '+(b-c)+' 分给甲和乙，甲得几颗？',a*c,'先把比的两项相加，求总份数。','每份是 '+a*b+' ÷ '+b+'，甲有 '+c+' 份。',a*b+' ÷ '+b+' × '+c+' = '+a*c)
  if(id==='percent'){
   let r=pick(easy?[10,20,50]:[15,25,35,45,60,75,80,90])
   return item(a*20+' 的 '+r+'% 是多少？',a*r/5,'百分数表示每 100 份中占多少份。','先算 '+a*20+' × '+r+'，再除以 100。',a*20+' × '+r+'% = '+a*r/5)
  }
  return item(a*b+' 的 '+c+'/'+b+' 是多少？',a*c,'先按分母平均分，再取分子对应的份数。','把 '+a*b+' 平均分成 '+b+' 份，取 '+c+' 份。',a*b+' ÷ '+b+' × '+c+' = '+a*c)
 }
 const ans=fix({'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op])
 const expression=a+' '+op+' '+b+' = '+ans
 if(hard){
  const inverse={'+':'−','−':'+','×':'÷','÷':'×'}[op]
  return item('□ '+op+' '+b+' = '+ans,a,'用逆运算求出方框里的数。','算一算 '+ans+' '+inverse+' '+b+'。',expression)
 }
 return item(a+' '+op+' '+b+' = □',ans,tip,step,expression)
}
