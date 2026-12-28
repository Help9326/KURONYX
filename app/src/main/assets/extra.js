Object.assign(icons,{"settings": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-settings\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" />\n  <circle cx=\"12\" cy=\"12\" r=\"3\" />\n</svg>\n", "repeat-2": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-repeat-2\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m2 9 3-3 3 3\" />\n  <path d=\"M13 18H7a2 2 0 0 1-2-2V6\" />\n  <path d=\"m22 15-3 3-3-3\" />\n  <path d=\"M11 6h6a2 2 0 0 1 2 2v10\" />\n</svg>\n", "clock": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-clock\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 6v6l4 2\" />\n</svg>\n", "check": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-check\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20 6 9 17l-5-5\" />\n</svg>\n"})
icons.star='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>'
function confirmSwitch(i){if(i===state.active)return nav('home');ask('«'+esc(state.plans[i].name)+'» فعال شود؟<p class="mut">تمرین نیمه‌کارهٔ فعلی حفظ می‌شود.</p>','switchPlan('+i+')')}
function duplicate(i){editing(i,today());ed=-1;draft.key=uid();draft.since=Date.now();draft.name+=' (کپی)';draft.history=[];draft.session=null;edit()}
function goal(x,n){return x.targets?.[n-1]||x.value}
function circuits(arr){
 let list=[]
 for(let i=0;i<arr.length;){
  let j=i+1
  while(arr[i].group&&arr[j]?.group===arr[i].group)j++
  if(j===i+1)list.push(clone(arr[i]))
  else{
   let group=arr.slice(i,j)
   for(let r=1;r<=Math.max(...group.map(x=>x.sets));r++){
    let left=group.filter(x=>x.sets>=r)
    left.forEach((x,k)=>list.push({...x,sets:1,value:goal(x,r),targets:null,rest:k===left.length-1?x.rest:0,round:r}))
   }
  }
  i=j
 }
 return list
}
function timedStart(){if(prefs.prep)beginTimer('prep',prefs.prep);else beginTimer('timed',S().value)}
function extras(s,x){
 let prev=P().history.slice().reverse().find(h=>h.logs.some(l=>l.id===x.id&&l.unit===x.unit))
 let last=prev?.logs.filter(l=>l.id===x.id&&l.unit===x.unit).map(l=>fa(l.value)).join('، ')
 return '<section class="center mini break">'+(x.group?esc(x.group)+' · دور '+fa(x.round||1):'')+' '+esc(x.note||'')+(last?'<div>جلسهٔ قبل · '+last+' '+unit(x)+'</div>':'')+'<div class="row wrap">'+b('جایگزینی','replaceList()','blue')+b('یک ست بیشتر','extraSet()','blue','plus')+'</div></section>'
}
function extraSet(){let x=S().items[S().i];x.sets++;save();run()}
function replaceList(){let x=S().items[S().i];openPop('<h3>جایگزین برای همین جلسه</h3>'+db.map((e,i)=>e.group===dict.get(x.id).group&&e.id!==x.id?row(e,'swap('+i+')',levelLabel(e)):'').join('')+cancel())}
function swap(i){let s=S(),x=s.items[s.i];x.id=db[i].id;x.note='';save();run()}
function settings(){
 let toggle=(key,name)=>b('<span class="grow">'+name+'</span><i class="toggle '+(prefs[key]?'yes':'')+'"></i>',"togglePref('"+key+"')",'item')
 let line=(t,v,f)=>b('<span class="grow">'+t+'</span><small>'+v+'</small>'+icons['chevron-left'],f,'item')
 show('<header><div class="row"><button aria-label="بازگشت" onclick="back()">'+icons['chevron-right']+'</button><h1>تنظیمات</h1></div><img width="112" src="logo.webp" alt="KURONYX"></header><h3 class="blue">هنگام تمرین</h3>'+line('استراحت حرکات جدید',clock(prefs.rest),'wheel(false)')+line('آماده‌سازی قبل از تایمر',fa(prefs.prep)+' ثانیه','wheel(false,true)')+toggle('sound','صدای پایان تایمر')+toggle('vibe','لرزش گوشی')+toggle('count','شمارش سه ثانیهٔ آخر')+toggle('auto','شروع خودکار ست زمان‌دار')+toggle('screen','روشن ماندن صفحه')+toggle('lock','نمایش تایمر در اعلان‌ها')+'<h3 class="blue">برنامه و اطلاعات</h3>'+toggle('notify','یادآوری تمرین')+'<small>برای روزهای تمرین در برنامهٔ فعال ساعت تعیین کن. زمان اعلان به تنظیمات اندروید بستگی دارد.</small>'+line('شروع هفته',days[prefs.first],'firstDay()')+line('پشتیبان برنامه‌ها و سابقه','JSON','backup()')+line('بازیابی یا ورود برنامه','JSON',"nav('transfer')")+(D.mediaBase?.()?line('مدیریت دانلودها','۶۴۵ حرکت','downloads()'):'')+line('بررسی نسخهٔ جدید','۲٫۱۰','D.checkVersion()'),'',true)
}
function firstDay(){openPop('<h3>شروع هفته</h3>'+days.map((x,i)=>b(x,'prefs.first='+i+';save();settings()',i===prefs.first?'soft':'item')).join('')+cancel())}
function togglePref(k){prefs[k]=!prefs[k];save();if(k==='notify'||k==='lock'){if(prefs[k])D.permission?.();D.refresh?.()}settings()}
function wheel(hour,prep=false){
 let v=hour?(draft.times[day]||'18:00').split(':').map(Number):[Math.floor(prefs[prep?'prep':'rest']/60),prefs[prep?'prep':'rest']%60]
 let col=(n,t)=>'<div class="grow center"><small>'+t+'</small><div class="wheel">'+Array.from({length:n},(_,i)=>'<div onclick="this.parentNode.scrollTop='+i*44+'">'+String(i).padStart(2,'0').replace(/[0-9]/g,fa)+'</div>').join('')+'</div></div>'
 openPop('<h3>'+(hour?'ساعت تمرین':prep?'زمان آماده‌سازی':'استراحت پیش‌فرض')+'</h3><div dir="ltr" class="row wheels">'+col(hour?24:60,hour?'ساعت':'دقیقه')+col(60,hour?'دقیقه':'ثانیه')+'</div>'+b('ذخیرهٔ زمان','wheelSave('+hour+','+prep+')','primary')+(hour?b('حذف ساعت','draft.times[day]=\'\';edit()','soft'):'')+cancel())
 document.querySelectorAll('.wheel').forEach((el,i)=>el.scrollTop=v[i]*44)
}
function wheelSave(hour,prep){let [a,b]=[...document.querySelectorAll('.wheel')].map(e=>Math.round(e.scrollTop/44));if(hour){draft.times[day]=clock(a*60+b);edit()}else{prefs[prep?'prep':'rest']=a*60+b;save();settings()}}
function favorite(i){let k=db[i].id;let f=prefs.favorites;if(f.includes(k))f.splice(f.indexOf(k),1);else f.push(k);save();detail(i);if(page==='bank')filterList()}
function detail(i){
 if(db[i].equipment)return gymDetail(i)

 let e=db[i],a=guides[i],alt=db.map((x,k)=>({x,k})).filter(t=>t.x.group===e.group&&t.k!==i).sort((a,b)=>Math.abs(a.x.level-e.level)-Math.abs(b.x.level-e.level))
 let choices=[alt.find(t=>t.x.level<e.level),alt.find(t=>t.x.level>e.level)].filter(Boolean)
 openPop('<div class="spread">'+ic('x','closePop()')+'<b>بانک حرکات</b>'+b('','favorite('+i+')',prefs.favorites.includes(e.id)?'fav':'','star')+'</div><h2>'+e.name+'</h2><div class="spread mut">'+e.en+'<span>سطح '+fa(e.level)+' از ۵</span></div>'+media(e,true)+'<div class="fileStatus"></div>'+(a.video?b('آموزش در یوتیوب','watch('+i+')','youtube','play'):'')+'<div class="row wrap">'+['نحوهٔ اجرا','عضلات','جایگزین‌ها'].map((t,j)=>b(t,'tab('+j+')','tab')).join('')+'</div><section class="pane"><p>'+a.start+'</p><p>'+e.tip+'</p><p>'+a.end+'</p><small>'+e.note+'</small><p><b>تنفس</b> · '+a.breath+'</p><p><b>خطای رایج</b> · '+a.error+'</p></section><section class="pane"><p>ناحیهٔ هدف · '+e.target+'</p><p>عضلات کمکی و تثبیت‌کننده · '+a.support+'</p><small>برآورد آموزشی است. رنگ تصویر نشان‌دهندهٔ میزان فشار نیست.</small></section><section class="pane">'+choices.map(t=>row(t.x,'detail('+t.k+')',t.x.level<e.level?'ساده‌تر':'سخت‌تر')).join('')+'<small>پیشنهاد از همین گروه حرکتی</small></section><p class="mut">وسایل · '+a.gear+'</p>'+(page==='run'?'':b('افزودن به '+days[page==='bank'&&!pickMode?today():day],'addFrom('+i+')' ,'primary addNow','plus')))
 tab(0);pop.scrollTop=0
}
function watch(i){D.watch?.(guides[i].video)}
function tab(n){pop.querySelectorAll('.pane').forEach((v,i)=>v.hidden=i!==n);pop.querySelectorAll('.tab').forEach((v,i)=>v.classList.toggle('blue',i===n))}
function removeItem(i){let a=draft.week[day],x=a.splice(i,1)[0];edit();openPop('<h3>'+dict.get(x.id).name+' حذف شد</h3>'+b('بازگردانی','restoreItem()','soft')+b('بستن','closePop()','primary'));window.restoreItem=()=>{a.splice(i,0,x);edit()}}
let drag
document.addEventListener('pointerdown',e=>{let r=e.target.closest('[data-idx]');if(!r)return;drag={r,x:e.clientX,y:e.clientY,sort:!!e.target.closest('.drag')};if(drag.sort)r.setPointerCapture(e.pointerId)})
document.addEventListener('pointermove',e=>{if(drag&&drag.sort){drag.r.style.transform='translateY('+(e.clientY-drag.y)+'px)';drag.r.style.opacity='.6'}})
document.addEventListener('pointercancel',()=>{if(drag?.sort)edit();drag=null})
document.addEventListener('pointerup',e=>{if(!drag)return;let {r,x,y,sort}=drag;drag=null;let i=+r.dataset.idx;if(sort){r.style.transform='';r.style.opacity='';let t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-idx]');if(t&&t!==r){let a=draft.week[day];a.splice(+t.dataset.idx,0,a.splice(i,1)[0]);edit()}}else if(Math.abs(x-e.clientX)>95&&Math.abs(y-e.clientY)<40)removeItem(i)})

function gymDetail(i){
 const e=db[i],a=e.guide
 openPop('<div class="spread">'+ic('x','closePop()')+'<b>'+kinds[e.bank]+'</b>'+b('','favorite('+i+')',prefs.favorites.includes(e.id)?'fav':'','star')+'</div><h2>'+esc(e.name)+'</h2><small dir="ltr">'+esc(e.en)+'</small>'+media(e,true)+'<div class="fileStatus"></div>'+
 b(e.videoScope==='base'?'آموزش حرکت پایه در یوتیوب':'آموزش در یوتیوب','watch('+i+')','youtube','play')+
 '<div class="spread"><b>'+esc(e.target)+'</b><small>'+esc(e.equipment)+'</small></div><p>'+esc(e.tip)+'</p>'+(a.error?'<p class="mut">'+esc(a.error)+'</p>':'')+(page==='run'?'':b('افزودن به '+days[page==='bank'&&!pickMode?today():day],'addFrom('+i+')' ,'primary addNow','plus')))
 pop.scrollTop=0
}
