const DEF={a:{c1:'20',c2:'2',v:'5'},b:{c2:'2',v:'5'}}, KEY='brine-v1';
const copyOf=o=>JSON.parse(JSON.stringify(o));
let mode='a', state=copyOf(DEF), text='';
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){mode=s.mode==='b'?'b':'a';Object.assign(state.a,s.state.a);Object.assign(state.b,s.state.b)}}catch(e){}
const $=id=>document.getElementById(id), PCT=[1,2,3,5,8,10,15,20], VOL=[1,2,3,5,10,20];
const LABEL={c1:'Salmuera que tenés',c2:'Concentración que querés',v:'Volumen final'};
const fmt=n=>n.toLocaleString('es-AR',{maximumFractionDigits:n<1?2:n<100?1:0});
const liquid=l=>l<1?fmt(l*1000)+' ml':l.toLocaleString('es-AR',{maximumFractionDigits:3})+' L';
function build(){
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  $('inputs').innerHTML=Object.keys(DEF[mode]).map(k=>{const u=k==='v'?'L':'%';
    return `<div class="field"><label for="${k}">${LABEL[k]}</label><div class="box"><input id="${k}" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off"><b>${u}</b></div><div class="chips ${k==='v'?'vol':''}">${(k==='v'?VOL:PCT).map(n=>`<button data-k="${k}" data-n="${n}">${n}${u==='%'?' %':' L'}</button>`).join('')}</div></div>`}).join('');
  for(const k in DEF[mode]) $(k).value=state[mode][k];
  update();
}
function update(){
  const s=state[mode], c1=num(s.c1), c2=num(s.c2), v=num(s.v), r=calc(mode,c1,c2,v);
  document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',num(s[b.dataset.k])===+b.dataset.n));
  const warn=r.error?'':solubilityWarning(mode,c1,c2);
  $('note').textContent=warn;$('note').hidden=!warn;$('copy').disabled=!!r.error;
  if(r.error){text='';$('out').innerHTML=`<div class="result"><p>${r.error}</p></div>`}
  else{
    const title=mode==='a'?'Salmuera base necesaria':'Sal necesaria', main=mode==='a'?liquid(r.base):fmt(r.salt)+' g';
    const water=mode==='a'&&c1===c2?'Agua: no hace falta':'Agua: completar hasta '+liquid(v);
    const end=`Volumen final: ${liquid(v)}, concentración: ${fmt(c2)} %`;
    $('out').innerHTML=`<div class="result"><span>${title}</span><strong>${main}</strong><p>${water}</p><small>${end}</small></div>`;
    text=['BRINE CALCULATOR',mode==='a'?`Salmuera original: ${fmt(c1)} %`:'',`${title}: ${main}`,water,end,warn].filter(Boolean).join('\n');
  }
  try{localStorage.setItem(KEY,JSON.stringify({mode,state}))}catch(e){}
}
let prompt_;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone||window.Capacitor) $('install').hidden=true;
addEventListener('appinstalled',()=>$('install').hidden=true);
document.addEventListener('input',e=>{state[mode][e.target.id]=e.target.value;update()});
document.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT'){const i=e.target;setTimeout(()=>{i.select();i.scrollIntoView({block:'center'})},300)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){state[mode][b.dataset.k]=b.dataset.n;$(b.dataset.k).value=b.dataset.n;update()}
  else if(b.dataset.mode){mode=b.dataset.mode;build()}
  else if(b.id==='reset'){state[mode]=copyOf(DEF[mode]);build()}
  else if(b.id==='install'){if(prompt_){prompt_.prompt();prompt_=null}else $('help').showModal()}
  else if(b.id==='copy'){
    let ok=true;
    try{await navigator.clipboard.writeText(text)}catch(err){const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
    b.textContent=ok?'Copiado':'No se pudo copiar';setTimeout(()=>b.textContent='Copiar resultados',1500);
  }
});
build();
if('serviceWorker' in navigator&&!window.Capacitor){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('offline').textContent='Lista para usar sin conexión').catch(()=>{});
}
