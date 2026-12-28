function filters(){
 for(const el of document.querySelectorAll('.filter select')){
  el.hidden=true
  const btn=document.createElement('button')
  btn.className='chooser'
  const update=()=>btn.textContent=el.selectedOptions[0]?.textContent||'همه'
  update();el.after(btn);el.addEventListener('change',update)
  btn.onclick=()=>{
   openPop('<div class="spread"><h3>'+esc(el.ariaLabel||el.getAttribute('aria-label'))+'</h3>'+ic('x','closePop()')+'</div><div class="choices">'+Array.from(el.options,(o,j)=>b(esc(o.textContent),'',o.selected?'picked':'')).join('')+'</div>')
   pop.querySelectorAll('.choices button').forEach((opt,j)=>opt.onclick=()=>{closePop();el.selectedIndex=j;el.dispatchEvent(new Event('change'))})
   pop.scrollTop=0
  }
 }
}
function stats(section=0,pos=0){
 const h=P().history,logs=h.flatMap(x=>x.logs),best=new Map()
 for(const x of logs){let k=x.id+x.unit;if(!best.has(k)||best.get(k).value<x.value)best.set(k,x)}
 const records=[...best.values()],planned=h.reduce((n,x)=>n+x.planned,0)
 let list=section===1?h.slice().reverse():records
 const entry=list[pos],session=section===1
 const tabs=['نمای کلی','جلسه‌ها','رکوردها'].map((t,i)=>b(t,'stats('+i+')',section===i?'picked':'')).join('')
 let panel=''
 if(!logs.length)panel='<p class="center">با ثبت اولین ست، آمار اینجا نمایش داده می‌شود.</p>'
 else if(!section){
  const week=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);return [days[(d.getDay()+1)%7],h.filter(x=>new Date(x.date).toDateString()===d.toDateString()).reduce((s,x)=>s+x.logs.length,0)]})
  panel='<b>تعداد ست در هفت روز اخیر</b>'+columns(week)
 }else if(entry){
  const move=(d)=>b(d<0?'قبلی':'بعدی','stats('+section+','+(pos+d)+')','mini soft')
  panel='<div class="spread">'+(pos?move(-1):'<span></span>')+'<small>'+fa(pos+1)+' از '+fa(list.length)+'</small>'+(pos+1<list.length?move(1):'<span></span>')+'</div>'
  if(session)panel+='<h3>'+date(entry.date)+'</h3><p>'+fa(entry.logs.length)+' از '+fa(entry.planned)+' ست</p>'+b('جزئیات ست‌ها','sessionInfo('+pos+')','soft')
  else{
   const series=h.map(t=>t.logs.filter(l=>l.id===entry.id&&l.unit===entry.unit)).filter(a=>a.length).slice(-7)
   panel+='<b>'+esc(dict.get(entry.id).name)+' · '+fa(entry.value)+' '+unit(entry)+'</b><small>بهترین ست به ترتیب جلسه</small>'+columns(series.map((a,i)=>[fa(i+1),Math.max(...a.map(l=>l.value))]))
  }
 }
 show('<header class="victory"><div><h1>پیشرفت</h1><h3>'+esc(P().name)+'</h3></div><img class="win" src="win.webp" alt=""></header><div class="spread center box">'+[['جلسه',h.length],['ست',logs.length],['درصد تکمیل',planned?Math.round(logs.length/planned*100):0]].map(([k,v])=>'<div><b class="metric">'+fa(v)+'</b><small>'+k+'</small></div>').join('')+'</div><div class="seg">'+tabs+'</div><section class="summaryPanel">'+panel+'</section>','',true)
}
function columns(rows){
 let max=Math.max(1,...rows.map(x=>x[1]))
 return '<div class="columns">'+rows.map(([t,v])=>'<div><small>'+fa(v)+'</small><i style="height:'+Math.max(3,64*v/max)+'%"></i><small>'+t.slice(0,2)+'</small></div>').join('')+'</div>'
}
function sessionInfo(pos){
 let x=P().history.slice().reverse()[pos]
 openPop('<header><b>'+date(x.date)+'</b>'+ic('x','closePop()')+'</header>'+x.logs.map(l=>'<div class="spread box">'+esc(dict.get(l.id).name)+'<b>'+fa(l.value)+' '+unit(l)+'</b></div>').join(''))
}
// Pick a matching activity, keeping the same illustration throughout the day.
function poseFor(e){
 const n=e.en.toLowerCase(), gear=e.equipment, family=e.also||e.bank
 if(family==='stretch'||family==='mob'){
  if(/quad|ankle/.test(n))return 'quad'
  if(/lateral|twist|spine/.test(n))return 'bend'
  if(/hamstring|calf|inchworm/.test(n))return 'hamstring'
  if(/frog|butterfly|piriformis|glute/.test(n))return 'butterfly'
  if(/hip|lunge|greatest|squat/.test(n))return 'hip'
  return 'shoulder'
 }
 if(family==='cardio'||/jump rope|shadow box|punch/.test(n)){
  if(/skater|side hop/.test(n))return 'skate'
  if(/rope|skip/.test(n))return 'rope'
  if(/box(ing)? punch|shadow|punch|jab/.test(n))return 'box'
  if(/star|jack/.test(n))return 'jack'
  if(/jump|burpee|hop/.test(n))return 'jump'
  if(/run|knee|sprint/.test(n))return 'run'
  return ['run','skate','box','rope']
 }
 if(/side plank/.test(n))return 'sideplank'
 if(/plank|mountain climber|rollout/.test(n))return 'plank'
 if(/l-sit|l sit|compression/.test(n))return 'lsit'
 if(/pull[ -]?up|chin[ -]?up|hang|muscle[ -]?up|lever/.test(n))return 'pullup'
 if(/push[ -]?up|dip|planche/.test(n))return 'pushup'
 if(/crunch|sit[ -]?up|bicycle|russian twist|hollow/.test(n))return 'bicycle'
 if(gear==='کش')return 'band'
 if(/kettlebell/.test(n))return /squat/.test(n)?'goblet':'swing'
 if(/dumbbell/.test(n)){
  if(/squat/.test(n))return 'goblet'
  if(/lunge|step|split/.test(n))return 'lunge'
  if(/raise|fly/.test(n))return 'lateral'
  if(/row|deadlift|pull/.test(n))return 'row'
  if(/curl/.test(n))return 'curl'
  return 'press'
 }
 if(/deadlift|good morning/.test(n))return 'deadlift'
 if(/squat|lunge/.test(n))return /barbell|smith/.test(n)?'barbell':'squat'
 if(/jump|burpee/.test(n))return 'jump'
 if(/handstand|balance|pike/.test(n))return ['lsit','plank']
 if(family==='cal')return ['squat','pushup','sideplank','plank']
 if(/row|pulldown/.test(n))return 'row'
 if(/curl/.test(n))return 'curl'
 if(/press/.test(n))return 'press'
 return null
}
function heroArt(a,dt){
 if(!a.length)return 'sleep'
 const scores=new Map()
 for(const x of a){
  const e=dict.get(x.id),match=e&&poseFor(e)
  if(!match)continue
  const options=[].concat(match)
  for(const key of options)scores.set(key,(scores.get(key)||0)+(x.sets||1)/options.length)
 }
 if(scores.size){
  const peak=Math.max(...scores.values())
  const choices=[...scores.keys()].filter(k=>scores.get(k)>=peak*.65)
  const date=Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())/86400000
  return 'poses/'+choices[date%choices.length]
 }
 const t=Number(minutes(circuits(a)).replace(/[۰-۹]/g,c=>c.charCodeAt(0)&15))
 return t>=45?'heavy':t<=15?'light':'start'
}
document.addEventListener('paste',event=>{
 if(event.target.id!=='input')return
 let text=event.clipboardData?.getData('text/plain')?.trim()
 if(!text)return
 text=text.replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,'')
 try{const formatted=JSON.stringify(JSON.parse(text),null,2);event.preventDefault();event.target.value=formatted;event.target.scrollTop=0}catch{}
})
