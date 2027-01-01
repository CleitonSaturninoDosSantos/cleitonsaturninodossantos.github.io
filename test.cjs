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
let copied=''
const navigator={clipboard:{writeText:async href=>{copied=href}}}
ids['share-manual'].select=()=>{}
vm.runInNewContext(script,{document,window,navigator,location,URL,history:{pushState:navigate,replaceState:navigate},fetch:async()=>{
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
  assert.equal(ids['scenario-count'].textContent,'Cenário '+(j+1)+' de 3')
  await ids['copy-case'].onclick()
  assert.equal(copied,'https://portfolio.test/?cenario='+control.dataset.key+'-'+(j+1)+'#'+control.dataset.key)
  const shared=copied
  ids['choice'+((j+1)%3)].onclick()
  navigate(null,null,shared)
  window.onpopstate()
  assert.match(ids.trace.textContent,pattern)
  assert.ok(original.length>32);
  ids.lang.onclick();
  assert.notEqual(ids.reason.textContent,original);
  await ids['copy-case'].onclick()
  assert.equal(copied,'https://portfolio.test/?lang=en&cenario='+control.dataset.key+'-'+(j+1)+'#'+control.dataset.key)
  assert.equal(ids['scenario-count'].textContent,'Scenario '+(j+1)+' of 3')
  assert.match(ids.trace.textContent,pattern);
  ids.lang.onclick();
  assert.equal(ids.reason.textContent,original);
 }
}
controls[1].onclick();assert.match(ids.reason.textContent,/Acima do máximo/);
navigate(null,null,'/?cenario=aws-99&private=nocopy#kadmus')
window.onpopstate()
assert.match(ids.reason.textContent,/Acima do máximo/)
navigator.clipboard=undefined
await ids['copy-case'].onclick()
assert.equal(ids['share-manual'].hidden,false)
assert.equal(ids['share-manual'].value,'https://portfolio.test/?cenario=kadmus-3#kadmus')
controls[2].onclick()
assert.equal(ids['share-manual'].hidden,true)
assert.equal(location.searchParams.has('cenario'),false)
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
Promise.all([test(true),test(false)]).then(()=>console.log('OK: 15 scenario links × 2 languages, clipboard fallback, routes, languages, cases, failure, recovery, API filtering and offline fallback'));

// Keep both localized editions in sync with the same calculator and WhatsApp topic.
for (const [file,language] of [['marketing/index.html','pt-BR'],['marketing/en/index.html','en']]) {
 const source=fs.readFileSync(file,'utf8')
 const hook=()=>({focus(){},getAttribute(k){return this[k]},style:{},addEventListener(event,fn){this[event]=fn},setAttribute(k,v){this[k]=v}})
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
 assert.equal(nodes['stage-0'].textContent,'20%')
 assert.equal(nodes['stage-1'].textContent,'60%')
 assert.match(nodes['stage-2'].textContent,/33[,.]33%/)
 assert.match(nodes['stage-action'].href,/midia-paga|paid-media/)
 nodes.pin.click()
 assert.equal(nodes.comparison.hidden,false)
 setValue(3,12)
 assert.match(nodes['before-3'].textContent,/166[.,]67/)
 assert.match(nodes['after-3'].textContent,/250/)
 assert.match(nodes['compare-note'].textContent,/83[.,]33/)
 setValue(3,31)
 assert.equal(nodes.pin.disabled,true)
 assert.match(nodes['input-error'].textContent,/30/)
 assert.equal(nodes['after-3'].textContent,'—')
 assert.equal(nodes['stage-view'].hidden,true)
 setValue(3,24)
 assert.match(nodes['compare-note'].textContent,/41[.,]67/)
 assert.match(nodes['compare-note'].textContent,/menos|less/)
 inputs[0].input({detail:{channel:'Instagram'}})
 nodes.pin.click()
 setValue(4,0)
 assert.match(nodes['ref-label'].textContent,/Instagram/)
 assert.match(nodes['stage-action'].href,/crm\//)
 setValue(3,0)
 assert.equal(nodes['after-3'].textContent,'—')
 assert.match(nodes['compare-note'].textContent,/visita|viewing/)
 assert.match(nodes['stage-action'].href,/consultoria-de-vendas|sales-consulting/)
 setValue(2,0)
 assert.equal(nodes['stage-1'].textContent,'—')
 setValue(1,0)
 assert.match(nodes['stage-action'].href,/paginas|pages/)
 assert.equal(nodes['stage-0'].textContent,'—')
 nodes.unpin.click()
 assert.equal(nodes['before-3'].textContent,'')
 assert.equal(nodes.comparison.hidden,true)
 nodes.pin.click()
 nodes.reset.click()
 assert.equal(nodes.comparison.hidden,true)
 setValue(1,8);setValue(2,4);setValue(3,2);setValue(4,1)
 assert.match(nodes['stage-action'].href,/assessoria|marketing-advisory/)
 setValue(0,0)
 assert.match(nodes.m4.textContent,/0[.,]00/)
 nodes.reset.click()
 assert.equal(offers.length,3)
 for (const offer of offers) {
   offer.click({})
   const message=new URL(nodes.whats.href).searchParams.get('text')
   assert.equal(message,nodes.message.textContent)
   assert.ok(message.includes(items[offer.dataset.offer].textContent))
   assert.doesNotMatch(message,/\d/)
 }
 console.log('OK:',language,'campaign comparison, stage rates, guides, market comparison, viewings, spend, stage ordering, no sales, reset, topics and message privacy')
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

// Each problem and the matching catalogue entry must reach the same guide.
for (const dir of ['marketing/solucoes','marketing/en/solutions']) {
 const source=fs.readFileSync(dir+'/index.html','utf8')
 const finder=source.split('id="prioridade"')[1].split('</section>')[0]
 const shortcuts=[...finder.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1])
 const guides=[...source.matchAll(/class="read-guide" href="([^"]+)"/g)].map(m=>m[1])
 assert.equal(new Set(shortcuts).size,6)
 assert.deepEqual(shortcuts,guides)
 for(const url of shortcuts) assert.ok(fs.existsSync('.'+url+'index.html'))
}
console.log('OK: bilingual problem finder and 12 guide destinations')
