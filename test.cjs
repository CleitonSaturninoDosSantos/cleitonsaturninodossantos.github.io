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
const window={};
vm.runInNewContext(script,{document,window,location,URL,history:{pushState:navigate,replaceState:navigate},fetch:async()=>{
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
for(const [url,lang,repo] of [['/?lang=en#aws','en','aws-cloud-labs'],['/#crm','pt-BR','career-crm-automation']]){
 navigate(null,null,url);
 window.onpopstate();
 assert.equal(document.documentElement.lang,lang);
 assert.ok(ids.repository.href.endsWith('/'+repo));
}
assert.equal(ids.repos.children.length,offline?0:2);
if(!offline)assert.equal(ids.repos.children[0].textContent,'ok');
}
Promise.all([test(true),test(false)]).then(()=>console.log('OK: routes, languages, cases, failure, recovery, API filtering and offline fallback'));

// Keep both localized editions in sync with the same calculator and WhatsApp topic.
for (const [file,language] of [['marketing/index.html','pt-BR'],['marketing/en/index.html','en']]) {
 const source=fs.readFileSync(file,'utf8')
 const hook=()=>({style:{},addEventListener(event,fn){this[event]=fn},setAttribute(k,v){this[k]=v}})
 const inputs=[...source.matchAll(/<input type="number" [^>]*?value="(\d+)"/g)].map(([,v])=>({...hook(),value:v,defaultValue:v,get valueAsNumber(){return Number(this.value)},validity:{valid:true}}))
 assert.equal(inputs.length,5)
 const nodes=Object.fromEntries([...source.matchAll(/ id="([^"]+)"/g)].map(([,key])=>[key,hook()]))
 const items=[...source.matchAll(/<option value="(\d+)">([^<]+)<\/option>/g)].map(([,v,t])=>({value:v,textContent:t}))
 const offers=[...source.matchAll(/data-offer="(\d+)"/g)].map(([,v])=>Object.assign(hook(),{dataset:{offer:v}}))
 Object.defineProperty(nodes.service,'selectedOptions',{get(){return [items[this.value||0]]}})
 const bars=[hook(),hook(),hook(),hook()]
 const document={documentElement:{lang:language},getElementById:id=>nodes[id],querySelectorAll:s=>({'#simulador input':inputs,'.bars i > i':bars,'[data-offer]':offers})[s]}
 const window = {dataLayer: []}
 vm.runInNewContext(fs.readFileSync('assets/consultoria.js','utf8'),{document,window})
 const review = nodes['review-funnel']
 review.click()
 assert.equal(window.dataLayer.length,0)
 const setValue=(i,n)=>{inputs[i].value=String(n);inputs[i].input()}
 assert.match(nodes.m4.textContent,/166[,.]67/)
 assert.match(nodes.reading.textContent,/60%/)
 assert.match(nodes.m2.textContent,/500/)
 const checkMarket = rate => {
   assert.equal(nodes['market-rate'].textContent,rate)
   assert.equal(nodes['market-rate'].textContent,nodes.m3.textContent)
   assert.equal(nodes['market-label'].textContent,nodes.reportLabel.textContent)
 }
 checkMarket('4%')
 assert.match(nodes['market-label'].textContent,/exemplo|example/i)
 setValue(4,3)
 checkMarket('2%')
 assert.match(nodes['market-label'].textContent,/simulação|scenario/i)
 assert.equal(nodes['market-counts'].textContent,language==='en'?'3 sales from 150 leads':'3 vendas em 150 contatos')
 setValue(3,10)
 assert.match(nodes.m4.textContent,/300/)
 setValue(4,11)
 checkMarket('—')
 assert.equal(review.hidden,true)
 review.click()
 assert.equal(window.dataLayer.length,1)
 assert.equal(nodes.m4.textContent,'—')
 assert.equal(inputs[4]['aria-invalid'],'true')
 setValue(4,0)
 checkMarket('0%')
 assert.equal(review.hidden,false)
 review.click()
 review.click()
 assert.equal(JSON.stringify(window.dataLayer),JSON.stringify([{event:'simulacao_valida'},{event:'contato_pos_simulacao'}]))
 setValue(3,0)
 assert.equal(nodes.m4.textContent,'—')
 assert.match(nodes.m1.textContent,/100/)
 setValue(2,0)
 setValue(1,0)
 assert.equal(nodes.m3.textContent,'—')
 checkMarket('—')
 nodes.reset.click()
 checkMarket('4%')
 assert.equal(nodes.n2.textContent,'18')
 assert.equal(offers.length,3)
 for (const offer of offers) {
   offer.click({})
   const message=new URL(nodes.whats.href).searchParams.get('text')
   assert.equal(message,nodes.message.textContent)
   assert.ok(message.includes(items[offer.dataset.offer].textContent))
   assert.doesNotMatch(message,/\d/)
 }
 console.log('OK:',language,'market comparison, viewings, spend, stage ordering, no sales, reset, topics and message privacy')
}

// Social previews can discard URL fragments. Each shared path identifies one case.
for (const key of ['aws','inplanta','kadmus']) {
 const path = '/projetos/'+key+'/'
 const preview = fs.readFileSync('.'+path+'index.html','utf8')
 const destination = '/#'+key
 assert.ok(html.includes('data-key="'+key+'"'))
 assert.ok(preview.includes('href="'+destination+'"'))
 assert.ok(preview.includes('property="og:url" content="https://cleitonsaturninodossantos.github.io'+path+'"'))
 const redirects = []
 vm.runInNewContext(preview.split('<script>')[1].split('</script>')[0], {
   location: {replace: url => redirects.push(url)}
 })
 assert.deepEqual(redirects,[destination])
}
