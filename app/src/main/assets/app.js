const $=s=>document.querySelector(s),root=$('#root'),pop=$('#pop'),D=window.Device||{load:()=>localStorage.data,save:v=>(localStorage.data=v,true),awake(){},beep(){},copy:v=>navigator.clipboard.writeText(v),exit(){},write(){},pick(){}}
const dict=new Map(db.map(e=>[e.id,e])),days='شنبه یکشنبه دوشنبه سه‌شنبه چهارشنبه پنجشنبه جمعه'.split(' '),today=()=> (new Date().getDay()+1)%7,fa=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false}),date=t=>new Date(t).toLocaleDateString('fa-IR',{day:'numeric',month:'long'}),clone=x=>JSON.parse(JSON.stringify(x)),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),uid=()=>Date.now()+'-'+Math.random().toString(36).slice(2),empty=()=>Array.from({length:7},()=>[]),ex=(id,sets=3,value=10,unit='reps',rest=60)=>({id,sets,value,unit,rest})
let sample=empty();sample[today()]=[ex('standard-pushup',4,15),ex('diamond-pushup',4,12),ex('parallel-bar-dip',4),ex('incline-pushup',3,12),ex('close-grip-pushup'),ex('forearm-plank',3,45,'seconds'),ex('side-plank',3,30,'seconds')]
const plan=(name,week=empty())=>({name,week,times:Array(7).fill(''),key:uid(),history:[],session:null})
let state=JSON.parse(D.load()||'null')||{active:0,plans:[plan('سینه و پشت بازو · نمونه',sample)]},P=()=>state.plans[state.active],day=today(),page='home',draft,ed,returnTo='home',pickMode=false,query='',group='',lv='',timer,imported
const prefs=state.prefs=Object.assign({rest:60,sound:true,vibe:true,count:true,auto:false,screen:true,notify:false,lock:false,first:0,prep:0,favorites:[]},state.prefs)
let starred=false
const save=()=>{if(!D.save(JSON.stringify(state)))msg('ذخیره انجام نشد. فضای گوشی را بررسی کن.')},msg=t=>{$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3500)},b=(t,fn,c='',i='')=>'<button class="'+c+'" onclick="'+fn+'">'+(icons[i]||'')+t+'</button>',ic=(k,f)=>b('',f,'',k),go=(p,t)=>b(t,"nav('"+p+"')"),openPop=h=>{pop.innerHTML=h;if(!pop.open)pop.showModal()},closePop=()=>{pop.close();pop.innerHTML=''},cancel=()=>b('انصراف','closePop()','soft'),ask=(t,fn)=>openPop('<h3>'+t+'</h3>'+b(fn.startsWith('drop')?'حذف برنامه':fn.startsWith('switch')?'تغییر برنامه':fn.startsWith('complete')?'اتمام تمرین':'ادامه','closePop();'+fn,'primary')+cancel()),head=(t,f='back()')=>'<header>'+ic('chevron-right',f)+'<h2>'+t+'</h2><span></span></header>',unit=x=>x.unit==='seconds'?'ثانیه':'تکرار',desc=x=>fa(x.sets)+' ستِ '+fa(x.value)+' '+unit(x)
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.muted=true;e.target.play().catch(()=>{})}else e.target.pause()}))
function observe(){document.querySelectorAll('video:not(.demo)').forEach(v=>observer.observe(v))}
function show(h,action='',tab=false){
 closePop();observer.disconnect();D.awake(page==='run'&&prefs.screen);D.notification?.(page==='run'&&prefs.lock&&S()?.mode!=='set'?S()?.end||0:0)
 root.className=page
 root.innerHTML=h+(tab||action?'<div class="bottom">'+action+(tab?'<nav>'+['خانه','برنامه‌ها','حرکات','پیشرفت'].map((x,i)=>{let k=['home','plans','bank','stats'][i];return b(x,"nav('"+k+"')",page===k?'blue':'',['house','calendar-days','dumbbell','chart-no-axes-column'][i])}).join('')+'</nav>':'')+'</div>':'')
 observe();scrollTo(0,0);paintStatus()
}
function nav(k){page=k;pickMode=false;if(k==='home')day=today();({home,plans,bank,stats,edit,run,transfer,settings})[k]()}
function back(){if(pop.open)return closePop();if(page==='downloads')return nav(downloadOrigin);if(page==='home')return D.exit();if(page==='edit')return ask('تغییرات ذخیره‌نشده کنار گذاشته شود؟',"nav('plans')");if(page==='bank'&&pickMode)return edit();if(page==='transfer')return nav('plans');nav('home')}
function week(arr,d,fn){return '<div class="week">'+days.map((_,j)=>{let i=(j+prefs.first)%7,x=days[i];let dt=new Date();dt.setDate(dt.getDate()+j-(today()-prefs.first+7)%7);return b('<small>'+x[0]+'</small><b>'+dt.toLocaleDateString('fa-IR',{day:'numeric'})+'</b><i class="'+(arr[i].length?'dot':'')+'"></i>',fn+'('+i+')',i===d?'on':'')}).join('')+'</div>'}
function row(x,fn,label){let e=dict.get(x.id);return b(media(e)+'<span class="grow">'+e.name+'</span><small>'+(label||desc(x))+'</small>'+icons['chevron-left'],fn,'item')}
function selectDay(i){day=i;home()}
function refreshDay(){if(today()!==lastDay){lastDay=today();if(page==='home')nav('home')}}
let lastDay=today();setInterval(refreshDay,30000)
function validCycle(o){return integer(o.duration??1,1,52)&&integer(o.inc??0,0,60)&&integer(o.sec??0,0,60)}
function phase(p){return Math.max(0,Math.min((p.duration||1)-1,Math.floor((Date.now()-(p.since||Date.now()))/604800000)))}
function weekTargets(p,d){return p.week[d].map(x=>{let inc=phase(p)*(x.unit==='seconds'?p.sec||0:p.inc||0);return {...x,value:Math.min(86400,x.value+inc),targets:x.targets?.map(t=>Math.min(86400,t+inc))}})}
function calendarDate(i){
 const d=new Date()
 d.setDate(d.getDate()+(i-prefs.first+7)%7-(today()-prefs.first+7)%7)
 return d
}
function calendar(p,dt){
 const month=dt.toLocaleDateString('fa-IR',{month:'long',year:'numeric'})
 const cells=days.map((_,j)=>{
  const i=(j+prefs.first)%7,d=calendarDate(i)
  const done=p.history.some(h=>new Date(h.date).toDateString()===d.toDateString()&&h.logs.length>=h.planned&&h.logs.length)
  const status=done?'تمرین ثبت شده':p.week[i].length?'تمرین':'استراحت'
  return `<button onclick="selectDay(${i})" aria-current="${i===today()?'date':'false'}" aria-pressed="${i===day}" aria-label="${days[i]} ${date(d)}، ${status}" class="${i===today()?'now':''}"><span>${days[i]}</span><b>${d.toLocaleDateString('fa-IR',{day:'numeric'})}</b><i class="${done?'checked':p.week[i].length?'scheduled':''}">${done?icons.check:''}</i></button>`
 }).join('')
 return `<section class="calendar"><div class="spread"><h3>تقویم هفتگی</h3><small>${month}</small></div><div class="dates">${cells}</div></section>`
}
function minutes(a){
 let seconds=0
 for(const x of a)for(let n=1;n<=x.sets;n++)seconds+=goal(x,n)*(x.unit==='seconds'?1:3)+x.rest
 return fa(Math.max(1,Math.round((seconds-a[a.length-1].rest)/60)))
}
function updateResult(version,manual){
 if(version==='error'){if(manual)msg('بررسی نسخه انجام نشد. اتصال اینترنت رو بررسی کن.');return}
 if(manual && !version)msg('آخرین نسخه رو داری.')
 if(manual && version)openPop('<h3>نسخهٔ '+esc(version)+' آماده‌ست</h3>'+b('دریافت از سایت','closePop();D.openSite()','primary')+b('بعداً','closePop();deferUpdate()','soft'))
 renderUpdate()
}
function renderUpdate(){
 const box=$('#updateNotice')
 if(!box)return
 const v=D.newVersion?.()
 box.innerHTML=v
 ? '<div class="releaseNotice"><strong>نسخهٔ '+esc(v)+' اومده</strong>'+b('دریافت از سایت','D.openSite()')+b('بعداً','deferUpdate()')+'</div>':''
}
function deferUpdate(){
 D.deferVersion()
 renderUpdate()
}
function home(){
 page='home'
 const p=P(),a=weekTargets(p,day),s=p.session,dt=calendarDate(day)
 const editFn='editing('+state.active+','+day+')'
 const label=day===today()?'امروز':days[day]
 const title=a.length?[...new Set(a.map(x=>dict.get(x.id).group))]:[]
 const upper=title.every(group=>['شنا','دیپ','میان‌تنه','فشار عمودی','پارویی','پشت و بازو','کشش عمودی'].includes(group))
 const lower=title.every(group=>['اسکوات','لانج','زنجیرهٔ خلفی و ساق','میان‌تنه'].includes(group))
 const heading=!a.length?'استراحت':title.length===1?title[0]:upper?'بالاتنه':lower?'پایین‌تنه':title.length===2&&title.join(' و ').length<20?title.join(' و '):'تمرین ترکیبی'
 const action=a.length?b('شروع تمرین','start()','primary','play'):b('افزودن حرکت',editFn+';choose()','soft','plus')
 const hero=`<section class="hero"><div><strong>تمرین ${label}${p.times[day]?' · '+p.times[day]:''}</strong>
 <h1>${esc(heading)}</h1>
 ${a.length?`<div class="duration">${icons.dumbbell} ${fa(a.length)} حرکت <span></span>${icons.clock} حدود ${minutes(circuits(a))} دقیقه</div>`:'<small>تمرینی برای این روز نداری</small>'}
 ${s?'':action}</div><img alt="" src="${heroArt(a)}.webp"></section>`
 const resume=s?`<div class="resume"><div class="grow">تمرین نیمه‌کارهٔ ${days[s.day]}<small class="block">${dict.get(s.items[s.i].id).name} · ست ${fa(s.n)}</small></div>${b('ادامهٔ تمرین',"nav('run')",'primary','play')}</div>`:''
 const current=`<section class="spread chosen"><span>برنامهٔ فعال</span><b class="grow"><span class="planName">${esc(p.name)}</span>${p.duration>1?'<small class="block">هفتهٔ '+fa(phase(p)+1)+' از '+fa(p.duration)+'</small>':''}</b>${b('تغییر برنامه',"nav('plans')",'change','repeat-2')}</section>`
 const list=a.map(x=>{
  const e=dict.get(x.id)
  return b(media(e)+'<span class="grow">'+e.name+'<small class="block">'+fa(x.sets)+' ست × '+(x.targets?.length?x.targets.map(fa).join('، '):fa(x.value))+' '+unit(x)+'</small></span>','detail('+db.indexOf(e)+')','item movement')
 }).join('')
 show(`<header class="mast"><img src="logo.webp" alt="KURONYX"><button aria-label="تنظیمات" onclick="nav('settings')">${icons.settings}</button></header><div id="updateNotice" role="status"></div>`+calendar(p,dt)+resume+hero+current+'<div class="fileStatus"></div><div id="planLink">'+planLink()+'</div>'+
 `<div class="spread"><h3>حرکات ${label}</h3>${b('ویرایش',editFn,'modify','pencil')}</div>`+(list||'<div class="empty">برای برنامه‌ریزی این روز، ویرایش را بزن.</div>'),'',true)
 renderUpdate()
}
function switchPlan(i){state.active=i;save();D.refresh?.();nav('home')}
function plans(){
 show('<header><h1>برنامه‌های من</h1>'+ic('plus','editing(-1, today())')+'</header>'+b('ساخت برنامهٔ جدید','editing(-1,today())','primary','plus')+state.plans.map((p,i)=>'<div class="planbox '+(i===state.active?'active':'')+'"><div class="spread"><h3 class="grow">'+esc(p.name)+'</h3>'+b(i===state.active?'فعال':'انتخاب','confirmSwitch('+i+')','blue',i===state.active?'circle-check':'')+'</div><small>'+fa(p.week.filter(a=>a.length).length)+' روز تمرین در هفته'+(p.session?' · تمرین نیمه‌کاره':'')+'</small><div class="row wrap">'+b('ویرایش','editing('+i+',today())')+b('خروجی','exportOne('+i+')')+b('کپی','duplicate('+i+')')+b('حذف','removePlan('+i+')','danger')+'</div></div>').join('')+b('ورود برنامه از فایل یا متن',"nav('transfer')",'soft','download')+b('پرامپت ساخت برنامه با هوش مصنوعی','promptBox()','soft','copy')+b('پشتیبان همهٔ برنامه‌ها و سوابق','backup()','soft','upload'),'',true)
}
function removePlan(i){ask('این برنامه و تمام سوابق آن حذف شود؟','drop('+i+')')}
function drop(i){state.plans.splice(i,1);if(!state.plans.length)state.plans.push(plan('برنامهٔ من'));if(state.active>=i)state.active=Math.max(0,state.active-1);save();D.refresh?.();plans()}
function editing(i,d){ed=i;day=d;draft=i<0?plan(''):clone(state.plans[i]);edit()}
function edit(){
 page='edit';pickMode=false;let arr=draft.week[day]
 show(head(ed<0?'برنامهٔ جدید':'ویرایش برنامه')+'<label>نام برنامه<input id="name" value="'+esc(draft.name)+'" placeholder="مثلاً تمرین خانه" oninput="draft.name=this.value"></label><details><summary>پیشرفت هفتگی (اختیاری)</summary><small>از روز ذخیره، هر ۷ روز به هدف هر ست اضافه می‌شود و بعد از آخرین هفته ثابت می‌ماند.</small><div class="row"><label>تعداد هفته<input type="number" value="'+(draft.duration||1)+'" onchange="draft.duration=Number(this.value)"></label><label>افزایش تکرار<input type="number" value="'+(draft.inc||0)+'" onchange="draft.inc=Number(this.value)"></label><label>افزایش ثانیه<input type="number" value="'+(draft.sec||0)+'" onchange="draft.sec=Number(this.value)"></label></div></details>'+week(draft.week,day,'editDay')+'<div class="spread"><h3>'+days[day]+'</h3>'+b('کپی از روز دیگر','copyDay()','blue')+'</div><label class="row">ساعت تمرین (اختیاری)'+b(draft.times[day]||'انتخاب ساعت','wheel(true)','soft','timer')+'</label>'+arr.map((x,i)=>'<div class="row box tools" data-idx="'+i+'"><span class="drag">'+icons["grip-vertical"]+'</span>'+b('<span class="grow">'+dict.get(x.id).name+'<small class="block">'+desc(x)+(x.group?' · '+esc(x.group):'')+' · '+fa(x.rest)+' ثانیه استراحت</small></span>','configure('+db.indexOf(dict.get(x.id))+','+i+')','grow')+ic('arrow-up','move('+i+',-1)')+ic('arrow-down','move('+i+',1)')+ic('trash-2','removeItem('+i+')')+'</div>').join('')+b('افزودن حرکت','choose()','soft','plus')+'<small>روزهای خالی برای استراحت هستند. برنامه هر هفته تکرار می‌شود.</small>',b('ذخیرهٔ برنامه','commit()','primary','check'))
}
function editDay(i){day=i;edit()}
function copyDay(){openPop('<h3>جایگزینی حرکات '+days[day]+' با</h3>'+days.map((d,i)=>i!==day&&draft.week[i].length?b(d,'draft.week[day]=clone(draft.week['+i+']);edit()','soft'):'').join('')+cancel())}
function move(i,k){let a=draft.week[day];if(a[i+k]){[a[i+k],a[i]]=[a[i],a[i+k]];let y=scrollY;edit();scrollTo(0,y)}}
function commit(){if(!validCycle(draft))return msg('تعداد هفته ۱ تا ۵۲ و افزایش هر هفته ۰ تا ۶۰ باشد');if(draft.duration>1&&!draft.since)draft.since=Date.now();if(!draft.name.trim())return msg('نام برنامه را بنویس');if(ed<0)state.plans.push(draft);else state.plans[ed]=draft;state.active=ed<0?state.plans.length-1:ed;save();D.refresh?.();page='home';home()}
function choose(){pickMode=true;query=group=lv=bankType=gearFilter='';starred=offlineOnly=false;page='bank';bank()}
function bank(){
 const types=db.filter(e=>inBank(e,bankType))
 const options=arr=>[...new Set(arr)].map(x=>'<option>'+esc(x)+'</option>').join('')
 const selected=bankType&&bankType!=='cal'
 show((pickMode?head('انتخاب حرکت'):'<header><h1>حرکات</h1>'+b('دانلودها','downloads()','blue','download')+'</header>')+
 '<div class="filter"><input type="search" value="'+esc(query)+'" oninput="query=this.value;filterList()" placeholder="جست‌وجوی حرکت، عضله یا وسیله">'+
 '<div class="row"><select aria-label="بانک" id="type" onchange="bankType=this.value;group=gearFilter=lv=&quot;&quot;;bank()"><option value="">همهٔ بانک‌ها</option><option value="cal">کلیستنیکس</option><option value="gym">بدنسازی</option><option value="stretch">کششی</option><option value="cardio">هوازی</option><option value="mob">تحرک و گرم‌کردن</option></select><select id="group" aria-label="گروه" onchange="group=this.value;filterList()"><option value="">همهٔ گروه‌ها</option>'+options(types.map(e=>e.group))+'</select></div>'+
 '<div class="row">'+(selected?'<select id="gear" aria-label="وسیله" onchange="gearFilter=this.value;filterList()"><option value="">همهٔ وسایل</option>'+options(types.map(gearOf))+'</select>':bankType?'<select id="level" aria-label="سطح" onchange="lv=this.value;filterList()"><option value="">همهٔ سطح‌ها</option>'+[1,2,3,4,5].map(x=>'<option value="'+x+'">سطح '+fa(x)+'</option>').join('')+'</select>':'<small class="grow" id="resultCount"></small>')+
 b('ذخیره‌شده','offlineOnly=!offlineOnly;bank()',offlineOnly?'on':'mut')+b('محبوب‌ها','starred=!starred;bank()',starred?'on':'mut','star')+'</div></div><div class="fileStatus"></div><section id="results"></section>','',!pickMode)
 $('#group').value=group;$('#type').value=bankType
 if($('#level'))$('#level').value=lv
 if($('#gear'))$('#gear').value=gearFilter;filters()
 filterList()
}
function filterList(){
 observer.disconnect()
 const norm=s=>s.toLowerCase().replace(/[ ‌-]/g,'').replaceAll('ي','ی').replaceAll('ك','ک')
 const filtered=db.filter(e=>(!offlineOnly||cached.has(e.id))&&(inBank(e,bankType))&&(!starred||prefs.favorites.includes(e.id))&&(!group||group===e.group)&&(!gearFilter||gearFilter===gearOf(e))&&(!lv||lv==e.level)&&norm(e.name+e.en+e.target+kinds[e.bank]+(kinds[e.also]||"")+(e.equipment||'')+e.id).includes(norm(query)))
 if($('#resultCount'))$('#resultCount').textContent=fa(filtered.length)+' حرکت'
 $('#results').innerHTML=filtered.map(e=>row(e,'detail('+db.indexOf(e)+')',levelLabel(e))).join('')||'<p>حرکتی پیدا نشد. فیلترها را تغییر بده.</p>'
 observe();scrollTo(0,0)
}
function addFrom(i){if(!pickMode){let d=page==='home'?day:today();editing(state.active,d);}configure(i,-1)}
function configure(i,j){
 let e=db[i],x=draft.week[day][j]||(e.seconds||e.also==='stretch'||e.group==='هوازی'?ex(e.id,1,e.seconds||30,'seconds',prefs.rest):null)||ex(e.id,3,/hold|hang|plank|wall-sit|stretch|balance/.test(e.id)?30:10,/hold|hang|plank|wall-sit|stretch|balance/.test(e.id)?'seconds':'reps',prefs.rest)
 openPop('<h3>'+e.name+'</h3><div class="row"><label>ست<input id="sets" inputmode="numeric" value="'+x.sets+'"></label><label>مقدار هر ست<input id="val" inputmode="numeric" value="'+x.value+'"></label></div><div class="seg units">'+['تکرار','ثانیه'].map((t,k)=>b(t,'setUnit('+k+')',x.unit===(k?'seconds':'reps')?'picked':'')).join('')+'</div><select hidden id="unit"><option value="reps">تکرار</option><option value="seconds">ثانیه</option></select><label>استراحت پس از ست (ثانیه)<input id="rest" inputmode="numeric" value="'+x.rest+'"></label><button class="more" onclick="let a=this.nextElementSibling;a.hidden=!a.hidden;this.textContent=a.hidden?&quot;گزینه‌های بیشتر ＋&quot;:&quot;بستن گزینه‌ها −&quot;">گزینه‌های بیشتر ＋</button><div hidden><label>هدف متفاوت هر ست، با ویرگول (اختیاری)<input id="targets" value="'+(x.targets||[]).join(',')+'"></label><label>یادداشت<input id="memo" value="'+esc(x.note||'')+'"></label><label>گروه سوپرست یا مدار (نام یکسان برای حرکات متوالی)<input id="pair" value="'+esc(x.group||'')+'"></label></div><p class="danger" id="err"></p>'+b('تأیید','put('+i+','+j+')','primary')+cancel());$('#unit').value=x.unit
}
function setUnit(k){$('#unit').selectedIndex=k;pop.querySelectorAll('.units button').forEach((el,i)=>el.classList.toggle('picked',i===k))}
function number(id){return Number($('#'+id).value.replace(/[۰-۹٠-٩]/g,c=>c.charCodeAt(0)&15))}
function put(i,j){let x=ex(db[i].id,number('sets'),number('val'),$('#unit').value,number('rest'));x.note=$('#memo').value;x.group=$('#pair').value.trim();if($('#targets').value.trim())x.targets=$('#targets').value.split(/[,،]/).map(t=>Number(t.replace(/[۰-۹٠-٩]/g,c=>c.charCodeAt(0)&15)));try{validateItem(x)}catch(e){$('#err').textContent=e.message;return}let arr=draft.week[day];if(j<0)arr.push(x);else arr[j]=x;edit()}
function start(){P().session={day,items:circuits(weekTargets(P(),day)),i:0,n:1,logs:[],start:Date.now(),mode:'set',value:goal(weekTargets(P(),day)[0],1)};save();nav('run')}
const S=()=>P().session,clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
function run(){
 let s=S();if(!s)return nav('home')
 let x=s.items[s.i],e=dict.get(x.id),rest=s.mode==='rest',timed=s.mode==='timed'||s.mode==='prep'
 let top='<header>'+ic('chevron-down',"nav('home')")+'<b>حرکت '+fa(s.i+1)+' از '+fa(s.items.length)+'</b>'+ic('list','sessionList()')+'</header><div class="bars">'+s.items.map((_,j)=>'<i class="'+(j<=s.i?'done':'')+'"></i>').join('')+'</div>'
 let title='<div class="center"><h1>'+e.name+'</h1><small>ست '+fa(s.n)+' از '+fa(x.sets)+'</small></div>'
 let dial='<div class="dial'+(rest?' restDial':'')+'"><svg viewBox="0 0 280 280">'+Array.from({length:60},(_,i)=>'<path d="M140 6v'+(i%5?7:13)+'" transform="rotate('+i*6+' 140 140)" stroke-width="3" stroke-linecap="round"/>').join('')+'</svg>'+(rest?'<img class="drink" src="drink.webp" alt="">':'')+'<small>'+(rest?'استراحت':s.mode==='prep'?'آماده‌سازی':'زمان حرکت')+'</small><strong id="clock" dir="ltr"></strong></div><div class="ctrl">'+b('−15','adjust(-15)')+ic(s.end?'pause':'play','pauseTimer()')+b('+15','adjust(15)')+'</div>'
 if(rest||timed){
 show(top+(rest?'<div class="center blue">ست قبلی ثبت شد</div>':title)+dial+'<div class="space"></div>'+(rest?'<small>بعد از استراحت · ست '+fa(s.n)+' از '+fa(x.sets)+'</small>'+row(x,'detail('+db.indexOf(e)+')',fa(s.value)+' '+unit(x)):media(e,true)),b(rest?'پایان استراحت':s.mode==='prep'?'شروع حرکت':'پایان زودتر و ثبت','finishTimer(true)','primary',rest?'play':'check'))
 tick();return
 }
 show(top+title+'<div class="fileStatus"></div>'+media(e,true)+b('راهنمای اجرا','detail('+db.indexOf(e)+')','blue')+extras(s,x)+'<div class="space"></div><div class="center mut">'+unit(x)+'</div><div class="step" dir="ltr">'+ic('minus','delta(-1)')+'<span id="amount">'+fa(s.value)+'</span>'+ic('plus','delta(1)')+'</div><div class="center mut">'+fa(x.rest)+' ثانیه استراحت بعد از ست</div><div class="space"></div>',(x.unit==='seconds'?b('شروع تایمر',"timedStart()",'primary','play'):b('ست را انجام دادم','record()','primary','check'))+'<div class="center">'+b('رد کردن حرکت','skip()','mut')+'</div>')
}
function sessionList(){let s=S();openPop('<h3>تمرین '+days[s.day]+'</h3>'+s.items.map((x,i)=>'<div class="box '+(i===s.i?'blue':'')+'">'+fa(i+1)+' · '+dict.get(x.id).name+'　'+fa(s.logs.filter(l=>l.i===i).length)+' از '+fa(x.sets)+'</div>').join('')+b('اتمام و ثبت تمرین فعلی','endEarly()','soft')+cancel())}
function endEarly(){ask('تمرین همین‌جا تمام شود؟','complete(false)')}
function delta(d){S().value=Math.max(1,Math.min(86400,S().value+d));$('#amount').textContent=fa(S().value);save()}
function beginTimer(mode,t){let s=S();Object.assign(s,{mode,last:null,total:t,end:Date.now()+1000*t,left:t});save();run()}
const remain=s=>s.end?Math.max(0,Math.ceil((s.end-Date.now())/1000)):s.left
function pauseTimer(){let s=S();s.left=remain(s);s.end=s.end?0:Date.now()+1000*s.left;save();run()}
function adjust(d){let s=S(),t=remain(s),u=Math.max(1,Math.min(86400,t+d));s.total+=u-t;s.left=u;if(s.end)s.end=Date.now()+1000*u;save();tick()}
function tick(){if(pop.open||page!=='run'||!S()||S().mode==='set'||!$('#clock'))return;let s=S(),t=remain(s);if(!t){D.feedback?.(prefs.sound,prefs.vibe);return finishTimer(false)}if(t<=3&&prefs.count&&s.last!==t){s.last=t;D.feedback?.(prefs.sound,false)}$('#clock').textContent=clock(t);document.querySelectorAll('.dial path').forEach((el,i)=>el.setAttribute('stroke',i<t/s.total*60?'#dda00a':'#ece9df'))}
function finishTimer(early){let s=S();if(s.mode==='prep')return beginTimer('timed',s.value);if(s.mode==='rest'){s.mode='set';save();if(!early&&prefs.auto&&s.items[s.i].unit==='seconds')return timedStart();run()}else if(s.mode==='timed'){let t=s.total-remain(s);if(!t&&early)return msg('هنوز یک ثانیه نگذشته');s.value=Math.max(1,t);record()}}
function record(){let s=S(),x=s.items[s.i];s.logs.push({id:x.id,i:s.i,n:s.n,value:s.value,unit:x.unit});s.n++;if(s.n>x.sets){s.i++;s.n=1}if(s.i>=s.items.length)return complete(true);s.value=goal(s.items[s.i],s.n);if(x.rest)beginTimer('rest',x.rest);else{s.mode='set';save();run()}}
function skip(){let s=S();s.i++;s.n=1;if(s.i>=s.items.length)return complete(false);s.value=goal(s.items[s.i],s.n);save();run()}
function complete(full){let s=S();if(!s)return;let logs=s.logs;if(logs.length)P().history.push({date:Date.now(),day:s.day,logs,planned:s.items.reduce((a,x)=>a+x.sets,0)});P().session=null;save();nav('stats');msg(logs.length?fa(logs.length)+' ست ثبت شد':'تمرین بدون ثبت ست پایان یافت')}
const format='setnama/1',formatBackup='setnama-backup/1',pack=p=>({format,name:p.name,week:p.week,duration:p.duration||1,inc:p.inc||0,sec:p.sec||0,times:p.times||Array(7).fill('')}),json=o=>JSON.stringify(o,null,2)
const example=pack({name:'نمونه',week:[[ex('standard-pushup',3,8),ex('forearm-plank',2,20,'seconds',45)],[],[],[],[],[],[]]})
const promptText=`برای طراحی یک برنامهٔ هفتگی شخصی به فارسی، ابتدا درباره سن، هدف، سطح تجربه، توان فعلی، محدودیت حرکتی، آسیب، وسایل، محل، روزهای آزاد، مدت هر جلسه، استراحت و ترجیحاتم سؤال کن. منتظر جواب بمان و ابهام‌ها را بپرس. اگر محدودیت پزشکی یا درد نیازمند ارزیابی است، برای آن تجویز نکن. بعد از پاسخ کافی، با سطح مناسب، گرم کردن و ریکاوری کافی برنامه بده. فقط حرکات فهرست زیر را انتخاب کن. نام دلخواه برنامه را بپرس.
پاسخ نهایی فقط یک شیء JSON معتبر داخل یک بلوک کد با برچسب json برای کپی مستقیم، بدون هیچ متن دیگری باشد. ساختار نمونه:
${json(example)}
duration تعداد هفته از ۱ تا ۵۲ است. inc افزایش تکرار و sec افزایش ثانیه برای هر هفته هستند. مگر با درخواست من هر دو را صفر بگذار. برای هر حرکت note متن اختیاری، targets آرایه اختیاری هدف هر ست به تعداد sets و group نام اختیاری مشترک مدار برای حرکات پشت سر هم است.
times شامل هفت رشته به ترتیب روزهاست. برای ساعت تمرین از HH:MM با فرمت ۲۴ ساعته یا رشته خالی برای ساعت نامشخص استفاده کن.
week دقیقاً هفت آرایه از شنبه تا جمعه به ترتیب است. روز استراحت آرایه خالی است. id را عیناً از فهرست بردار. sets تعداد ست ۱ تا ۱۰۰، value مقدار هر ست، unit فقط reps برای تکرار و seconds برای زمان بر حسب ثانیه، rest ثانیه استراحت پس از ست است. اعداد صحیح با رقم لاتین باشند. برای حرکات ثابت از seconds استفاده کن. هر شناسه با نام و سطح یا وسیله:
${db.map(e=>e.id+' | '+e.en+' | '+(e.equipment||e.level)).join('\n')}`
function shortPrompt(){
 const base=D.mediaBase?.()
 const refs=base?base+'catalog.json\n'+base+'gym/catalog.json\n'+base+'movement.json':db.map(e=>e.id+' '+e.en).join('\n')
 return promptText.split('هر شناسه با نام')[0]+' فقط از شناسه‌های فهرست زیر استفاده کن. برای حرکات با پیشوند move- واحد seconds باشد. اگر لینک در دسترس نبود فایل را درخواست کن.\n'+refs
}
function promptBox(){openPop('<header><h3>ساخت برنامه با هوش مصنوعی</h3>'+ic('x','closePop()')+'</header><p>پرامپت را در گفت‌وگو با هوش مصنوعی بفرست و به سؤال‌ها پاسخ بده. سپس کد JSON را کپی کن و در «ورود برنامه» بچسبان.</p>'+b('کپی پرامپت','D.copy(shortPrompt());closePop()','primary','copy')+b('ورود برنامه',"nav('transfer')",'soft'))}
function exportOne(i){let data=json(pack(state.plans[i]));openPop('<h3>خروجی برنامه</h3><textarea readonly dir="ltr" id="out"></textarea>'+b('ذخیرهٔ فایل JSON',"D.write(document.getElementById('out').value,'KURONYX-plan');closePop()",'primary','download')+b('کپی متن',"D.copy(document.getElementById('out').value);closePop()",'soft','copy')+cancel());$('#out').value=data}
function backup(){D.write(JSON.stringify({format:formatBackup,plans:state.plans.map(p=>({...pack(p),since:p.since,history:p.history}))}),'KURONYX-backup')}
function transfer(){show(head('ورود برنامه')+b('انتخاب فایل JSON','D.pick()','soft','upload')+'<p>یا متن خروجی را اینجا بچسبان.</p><textarea id="input" dir="ltr" placeholder="{ … }"></textarea><p id="error" class="danger break"></p>'+b('بررسی و پیش‌نمایش','preview()','primary')+b('پرامپت هوش مصنوعی','promptBox()','soft')+'<small>ورود پشتیبان، برنامه‌ها و سابقه‌ها را به فهرست فعلی اضافه می‌کند. تمرین نیمه‌کاره در پشتیبان نیست.</small>')}
function receive(text){nav('transfer');$('#input').value=text;preview()}
function need(ok,msg){if(!ok)throw Error(msg)}
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
function validateItem(x){need(x&&dict.has(x.id),'شناسهٔ حرکت نامعتبر است '+String(x?.id).slice(0,70));need(integer(x.sets,1,100),'تعداد ست باید بین ۱ تا ۱۰۰ باشد');need(['seconds','reps'].includes(x.unit),'واحد باید reps یا seconds باشد');need(integer(x.value,1,86400),'مقدار ست باید عدد صحیح مثبت تا ۸۶۴۰۰ باشد');need(integer(x.rest,0,86400),'استراحت باید بین ۰ تا ۸۶۴۰۰ ثانیه باشد');let y=ex(x.id,x.sets,x.value,x.unit,x.rest);if(x.targets){need(Array.isArray(x.targets)&&x.targets.length===x.sets&&x.targets.every(t=>integer(t,1,86400)),'یک عدد مثبت برای هر ست لازم است');y.targets=x.targets}for(let k of ['note','group'])if(typeof x[k]==='string')y[k]=x[k];return y}
function parsePlan(o,history){
 need(o?.format===format,'قالب مورد انتظار setnama/1 است');need(typeof o.name==='string'&&o.name.trim(),'نام برنامه درج نشده');need(Array.isArray(o.week)&&o.week.length===7,'هفته باید دقیقاً ۷ روز داشته باشد')
 let p=plan(o.name,o.week.map((a,i)=>{need(Array.isArray(a),'روز نامعتبر '+days[i]);return a.map((x,j)=>{try{return validateItem(x)}catch(e){throw Error(days[i]+'، حرکت '+fa(j+1)+' — '+e.message)}})}))
 if(o.times!==undefined){need(Array.isArray(o.times)&&o.times.length===7&&o.times.every(x=>typeof x==='string'&&(!x||/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(x))),'ساعت‌ها باید هفت مقدار خالی یا با فرمت 24 ساعته HH:MM باشند');p.times=o.times}
 need(validCycle(o),'تنظیمات پیشرفت هفتگی معتبر نیست');Object.assign(p,{duration:o.duration||1,inc:o.inc||0,sec:o.sec||0,since:history&&integer(o.since,1,Date.now())?o.since:Date.now()})
 if(history){need(Array.isArray(o.history),'سابقه نامعتبر است');p.history=o.history.map(h=>{need(integer(h.date,0,8640000000000000)&&integer(h.day,0,6)&&Array.isArray(h.logs)&&integer(h.planned,h.logs.length,1e9),'جلسهٔ نامعتبر');return {date:h.date,day:h.day,planned:h.planned,logs:h.logs.map(l=>{validateItem({...l,sets:1,rest:0});return {id:l.id,value:l.value,unit:l.unit,n:l.n,i:l.i}})}})}
 return p
}
function preview(){
 $('#error').textContent=''
 try{let o=JSON.parse($('#input').value.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));let all=o?.format===formatBackup;let a=all?o.plans:[o];need(Array.isArray(a)&&a.length,'فهرست خالی است');imported=a.map(x=>parsePlan(x,all))
 openPop('<h3>پیش‌نمایش ورود</h3>'+imported.map(p=>'<h3 class="break">'+esc(p.name)+'</h3>'+p.week.map((a,i)=>'<p><b>'+days[i]+'</b> '+(a.map(x=>dict.get(x.id).name+' ('+desc(x)+'، '+fa(x.rest)+' ثانیه استراحت)').join('، ')||'استراحت')+'</p>').join('')).join('')+b('افزودن به برنامه‌ها','accept()','primary')+cancel())
 }catch(e){$('#error').textContent=e instanceof SyntaxError?'JSON خوانده نشد. متن کامل را بدون توضیح اضافی وارد کن.':e.message}
}
function accept(){state.active=state.plans.length;state.plans=state.plans.concat(imported);save();D.refresh?.();nav('home');msg('برنامه اضافه شد')}
state.plans.forEach(p=>p.times??=Array(7).fill(''))
const intro=document.querySelector('#intro')
if(intro){
  const hideIntro=()=>intro.remove()
  intro.onclick=hideIntro
  window.addEventListener('load',()=>setTimeout(()=>{intro.classList.add('out');setTimeout(hideIntro,210)},1050),{once:true})
  setTimeout(hideIntro,2200)
}
setInterval(tick,250);save();home();if(transferStatus().active)monitorFiles()