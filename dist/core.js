// Miyaar — deterministic checks. No DOM, network or storage.
export const forms = ['zero','one','two','few','many','other']
const rule = new Intl.PluralRules('ar')
export const category = n => rule.select(n)
const plural = /^(.+)_(zero|one|two|few|many|other)$/
const meaningful = s => s.replace(/[\s\u200b-\u200f\u061c\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu,'')
const tokens = /\{\{\s*(?:-\s*)?[\w.\u0621-\u064a-]+(?:\s*,[^{}]+)?\s*\}\}|\$\{[\w.]+\}|\{[\w.]+\}|%(?:[0-9]+\$)?[sdif]|%\([A-Za-z_][\w.]*\)[sdif]|%%/gu
const variables = s => (s.match(tokens)||[]).filter(t=>t!=='%%').map(t=>t.replace(/\s/g,'').replace(/,[^{}]*\}\}$/,'}}'))
function minus(a,b){
  const counts = new Map()
  for (const k of b) counts.set(k,(counts.get(k)||0)+1)
  return a.filter(k=>{if (!counts.get(k)) return true;counts.set(k,counts.get(k)-1);return false})
}
export function numberValue(s) {
  return Number(s.replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)&15))
}
const nouns = [
  ['رسالة','رسالتان','رسائل'],['ملف','ملفان','ملفات'],['عنصر','عنصران','عناصر'],
  ['طلب','طلبان','طلبات'],['تعليق','تعليقان','تعليقات'],['إشعار','إشعاران','إشعارات'],
  ['صورة','صورتان','صور'],['صفحة','صفحتان','صفحات'],['محاولة','محاولتان','محاولات']
]
const arabicLetter=/[\u0621-\u063a\u0641-\u064a\u066e-\u066f\u0671-\u06d3]/u
function checkLine(src,ar,add,form){
  if (!meaningful(ar)) { if(src===undefined || meaningful(src)) add('empty','error');return }
  if (ar.includes('\ufffd')||/(?:[ØÙÃÂ][\u0080-\u00bf\u0152\u0153\u0178\u0192\u20ac\u2010-\u203a]){2}/u.test(ar)) add('encoding')
  const bare=ar.replace(tokens,' ').replace(/https?:\/\/\S+|\b[\w.+-]{1,128}@[\w.-]+|<[^<>]*>/gi,' ')
  if (!arabicLetter.test(bare)&&/[a-z]{3,}/i.test(bare)&&!/^([A-Z0-9_ -]{1,10})$/.test(bare.trim())) add('latin')
  if (/[\u202a-\u202e]/u.test(ar)) add('direction')
  if (/[\u200b\ufeff]/u.test(ar)) add('hidden')
  const malformed=(/\{\{|\}\}/.test(ar.replace(tokens,'')) || /\{\{[^{}]*\}(?!\})|(?:^|[^{])\{[^{}]*\}\}/u.test(ar))
  if(malformed) add('braces')
  if(src!==undefined){
    const a=variables(src), b=variables(ar)
    // Arabic zero, singular and dual often intentionally omit the number.
    const missing=minus(a,b).filter(t=>!(form && ['zero','one','two'].includes(form)&&t==='{{count}}'))
    const extra=minus(b,a)
    if(missing.length) add('missingVar','error',missing.join(' · '))
    if(extra.length&&!malformed) add('extraVar','warn',extra.join(' · '))
    if(!missing.length&&!extra.length&&a.filter(t=>/^%[sdif]$/.test(t)).join()!==b.filter(t=>/^%[sdif]$/.test(t)).join()) add('order','error')
    const tags=s=>(s.match(/<\/?[a-z\d][^<>]*>/gi)||[]).map(s=>s.split(/\s/)[0].replace(/\/?>$/,''))
    if(minus(tags(src),tags(ar)).length||minus(tags(ar),tags(src)).length) add('tags')
    const numbers=s=>(s.replace(tokens,'').match(/[0-9٠-٩۰-۹]+/g)||[]).map(v=>v.replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)&15))
    const n=numbers(src), m=numbers(ar)
    const omitted=minus(n,m)
    const dual=omitted.length===1&&omitted[0]==='2'&&nouns.some(([,word])=>ar.includes(word)||ar.includes(word.slice(0,-2)+'ين'))
    if(!form&&!dual&&omitted.length) add('numbers','warn',n.join(' · '))
  }
  for(const match of bare.matchAll(/(?:^|[\s(])([0-9٠-٩۰-۹]{1,9})\s+([\u0621-\u064a]+)(?=$|[\s.!،؟:,])/gu)){
    const [ ,digits,word]=match, f=category(numberValue(digits))
    const group=nouns.find(row=>row.includes(word))
    if(!group||f==='zero')continue
    const desired=group[f==='two'?1:f==='few'?2:0]
    if(desired!==word){add('noun','warn',digits+' '+word+' ← '+(f==='two'?'':digits+' ')+desired);break}
  }
  const clean=ar.replace(/([\u0621-\u064a])[ \t]*([?,])/g,(_,c,p)=>c+(p==='?'?'؟':'،')).replace(/([\u0621-\u064a]) +([،؛؟!])/g,'$1$2')
  if(clean!==ar) add('punct','warn','',/https?:|<[^>]+>/.test(ar)?undefined:clean)
}
function fail(code,side,line){throw Object.assign(new Error(code),{code,side,line})}
function parse(input,side){
  let root
  try{root=JSON.parse(input)}catch(e){
    const line=Number(e.message.match(/line (\d+)/i)?.[1])
    fail('invalid',side,line||null)
  }
  if(!root||typeof root!=='object'||Array.isArray(root))fail('object',side)
  // JSON.parse alone silently keeps only the last value for repeated keys.
  const stack=[]
  for(const item of input.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\]]/g)){
    const t=item[0]
    if(t==='{'||t==='[')stack.push(new Set())
    else if(t==='}'||t===']')stack.pop()
    else if(/^\s*:/.test(input.slice(item.index+t.length))){
      const key=JSON.parse(t),seen=stack.at(-1)
      if(seen.has(key))fail('duplicate',side,input.slice(0,item.index).split('\n').length)
      seen.add(key)
    }
    if(stack.length>32)fail('deep',side)
  }
  const map=new Map()
  function walk(v,path){
    if(v!==null&&typeof v==='object'){
      for(const [k,x] of Object.entries(v))walk(x,path+'/'+k.replaceAll('~','~0').replaceAll('/','~1'))
    }else{
      if(map.size>=5000)fail('large',side)
      map.set(path,v)
    }
  }
  walk(root,'')
  return map
}
export function audit({source='',target='',mode='text'}={}){
  if(!['text','json'].includes(mode))fail('mode')
  if(typeof source!=='string'||typeof target!=='string')fail('invalid')
  if([source,target].some(v=>v.length>524288||new TextEncoder().encode(v).length>524288))fail('large')
  const json=mode==='json'
  source=source.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n')
  target=target.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n')
  const paired=!!source.trim()
  if(!target.trim()&&(json||!paired))fail('blank','target')
  function read(s,side){
    if(json)return parse(s,side)
    const rows=s.replace(/\n$/,'').split('\n')
    if(rows.length>5000)fail('large',side)
    return new Map(rows.map((v,i)=>[String(i+1),v]))
  }
  const a=paired?read(source,'source'):new Map(), b=read(target,'target')
  const issues=[], keys=new Set([...a.keys(),...b.keys()]), groups=new Map()
  for(const k of keys){
    if(k.length>2048) fail('large')
    const match=json&&k.match(plural)
    if(match){
      if(!groups.has(match[1])) groups.set(match[1],new Set())
      groups.get(match[1]).add(match[2])
    }
  }
  // A single "_one" can be an ordinary ID. Only infer groups from multiple suffixes or count.
  for(const [base,set] of groups){
    const k=base+'_'+[...set][0]
    if(set.size<2&&![a.get(k),b.get(k)].some(s=>typeof s==='string'&&/\{\{\s*count\s*\}\}/.test(s))) groups.delete(base)
  }
  let checked=0
  function push(key,code,severity='warn',detail='',fix){
    issues.push({key,code,severity,detail,...(fix===undefined?{}:{fix})})
  }
  for(const [base] of groups){
    const absent=forms.filter(f=>!b.has(base+'_'+f))
    if(absent.length)push(base,'plural','warn',absent.join(' · '))
  }
  for(const k of keys){
    const add=(...args)=>push(k,...args)
    const m=json&&k.match(plural),base=m&&groups.has(m[1])?m[1]:null
    const src=a.has(k)?a.get(k):base?(a.get(base+'_other')??a.get(base+'_one')):undefined
    const ar=b.get(k)
    if(!json&&!src?.trim()&&!ar?.trim())continue
    if(!b.has(k)&&base&&forms.some(f=>b.has(base+'_'+f)))continue
    checked++
    if(!b.has(k)){add('missing','error');continue}
    if(typeof ar!=='string'||(src!==undefined&&typeof src!=='string')){add('type');continue}
    if(json&&paired&&src===undefined)add('extra')
    checkLine(src,ar,add,base?m[2]:null)
  }
  if(!checked&&!issues.length)fail('blank','target')
  issues.sort((x,y)=>Number(y.severity==='error')-Number(x.severity==='error'))
  const errors=issues.filter(i=>i.severity==='error').length
  return {version:'0.1.0',mode,paired,checked,errors,warnings:issues.length-errors,issues}
}
export function applyFix(text,mode,{key,fix}){
  if(typeof fix!=='string')throw Error('no fix')
  if(mode==='text'){
    const lines=text.split('\n');lines[Number(key)-1]=fix;return lines.join('\n')
  }
  const data=JSON.parse(text.replace(/^\ufeff/,''))
  const path=key.slice(1).split('/').map(s=>s.replaceAll('~1','/').replaceAll('~0','~'))
  const leaf=path.pop()
  const parent=path.reduce((v,k)=>{if(!Object.hasOwn(v,k))throw Error('path'); return v[k]},data)
  if(!Object.hasOwn(parent,leaf))throw Error('leaf')
  parent[leaf]=fix
  return JSON.stringify(data,null,2)
}
