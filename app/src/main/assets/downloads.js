const localIds=()=>new Set((window.Device?.localMedia?.()||'').split(',').filter(Boolean))
let cached=localIds(), progressTimer, transferLabel='',removing=false,downloadError='',bankType='',gearFilter='',offlineOnly=false
const fileSize=n=>n>=1048576?(n/1048576).toLocaleString('fa-IR',{maximumFractionDigits:1})+' مگابایت':fa(Math.ceil(n/1024))+' کیلوبایت'
const sizeOf=ids=>fileSize(ids.reduce((s,id)=>s+mediaSizes[id],0))
const missing=ids=>ids.filter(id=>!cached.has(id))
function scopeIds(scope){
 if(scope.startsWith('one:'))return [scope.slice(4)]
 if(scope==='plan'||scope==='day'){
  let slots=scope==='plan'?P().week.flat().concat(S()?.items||[]):P().week[day]
  return [...new Set(slots.map(x=>x.id))]
 }
 return db.filter(e=>scope==='all'||scope===e.bank).map(e=>e.id)
}
function levelLabel(e){return e.equipment||'سطح '+fa(e.level)}
function media(e,big=false){
 const id=e.id
 const body=cached.has(id)?'<img alt="" loading="'+(big?'eager':'lazy')+'" src="https://offline.invalid/'+id+'" class="'+(big?'demo':'')+'">':big?
  b('دانلود تصویر حرکت · '+fileSize(mediaSizes[id]),"requestFiles('one:"+id+"')",'soft getOne','download'):'<span class="noImage">'+icons.download+'</span>'
 return '<span class="mediaSlot" data-id="'+id+'" data-big="'+Number(big)+'">'+body+'</span>'
}
function planLink(){
 const left=missing(scopeIds('plan'))
 return left.length?b('دانلود تصاویر برنامه · '+sizeOf(left),"requestFiles('plan')",'planDownload','download'):''
}
function transferStatus(){
 const [active,n,total,problem]=(D.mediaProgress?.()||'0,0,0,').split(',')
 return {active:active==='1',n:+n,total:+total,problem}
}
function progressBar(){
 const s=transferStatus()
 if(!s.active||page!=='downloads')return ''
 return '<div class="job"><div class="spread"><b>'+esc(transferLabel||'رسانه‌ها')+'</b><span>'+fa(s.n)+' از '+fa(s.total)+'</span>'+(removing?'':b('توقف','D.stopMedia()','blue'))+'</div><progress max="'+s.total+'" value="'+s.n+'"></progress></div>'
}
function requestFiles(scope,remove=false){
 if(!remove&&!D.mediaBase?.())return msg("منبع تصاویر برای این نسخه تنظیم نشده است.")
 if(transferStatus().active)return msg('ابتدا دانلود جاری را تمام یا متوقف کن.')
 const ids=scopeIds(scope),batch=remove?ids.filter(i=>cached.has(i)):missing(ids)
 if(!batch.length)return
 const label=scope.startsWith('one:')?dict.get(batch[0]).name:({plan:'برنامهٔ فعال',day:'تمرین روز',gym:'بدنسازی',cal:'کلیستنیکس',...kinds,all:'همهٔ بانک‌ها'})[scope]
 const confirmText=remove?'حذف از گوشی':'دانلود'
 const content='<h3>'+confirmText+' · '+esc(label)+'</h3><p>'+fa(batch.length)+' تصویر، '+sizeOf(batch)+'</p><p class="mut">'+(remove?'تصاویر این بانک از گوشی پاک می‌شوند. برنامه‌ها و سابقه باقی می‌مانند.':'فقط تصویرهایی که روی گوشی نیستند از منبع هر بانک دریافت می‌شوند. بعد از دریافت، آفلاین در دسترس‌اند.')+'</p>'
 const restore=pop.open?pop.innerHTML:null,finish=()=>{if(restore){pop.innerHTML=restore;pop.scrollTop=0}else closePop()}
 openPop(content+b(confirmText,'','primary','')+b('انصراف','','soft'))
 const buttons=pop.querySelectorAll('button')
 buttons[1].onclick=finish
 buttons[0].onclick=()=>{
  finish()
  let err=D.transferMedia?.(batch.join(','),remove)
  if(err!==''){downloadError=err==='space'?'فضای ذخیره‌سازی کافی نیست.':err==='busy'?'یک دانلود در جریان است.':'دانلود در نسخهٔ اندروید در دسترس است.';paintStatus(downloadError);return}
  removing=remove;transferLabel=label;downloadError='';monitorFiles()
 }
}
function paintStatus(error=''){
 let dot=$('#downDot'),active=transferStatus().active&&page!=='downloads'
 if(dot&&!active)dot.remove()
 if(active&&!dot){
  dot=document.createElement('button');dot.id='downDot';dot.setAttribute('aria-label','وضعیت دانلود');dot.innerHTML=icons.download
  dot.onclick=()=>{if(page==='bank'||page==='home'||page==='settings')downloads();else msg(transferLabel+' · '+fa(transferStatus().n)+' از '+fa(transferStatus().total))}
  ;(root.querySelector('header')||document.body).append(dot)
 }
 const html=progressBar()||(error?'<p role="alert" class="danger">'+esc(error)+'</p>':'')
 for(const el of document.querySelectorAll('.fileStatus'))el.innerHTML=html
 if(error&&!document.querySelector('.fileStatus'))msg(error)
}
function syncFiles(){
 const before=cached
 cached=localIds()
 for(const el of document.querySelectorAll('.mediaSlot')){
  const id=el.dataset.id
  if(before.has(id)!==cached.has(id))el.outerHTML=media(dict.get(id),el.dataset.big==='1')
 }
 if($('#planLink'))$('#planLink').innerHTML=planLink()
}
function monitorFiles(){
 clearTimeout(progressTimer)
 const status=transferStatus()
 syncFiles()
 if(status.active){paintStatus();progressTimer=setTimeout(monitorFiles,650);return}
 downloadError=({network:'دریافت بعضی فایل‌ها انجام نشد. اینترنت و فضای گوشی را بررسی و دوباره دانلود کن.',hash:'یک فایل با نسخهٔ فهرست همخوانی نداشت. دوباره تلاش کن.',paused:'دانلود متوقف شد. فایل‌های کامل حفظ شدند.',delete:'حذف بعضی فایل‌ها انجام نشد.'})[status.problem]||''
 if(page==='downloads')renderPackages()
 if(page==='bank'&&offlineOnly)filterList()
 paintStatus(downloadError)
 if(!downloadError)msg(removing?'تصاویر از گوشی پاک شدند':'تصاویر برای استفادهٔ آفلاین آماده‌اند')
}
let downloadOrigin='home'
function downloads(){
 downloadOrigin=page
 page='downloads'
 show(head('دانلود تصاویر')+'<div class="fileStatus">'+progressBar()+'</div><div id="packages"></div><small>هر فایل فقط در بانک اصلی خودش شمرده می‌شود. نام و راهنمای حرکت‌ها همیشه روی گوشی است. تماشای یوتیوب به اینترنت نیاز دارد.</small><p class="mut">گیف‌های جدید و بدنسازی و بخشی از کلیستنیکس · ExerciseDB / AscendAPI</p>')
 renderPackages()
 if(downloadError)paintStatus(downloadError)
}
function renderPackages(){
 $('#packages').innerHTML=[['plan','برنامهٔ فعال'],...Object.entries(kinds)].map(([key,title])=>{
  const all=scopeIds(key),left=missing(all),saved=all.filter(id=>cached.has(id))
  return '<section class="pack"><div class="spread"><h3>'+title+'</h3><small>'+fa(all.length)+' حرکت</small></div>'+
   (key==='plan'?'<div class="break mut">'+esc(P().name)+'</div>':'')+
   (all.length?'<progress max="'+all.length+'" value="'+saved.length+'"></progress><small>'+fa(saved.length)+' ذخیره شده · '+sizeOf(saved)+'</small>'+(left.length?b('دانلود '+fa(left.length)+' تصویر · '+sizeOf(left),"requestFiles('"+key+"')",key==='plan'?'primary':'soft','download'):'<b class="block blue">آمادهٔ استفادهٔ آفلاین</b>')+(key!=='plan'&&saved.length?b('حذف تصاویر این بانک',"requestFiles('"+key+"',true)",'danger mini'):''):'<p>هنوز حرکتی در این برنامه نیست.</p>')+'</section>'
 }).join('')
}
