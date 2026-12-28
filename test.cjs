const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const script=html.split('<script>')[1].split('</script>')[0];
function element(){return {classList:{toggle(){}},setAttribute(k,v){this[k]=v},scrollIntoView(){},style:{},children:[],replaceChildren(){this.children=[]},append(...nodes){this.children.push(...nodes)}}}
async function test(offline){
const controls=[...html.matchAll(/<button data-key="(.*?)"/g)].map(m=>Object.assign(element(),{dataset:{key:m[1]}}));
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(m=>[m[1],element()]));
ids.choices.querySelector = selector => controls.find(c=>selector==='[data-key="'+c.dataset.key+'"]');
const location=new URL('https://portfolio.test/?lang=en#crm');
function navigate(a,b,u){location.href=new URL(u,location).href}
const flags=new Set();
const document={getElementById:id=>ids[id],documentElement:{
 hasAttribute:key=>flags.has(key),
 toggleAttribute(key){if(flags.has(key))flags.delete(key);else flags.add(key)}
},querySelectorAll:()=>controls,querySelector:element,createElement:element};
vm.runInNewContext(script,{document,window:{},location,URL,history:{pushState:navigate,replaceState:navigate},fetch:async()=>{
if(offline)throw Error('offline');
return {ok:true,json:()=>[{name:'ok'},{private:true,name:'hidden'},{name:'fork',fork:true},{name:'invalid/name'}]}}});
assert.match(ids.question.textContent,/opening/);
ids.motion.onclick();
assert.equal(ids.motion['aria-label'],'Play animation');
ids.motion.onclick();
assert.equal(ids.motion['aria-label'],'Pause animation');
ids.lang.onclick();
for(const [i,word] of ['tráfego','matrículas','vaga','corretor','carteiras'].entries()){
controls[i].onclick();assert.ok(ids.question.textContent.includes(word));assert.equal(controls[i]['aria-pressed'],true)}
const samples=[
 [/404 Not Found/,/Connection refused/,/200 OK/],
 [/DesiredCapacity: "1"/,/DesiredCapacity: "4"/,/DesiredCapacity: "7"/],
 [/newsletter/,/login_required/,/DEMO-8/],
 [/quartos/,/Talvez/,/corretor/],
 [/A\/42/,/B\/42/,/403/]
];
for(const [i,control] of controls.entries()){
 control.onclick();
 assert.equal(ids.repository.href,'https://github.com/CleitonSaturninoDosSantos/'+["aws-cloud-labs","aws-enrollment-platform","career-crm-automation","inplanta-ai-sdr","kadmus-crm-saas"][i]);
 for(const [j,pattern] of samples[i].entries()){
  ids['choice'+j].onclick();
  assert.match(ids.trace.textContent,pattern);
  const original=ids.reason.textContent;
  assert.ok(original.length>32);
  ids.lang.onclick();
  assert.notEqual(ids.reason.textContent,original);
  assert.match(ids.trace.textContent,pattern);
  ids.lang.onclick();
  assert.equal(ids.reason.textContent,original);
 }
}
controls[1].onclick();assert.match(ids.reason.textContent,/Acima do máximo/);
ids.fault.onclick();assert.match(ids.caption.textContent,/falhou/);
ids.fault.onclick();assert.match(ids.caption.textContent,/saudáveis/);
await new Promise(resolve=>setImmediate(resolve));
assert.equal(ids.repos.children.length,offline?0:2);
if(!offline)assert.equal(ids.repos.children[0].textContent,'ok');
}
Promise.all([test(true),test(false)]).then(()=>console.log('OK: routes, languages, cases, failure, recovery, API filtering and offline fallback'));
