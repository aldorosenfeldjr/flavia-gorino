'use strict';
// Login do Google e Google Agenda de verdade, só para teste. A permissão calendar.app.created deixa o sistema ver e mexer
// apenas em agendas que ele mesmo criou: a agenda principal da pessoa fica fora do alcance.
const GA=(()=>{
 const API='https://www.googleapis.com/calendar/v3',ESC='https://www.googleapis.com/auth/calendar.app.created',NOME='Ateliê (teste do sistema)',TZ='America/Sao_Paulo';
 const pronto=!!GOOGLE_CLIENT_ID&&location.protocol.startsWith('http');let token='',cal='',fila=Promise.resolve(),relogio,aoMudar=()=>{};
 const g={pronto,on:false,email:'',nome:'',visto:0,erro:'',ocupado:0};
 const guarda=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
 const carrega=()=>window.google?.accounts?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>no(Error('Não consegui abrir o login do Google. Confira a internet.'));document.head.append(s)});
 async function api(url,metodo='GET',corpo){const r=await fetch(url.startsWith('http')?url:API+url,{method:metodo,headers:{Authorization:'Bearer '+token,...(corpo&&{'Content-Type':'application/json'})},body:corpo&&JSON.stringify(corpo)});
  if(r.status===401){g.on=false;clearInterval(relogio)}if(!r.ok){const x=await r.json().catch(()=>0);throw Object.assign(Error(r.status===401?'A conexão com o Google venceu. Conecte de novo.':x?.error?.message||'O Google respondeu com erro '+r.status),{status:r.status})}return r.status===204?null:r.json()}
 const REAL='https://www.googleapis.com/auth/calendar.events.readonly https://www.googleapis.com/auth/calendar.calendarlist.readonly';
 const pede=(extra='')=>new Promise((ok,no)=>google.accounts.oauth2.initTokenClient({client_id:GOOGLE_CLIENT_ID,scope:'openid email profile '+ESC+(extra&&' '+extra),
  callback:r=>r.error?no(Error('O Google não autorizou: '+r.error)):google.accounts.oauth2.hasGrantedAllScopes(r,ESC,...extra.split(' ').filter(Boolean))?ok(r.access_token):no(Error('Faltou marcar a permissão da agenda na tela do Google.')),
  error_callback:e=>no(Error(e.type==='popup_closed'?'A janela do Google foi fechada.':'O navegador não abriu a janela do Google.'))}).requestAccessToken());
 async function agenda(){const k='atelie-agenda-'+g.email;cal=guarda(k)||'';g.criada=0;if(cal)try{await api('/calendars/'+encodeURIComponent(cal))}catch(e){if(e.status!==404)throw e;cal=''}
  if(!cal){cal=(await api('/calendars','POST',{summary:NOME,description:'Agenda de teste. Só pessoas inventadas.',timeZone:TZ})).id;guarda(k,cal);g.criada=1}}
 const ev=(id='')=>`/calendars/${encodeURIComponent(cal)}/events${id&&'/'+encodeURIComponent(id)}`;
 const horario=c=>{const f=min(c.h)+c.min,d=f>=1440?mais(c.d,1):c.d;return{start:{dateTime:`${c.d}T${c.h}:00`,timeZone:TZ},end:{dateTime:`${d}T${hora(f%1440)}:00`,timeZone:TZ}}};
 async function manda(c){const antes=c.d+c.h+c.min+c.s; // só nome e horário vão para o Google; nunca o tratamento
  if(c.s==='cancelada'){if(c.gid)await api(ev(c.gid),'DELETE').catch(e=>{if(e.status!==404&&e.status!==410)throw e})}
  else{const marca={extendedProperties:{private:{atelie:c.id}}};if(!c.gid)c.gid='atelie'+[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(c.env)await api(ev(c.gid),'PATCH',{...horario(c),...marca});
   else try{await api(ev(),'POST',{id:c.gid,summary:pac(c.p).nome,...horario(c),...marca})}catch(e){if(e.status!==409)throw e;await api(ev(c.gid),'PATCH',{...horario(c),...marca})}
   c.env=1}
  if(antes===c.d+c.h+c.min+c.s)c.pend=0} // se mudou durante o envio, vai de novo na próxima troca
 async function troca(){const M=B;
  for(const c of M.C)if(c.pend)await manda(c);
  const de=mais(HOJE,-30),ate=mais(HOJE,365),L=[];let pg='';
  do{const r=await api(ev()+`?singleEvents=true&maxResults=250&timeZone=${encodeURIComponent(TZ)}&timeMin=${de}T00:00:00-03:00&timeMax=${ate}T00:00:00-03:00${pg&&'&pageToken='+encodeURIComponent(pg)}`);L.push(...r.items||[]);pg=r.nextPageToken}while(pg);
  if(B!==M)return{};
  const vivos=new Set(),G=[];let mud=0,canc=0;
  for(const x of L){if(!x.start?.dateTime||x.status==='cancelled')continue;vivos.add(x.id);const d=x.start.dateTime.slice(0,10),h=x.start.dateTime.slice(11,16),m=Math.max(5,Math.round((new Date(x.end.dateTime)-new Date(x.start.dateTime))/6e4)),c=B.C.find(c=>c.gid===x.id);
   if(c){if(c.pend)continue;if(c.d!==d||c.h!==h||c.min!==m){Object.assign(c,{d,h,min:m});mud++}if(c.s==='cancelada')c.s='aconfirmar'}
   else G.push({id:x.id,titulo:x.summary||'Sem título',d,h,min:m,...(x.extendedProperties?.private?.atelie==='pessoal'&&{pessoal:1})})}
  for(const c of B.C)if(c.env&&!c.pend&&!vivos.has(c.gid)&&(c.s==='aconfirmar'||c.s==='confirmada')&&c.d>de&&c.d<ate){c.s='cancelada';canc++}
  B.G=G;g.visto=Date.now();return{mud,canc}}
 const enfileira=f=>fila=fila.then(async()=>{if(!g.on)return;g.ocupado=1;try{const r=await f();g.erro='';salva();aoMudar(r||{})}catch(e){g.erro=e.message;salva();aoMudar({erro:e.message})}finally{g.ocupado=0}});
 // importação: só leitura. Com LEITURA_REAL desligado, a agenda lida é uma inventada, criada pelo próprio sistema no Google da pessoa
 const espera=n=>new Promise(r=>setTimeout(r,n)),insiste=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>4||!(e.status===429||e.status>=500||e.status===403&&/rate|limit|quota/i.test(e.message)))throw e;await espera(800*2**i)}};
 async function inventada(prog){const k='atelie-inventada-'+g.email;let id=guarda(k)||'';if(id)try{await api('/calendars/'+encodeURIComponent(id))}catch(e){if(e.status!==404)throw e;id=''}
  if(!id){id=(await api('/calendars','POST',{summary:'Ateliê (histórico inventado)',description:'Para testar a importação. Só pessoas inventadas.',timeZone:TZ})).id;guarda(k,id);guarda(k+'-ok','')}
  if(!guarda(k+'-ok')){const L=agendaInventada();let n=0;const f=async()=>{for(let x;x=L.shift();){const c=x.diaTodo?{start:{date:x.d},end:{date:mais(x.d,1)}}:horario(x);await insiste(()=>api(`/calendars/${encodeURIComponent(id)}/events`,'POST',{id:x.id,summary:x.titulo,...c,...(x.cor&&{colorId:x.cor})})).catch(e=>{if(e.status!==409)throw e});prog?.(`Montando a agenda inventada no seu Google: ${++n} compromissos.`)}};await Promise.all([f(),f(),f()]);guarda(k+'-ok','1')}
  return[{id,nome:'Ateliê (histórico inventado)',principal:1}]}
 g.agendas=async prog=>{if(!LEITURA_REAL)return inventada(prog);token=await pede(REAL);const L=[];let pg='';do{const r=await api('/users/me/calendarList?maxResults=250'+(pg&&'&pageToken='+encodeURIComponent(pg)));L.push(...r.items||[]);pg=r.nextPageToken}while(pg);return L.filter(c=>c.accessRole!=='freeBusyReader').map(c=>({id:c.id,nome:c.summaryOverride||c.summary,principal:c.primary}))};
 g.leAgenda=async(id,de,ate,prog)=>{const L=[];let pg='';do{const r=await insiste(()=>api(`/calendars/${encodeURIComponent(id)}/events?singleEvents=true&orderBy=startTime&maxResults=2500&timeZone=${encodeURIComponent(TZ)}&timeMin=${de}T00:00:00-03:00&timeMax=${mais(ate,1)}T00:00:00-03:00${pg&&'&pageToken='+encodeURIComponent(pg)}`));
   for(const x of r.items||[]){if(x.status==='cancelled'||!x.start)continue;const t=x.start.dateTime;L.push({id:x.id,titulo:x.summary||'',desc:x.description||'',d:t?t.slice(0,10):x.start.date,h:t?t.slice(11,16):'00:00',min:t?Math.max(5,Math.round((new Date(x.end.dateTime)-new Date(t))/6e4)):1440,cor:x.colorId||'',serie:x.recurringEventId||'',...(!t&&{diaTodo:1})})}
   prog?.(`${L.length} compromissos lidos.`);pg=r.nextPageToken}while(pg);return L};
 g.sinc=()=>enfileira(troca);
 g.mudou=()=>{if(g.on)g.sinc()};
 g.marca=(id,valor)=>enfileira(()=>api(ev(id),'PATCH',{extendedProperties:{private:{atelie:valor}}}).then(troca));
 g.conecta=async(f,antes)=>{aoMudar=f;await carrega();token=await pede();const u=await api('https://www.googleapis.com/oauth2/v3/userinfo');g.email=u.email;g.nome=u.name||u.email;if(antes&&!await antes(token)){g.on=false;return}await agenda();g.on=true;g.erro='';clearInterval(relogio);relogio=setInterval(()=>document.hidden||g.sinc(),60000)};
 g.sai=()=>{clearInterval(relogio);if(token&&window.google?.accounts)google.accounts.oauth2.revoke(token,()=>{});token='';g.on=false};
 g.agendaNome=NOME;if(pronto)carrega().catch(()=>{});addEventListener('visibilitychange',()=>{if(!document.hidden&&g.on)g.sinc()});return g})();
