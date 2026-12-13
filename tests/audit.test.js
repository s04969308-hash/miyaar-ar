import {test} from 'node:test'
import assert from 'node:assert/strict'
import {audit,category,applyFix,forms} from '../dist/core.js'
import {examples,messages} from '../dist/messages.js'
import {spawnSync} from 'node:child_process'
const json=(a,b)=>audit({mode:'json',source:JSON.stringify(a),target:JSON.stringify(b)})
const codes=r=>r.issues.map(i=>i.code)
const raw=target=>audit({mode:'json',target})
for(const [source,target,expected] of [
 ['Hi {{user}}','أهلا {{ user }}',[]],['Hello {{user}}','أهلا',['missingVar']],
 ['Hello {{x}}','مرحبًا {{y}}',['missingVar','extraVar']],
 ['{{a}} {{a}}','{{a}}',['missingVar']],['%s %d','%d %s',['order']],
 ['%2$s %1$d','%1$d %2$s',[]],['hi','\u200b',['empty']],
 ['hi','Save changes',['latin']],['Hi','Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©',['encoding']],
 ['<b>Hi</b>','أهلا',['tags']],['a','مرحبا ?',['punct']],
 ['hi','{{user}',['braces']],['a','تجربة\u202e',['direction']],
 ['a','تجربة\u200b',['hidden']],['9 USD','٨ دولار',['numbers']],
 ['9 USD','۹ دولار',[]],['2 files','ملفان',[]],['one\ntwo','أول',['missing']],
 ['a','مرحبًا\uFFFD',['encoding']],['','https://example.org',[]],['Hi','UAE',[]],
 ['Hello {{name, uppercase}}','أهلا {{name}}',[]],['50%%','٥٠%%',[]],
 ['new','<a href="https://example.com">أهلا</a>',['tags']]
])test('text '+JSON.stringify([source,target]),()=>assert.deepEqual(codes(audit({source,target})),expected))
for(const [txt,code] of [['{"a":1,"\\u0061":2}','duplicate'],['{"a":','invalid'],['[]','object'],['{}','blank'],['null','object'],['','blank'],['{"a":'+'['.repeat(40)+'4'+']'.repeat(40)+'}','deep'],['م'.repeat(270000),'large']]){
 test('reject '+code+' '+txt.slice(0,14),()=>assert.throws(()=>raw(txt),{code}))
}
test('nested keys and array indices',()=>assert.deepEqual(json({a:{q:['done','next']}},{a:{q:['تم']}}).issues.map(i=>i.key),['/a/q/1']))
test('special pointer tokens',()=>assert.equal(json({'a/b~c':'a'},{}).issues[0].key,'/a~1b~0c'))
test('escaped quotes',()=>assert.deepEqual(codes(raw('{"a\\"":"أ","k":{"a\\"":"ب"}}')),[]))
test('values',()=>assert.deepEqual(codes(json({a:'a'},{a:null,b:'آخر'})),['type','extra']))
test('UTF8 BOM',()=>assert.equal(raw('\ufeff{"a":"موافق"}').checked,1))
test('plural sets',()=>assert.deepEqual(codes(json({key_one:'item',key_other:'items'},{key_one:'عنصر'})),['plural']))
test('ordinary suffix',()=>assert.equal(raw('{"step_one":"الأولى"}').issues.length,0))
test('JSON punctuation edit',()=>assert.deepEqual(JSON.parse(applyFix('{"x":{"a/b":"أين?"}}','json',raw('{"x":{"a/b":"أين?"}}').issues[0])),{x:{'a/b':'أين؟'}}))
test('text edit',()=>assert.equal(applyFix('مرحبا\nكيف حالك ?','text',audit({target:'مرحبا\nكيف حالك ?'}).issues[0]),'مرحبا\nكيف حالك؟'))
test('example',()=>assert.deepEqual(codes(audit({source:examples.text[0],target:examples.text[1]})),['missingVar','noun','latin']))
test('example JSON',()=>assert.deepEqual(codes(raw(examples.json[1])),['empty','plural']))
test('all supported forms',()=>assert.deepEqual(forms,['zero','one','two','few','many','other']))
test('all messages',()=>assert.equal(Object.keys(messages).length,17))
for(const [name,status] of [['ar',0],['ar-broken',1],['missing',2]])test('CLI '+name,()=>assert.equal(spawnSync(process.execPath,['cli.js','examples/en.json','examples/'+name+'.json']).status,status))
// Explicit expected boundaries, independent of the internationalization runtime.
for(let i=0;i<205;i++){
 const expected=i===0?'zero':i===1?'one':i===2?'two':i%100>=11?'many':i%100>=3?'few':'other'
 test('cardinal '+i,()=>assert.equal(category(i),expected))
}
for(const [one,two,few] of [['ملف','ملفان','ملفات'],['رسالة','رسالتان','رسائل'],['طلب','طلبان','طلبات'],['صورة','صورتان','صور'],['عنصر','عنصران','عناصر'],['إشعار','إشعاران','إشعارات'],['تعليق','تعليقان','تعليقات'],['صفحة','صفحتان','صفحات'],['محاولة','محاولتان','محاولات']]){
 for(const [n,valid,invalid] of [['1',one,few],['٢',two,few],['۳',few,one],['١٠',few,one],['11',one,few],['٩٩',one,few],['100',one,few],['101',one,few],['١٠٢',one,few],['103',few,one],['110',few,one],['111',one,few]]){
  for(const [word,want] of [[valid,[]],[invalid,['noun']]])test(n+' '+word,()=>assert.deepEqual(codes(audit({target:'لديك '+n+' '+word})),want))
 }
}
for(const name of ['name','user.name','user_id','key','amount','id','x','code','total','user','product']){
 for(const token of ['{{'+name+'}}','{'+name+'}','$'+'{'+name+'}','%('+name+')s']){
  test('keep '+token,()=>assert.deepEqual(codes(json({a:'Hello '+token},{a:token+' أهلا'})),[]))
  test('omit '+token,()=>assert.deepEqual(codes(json({a:'Hello '+token},{a:'أهلا'})),['missingVar']))
 }
}
