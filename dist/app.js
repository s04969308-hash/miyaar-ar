import { audit, category, numberValue, applyFix } from './core.js'
import { messages, problems, examples } from './messages.js'
const $=id=>document.getElementById(id)
const icons={
 scan:'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3M7 12l3 3 7-7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 world:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M12 2.5q-8 9.5 0 19 8-9.5 0-19',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 type:'M4 7V4h16v3m-8-3v16m-4 0h8',code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 upload:'M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 flask:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
 copy:'M9 8h10a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H10a2 2 0 0 1-2-2V9ZM15 5V3H4a1 1 0 0 0-1 1v11h2',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M12 14v3',
 close:'M6 6l12 12M18 6 6 18',error:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 7v6m0 4v-.5',
 warn:'M10 4 2 18q-1 3 2 3h16q3 0 2-3L14 4q-2-3-4 0ZM12 10v4m0 3v.2'
}
function icon(k){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg')
 s.innerHTML='<path d="'+icons[k]+'"/>'
 for(const [a,v] of Object.entries({viewBox:'0 0 24 24',class:'icon',fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))s.setAttribute(a,v)
 return s
}
let en=false,mode='text',report=null,filter='all',limit=30,timer,reading=0
const t=s=>s.split('|')[+en]??s
const el=(tag,label='',cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=label;return n}
const btn=(label,action,cls='')=>{const n=el('button',label,cls);n.onclick=action;return n}
const toast=msg=>{$('toast').textContent=t(msg);$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2400)}
const sides=['source','target'],draft={text:['',''],json:['','']}
function count(){
 for(const id of sides)$(id+'Count').textContent=$(id).value.length+' '+t('حرف|characters')
}
function translate(){
 document.documentElement.dir=en?'ltr':'rtl'
 document.documentElement.lang=en?'en':'ar'
 document.title=t('مِعيار • مدقّق الترجمة العربية|Miyaar • Arabic translation checker')
 document.querySelectorAll('[data-t],[data-i]').forEach(n=>{
  n.replaceChildren()
  if(n.dataset.i)n.append(icon(n.dataset.i))
  if(n.dataset.t)n.append(el('span',t(n.dataset.t)))
 })
 document.querySelectorAll('[data-copy]').forEach(n=>n.ariaLabel=t('نسخ|Copy')+' '+t(n.dataset.copy==='target'?'الترجمة|translation':'الأصل|source'))
 $('close').ariaLabel=t('إغلاق|Close')
 $('help').ariaLabel=t('دليل الاستخدام|Guide')
 $('source').placeholder=mode==='text'?t('Paste original text, one line per message…|One message per line…'):'{"hello": "Hello {{name}}"}'
 $('target').placeholder=mode==='text'?t('اكتب أو الصق الترجمة هنا، كل عبارة في سطر…|Paste Arabic text, one message per line…'):'{"hello": "مرحبًا {{name}}"}'
 $('error').hidden=true;count()
 if(report)render()
}
function invalidate(){
 reading++;report=null;$('results').hidden=true;$('error').hidden=true;count()
}
function replace(pair){
 sides.forEach((id,i)=>{$(id).value=pair[i];$(id).scrollTop=0});invalidate()
}
function selectMode(next){
 if(next===mode)return
 draft[mode]=sides.map(id=>$(id).value)
 mode=next
 for(const tab of ['text','json']){
  $(tab).classList.toggle('selected',tab===mode);$(tab).setAttribute('aria-pressed',tab===mode)
 }
 for(const id of sides)$(id).classList.toggle('code',mode==='json')
 $('target').dir=mode==='json'?'ltr':'rtl'
 replace(draft[mode]);translate()
}
function showError(e){
 const side=e.side==='target'?t('الترجمة العربية|Arabic translation'):t('النص الأصلي|Original')
 $('error').textContent=(e.side?side+' — ':'')+t(problems[e.code]||problems.read)+(e.line?' · '+t('السطر |Line ')+e.line:'')
 $('error').hidden=false
}
function run(scroll=true){
 invalidate()
 try{
  report=audit({source:$('source').value,target:$('target').value,mode})
  filter='all';limit=30;render()
  if(scroll)$('results').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }catch(e){showError(e)}
}
const locate=key=>{
 const n=$('target'),v=n.value
 let start=0,end=v.length
 if(mode==='text'){
   start=v.split('\n').slice(0,+key-1).reduce((a,x)=>a+x.length+1,0)
   end=v.indexOf('\n',start);if(end<0)end=v.length
 }else{
   const name=key.split('/').at(-1).replaceAll('~1','/').replaceAll('~0','~')
   const quoted=JSON.stringify(name)
   start=v.indexOf(quoted)
   if(start<0||v.indexOf(quoted,start+quoted.length)>-1){start=0;end=0;toast('استخدم المسار الظاهر في التقرير لتحديد الموضع|Use the path in the report to find this value')}
   else end=start+quoted.length
 }
 n.focus();n.setSelectionRange(start,end);n.scrollTop=Math.max(0,(v.slice(0,start).split('\n').length-2)*parseFloat(getComputedStyle(n).lineHeight))
 n.scrollIntoView({block:'center'})
}
function render(){
 const r=report,stats=$('stats'),list=$('list')
 $('results').hidden=false;stats.replaceChildren();list.replaceChildren()
 for(const [kind,num,name] of [['all',r.issues.length,'الكل|All'],['error',r.errors,'أخطاء|Errors'],['warn',r.warnings,'ملاحظات|Notes']]){
  const b=btn(t(name)+'  '+num,()=>{filter=kind;limit=30;render()},kind+(filter===kind?' on':''))
  b.setAttribute('aria-pressed',kind===filter);stats.append(b)
 }
 stats.append(el('span',t('العناصر المفحوصة |Entries checked ')+r.checked+(r.paired?'':t(' · بدون أصل| · No source'))))
 const items=r.issues.filter(i=>filter==='all'||i.severity===filter)
 $('more').hidden=items.length<=limit
 if(!items.length)list.append(el('div',r.issues.length?t('لا توجد نتائج بهذا التصنيف|No results for this filter'):t('لم نجد مشاكل ضمن القواعد المفحوصة. راجع المعنى والسياق يدويًا.|No issues under these rules. Review meaning and context manually.'),'pass'))
 for(const item of items.slice(0,limit)){
  const {code,severity,key,detail,fix}=item
  const row=el('article','','issue'),top=el('div','','rowtop'),badge=el('span','',severity==='error'?'bad':'caution')
  badge.append(icon(severity));badge.ariaLabel=t(severity==='error'?'خطأ|Error':'ملاحظة|Note')
  const path=el('code',mode==='json'?key:t('السطر |Line ')+key);path.dir=mode==='json'?'ltr':'auto'
  top.append(badge,el('b',t(messages[code][0])),path)
  row.append(top,el('p',t(messages[code][1])))
  const foot=el('div','','rowfoot')
  if(detail){const info=el('span',detail,'detail');info.dir=code==='noun'?'rtl':'ltr';foot.append(info)}
  if(fix)foot.append(btn(t('تطبيق الترقيم|Apply punctuation'),()=>{
   $('target').value=applyFix($('target').value,mode,item);run(false);toast('تم التعديل وإعادة الفحص|Updated and rechecked')
  }))
  foot.append(btn(t('مراجعة النص|Review text'),()=>locate(key)));row.append(foot);list.append(row)
 }
}
function save(data,name){
 const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function dialog(title){
 $('title').textContent=t(title);$('content').replaceChildren();$('popup').showModal();return $('content')
}
$('help').onclick=()=>{
 const c=dialog('دليل الاستخدام|How it works')
 for(const [h,s] of [
 ['النص المباشر|Plain text','ضع كل عبارة في سطر يقابله نفس السطر في الأصل، أو افحص العربي وحده. المثال الأول يحتوي على خطأ وملاحظتين.|Use one message per line, aligned with the source, or check Arabic alone. The first sample has one error and two notes.'],
 ['ملفات JSON|JSON files','استورد ملف UTF-8 أو الصقه. ندعم الكائنات المتداخلة وفهارس المصفوفات وصيغ i18next v4. حجم الملف الأقصى ٥١٢ كيلوبايت و٥٠٠٠ قيمة.|Paste or import UTF-8 files. Supports nested keys, array indices and i18next v4 plurals. Up to 512 KB and 5000 entries per file.'],
 ['دقة النتائج|Understanding results','الأخطاء تخص البنية والمتغيّرات المتوقعة. الملاحظات احتمالات تحتاج مراجعتك، مثل أسماء المنتجات وصيغ العدد لتسعة أسماء شائعة. لا نقيس جودة المعنى ولا ندعم تراكيب ICU المركّبة.|Errors flag structure or expected placeholders. Notes require review, including product names and nine common counted nouns. Semantic quality and complex ICU syntax are out of scope.'],
 ['التقرير|Report','نزّل تقرير JSON من النتائج. يحتوي المسارات وبعض المقتطفات، فراجعه قبل مشاركته. تعديلات الترقيم تغيّر النص في المحرّر فقط.|Download JSON results. Reports may contain excerpts and keys. Review before sharing. Punctuation changes only affect the editor.']
 ])c.append(el('h3',t(h)),el('p',t(s)))
}
$('about').onclick=()=>{
 const c=dialog('الخصوصية والمصدر|Privacy & source')
 c.append(el('p',t('تُفحص الملفات والنصوص في متصفحك فقط. لا يرفع المدقّق المدخلات ولا يخزّنها على خادم. لا توجد أدوات تحليلات أو خدمات ذكاء اصطناعي. قد يسجّل المضيف طلبات تحميل الموقع.|Checks run locally in your browser. The checker never uploads your input. No analytics or AI services. The host may log site requests.')))
 const a=el('a',t('تنزيل الكود والاختبارات · MIT|Download source & tests · MIT'));a.href='https://github.com/s04969308-hash/miyaar-ar/archive/refs/heads/main.zip';a.download='miyaar-ar.zip';c.append(a)
}
$('numbers').onclick=()=>{
 const c=dialog('معاينة صيغ العدد|Arabic plural explorer')
 c.append(el('p',t('اختر اسمًا وجرّب عددًا صحيحًا لمعاينة فئة الجمع في i18next.|Select a noun and try a whole number to see its i18next category.')))
 const box=el('div','','numctrl'),input=el('input'),select=el('select'),out=el('output'),choices=el('div','','choices')
 input.inputMode='numeric';input.value='2';input.ariaLabel=t('العدد|Number');select.ariaLabel=t('الاسم|Noun')
 const words=[['رسالة','رسالتان','رسائل','رسالة واحدة'],['ملف','ملفان','ملفات','ملف واحد'],['صورة','صورتان','صور','صورة واحدة']]
 for(const data of words)select.append(el('option',data[0]))
 function draw(){
  if(!/^[0-9٠-٩۰-۹]{1,9}$/.test(input.value.trim())){out.textContent=t('أدخل عددًا من ٠ إلى ٩٩٩٩٩٩٩٩٩|Enter 0–999999999');return}
  const n=numberValue(input.value.trim()),f=category(n),w=words[select.selectedIndex]
  out.dir='rtl';out.textContent=({zero:'لا توجد '+w[2],one:w[3],two:w[1],few:n+' '+w[2]})[f]||n+' '+w[0]
  out.textContent+='\n_'+f
 }
 for(const n of [0,1,2,3,10,11,99,100,102,103])choices.append(btn(String(n),()=>{input.value=n;draw()}))
 input.oninput=select.onchange=draw;box.append(select,input);c.append(box,choices,out);draw()
}
$('close').onclick=()=>$('popup').close()
$('popup').onclick=e=>{if(e.target===$('popup')&&e.target!==document.elementFromPoint(e.clientX,e.clientY)?.closest('#content')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}}
$('lang').onclick=()=>{en=!en;translate()}
$('home').onclick=()=>{$('target').focus()}
$('check').onclick=()=>run()
$('more').onclick=()=>{limit+=30;render()}
$('export').onclick=()=>save({...report,issues:report.issues.map(i=>({...i,message:t(messages[i.code][0]),guide:t(messages[i.code][1])}))},'miyaar-report.json')
$('clear').onclick=()=>{replace(['','']);$('target').focus()}
$('sample').onclick=()=>{
 if(sides.some((id,i)=>$(id).value&&$(id).value!==examples[mode][i])&&!confirm(t('استبدال النص الحالي بالمثال؟|Replace your draft with the example?')))return
 replace(examples[mode]);run()
}
for(const m of ['text','json'])$(m).onclick=()=>selectMode(m)
for(const id of sides){
 $(id).oninput=invalidate
 document.querySelector('[data-copy="'+id+'"]').onclick=async()=>{
  if(!$(id).value)return
  try{await navigator.clipboard.writeText($(id).value);toast('تم النسخ|Copied')}
  catch{$(id).select();toast('حدّد نسخ من القائمة|Use Copy in the selection menu')}
 }
 const field=$(id+'Box')
 field.ondragover=e=>e.preventDefault()
 field.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0],id)}
 document.querySelector('[data-import="'+id+'"]').onclick=()=>{
  $('file').accept=mode==='json'?'.json,application/json,text/plain':'.txt,.json,text/plain,application/json'
  $('file').value='';$('file').onchange=()=>load($('file').files[0],id);$('file').click()
 }
}
async function load(file,id){
 if(!file)return
 const ticket=++reading
 try{
  if(file.size>524288)throw {code:'large'}
  const value=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
  if(ticket!==reading)return
  $(id).value=value;invalidate();toast('تم الاستيراد|Imported')
 }catch(e){if(ticket===reading)showError({code:e.code,side:id})}
}
$('text').setAttribute('aria-pressed',true);$('json').setAttribute('aria-pressed',false)
translate();replace(examples.text);run(false)

