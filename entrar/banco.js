'use strict';
// Conversa com o servidor deste computador (servidor.py). Sem ele, por exemplo abrindo só o arquivo, o sistema continua no modo de exemplo.
const BD=(()=>{
 const b={ha:false,papel:'',dono:null,email:'',v:0,erro:''};let base=null,espera=0,indo=false,denovo=false;
 async function api(m,u,j){let r;try{r=await fetch('/api/'+u,{method:m,headers:{'X-Atelie':'1',...(j&&{'Content-Type':'application/json'})},body:j&&JSON.stringify(j)})}catch{throw Error('O sistema está desligado neste computador. Nada do que você mudar agora será salvo.')}
  const x=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(x.erro||'O servidor respondeu com erro.'),{status:r.status,banco:x.banco});return x}
 const LISTAS=['P','C','G','R','lotes'],MAPAS=['ret','extras','chamados'],foto=B=>({...Object.fromEntries(LISTAS.map(k=>[k,new Map((B[k]||[]).map(x=>[x.id,JSON.stringify(x)]))])),...Object.fromEntries(MAPAS.map(k=>[k,new Map(Object.entries(B[k]||{}).map(([i,v])=>[i,JSON.stringify(v)]))]))});
 function muda(B){const n=foto(B),d={},sai={};for(const k of LISTAS){const L=[...n[k]].filter(([i,s])=>base[k].get(i)!==s).map(([,s])=>JSON.parse(s)),S=[...base[k].keys()].filter(i=>!n[k].has(i));if(L.length)d[k]=L;if(S.length)sai[k]=S}
  for(const k of MAPAS){const L=[...n[k]].filter(([i,s])=>base[k].get(i)!==s);if(L.length)d[k]=Object.fromEntries(L.map(([i,s])=>[i,JSON.parse(s)]))}
  const S=[...base.chamados.keys()].filter(i=>!n.chamados.has(i));if(S.length)sai.chamados=S;if(Object.keys(sai).length)d.sai=sai;return Object.keys(d).length?[d,n]:null}
 const recebe=x=>{Object.assign(b,{papel:x.papel,dono:x.dono??null,email:x.email,v:x.v,erro:''});const B={dia:HOJE,conta:x.email,bd:1,google:true,P:x.P,C:x.C,G:x.G,R:x.R,lotes:x.lotes,chamados:x.chamados,ret:x.ret,extras:x.extras};base=foto(B);return B};
 b.vazio=()=>base&&!base.P.size&&!base.C.size;
 b.carrega=async()=>recebe(await api('GET','estado'));
 b.entra=async t=>{const x=await api('POST','entrar',{token:t});b.ha=true;return x.email};
 b.procura=async()=>{if(!location.protocol.startsWith('http'))return null;try{const x=await b.carrega();b.ha=true;return x}catch(e){b.ha=!!e.banco;return null}};
 b.sai=()=>api('POST','sair',{}).catch(()=>0);b.assume=()=>api('POST','agenda',{});
 // grava uma vez por pausa, só o que mudou; o que mudar durante o envio vai no seguinte
 b.salva=()=>{clearTimeout(espera);espera=setTimeout(b.grava,350)};
 b.grava=async()=>{clearTimeout(espera);if(indo){denovo=true;return}const M=B,x=M.bd&&muda(M);if(!x)return;indo=true;try{const r=await api('PUT','estado',x[0]);if(B===M){base=x[1];const outro=r.antes!==b.v;b.v=outro?-1:r.v;b.erro='';if((outro||x[0].sai)&&!muda(M))await b.atualiza(1)}}catch(e){b.erro=e.message;recado(e.status===401?'Sua entrada venceu. Entre de novo; a última mudança não foi salva.':e.message);if(e.status===401){B=novo();entra(null);desenha()}else if(e.status===409||e.status===403){try{B=await b.carrega();desenha(1)}catch{}}else denovo=false,espera=setTimeout(b.grava,5000)}finally{indo=false;if(denovo){denovo=false;b.salva()}}};
 // traz o que a outra pessoa mudou, sem atropelar quem está escrevendo
 b.atualiza=async forca=>{const M=B;if(!M.bd||GA.ocupado||!forca&&(indo||muda(M)||document.hidden||jan.open||location.hash==='#importar'||['TEXTAREA','INPUT','SELECT'].includes(document.activeElement?.tagName)))return;try{const x=await api('GET','estado'+(forca?'':'?v='+b.v));if(x.igual||B!==M||GA.ocupado||muda(M))return;const y=recebe(x);for(const k of [...LISTAS,...MAPAS])M[k]=y[k];extras();if(quem&&!jan.open&&!['TEXTAREA','INPUT','SELECT'].includes(document.activeElement?.tagName))desenha(1)}catch(e){if(e.status===401)b.grava()}};
 setInterval(()=>b.atualiza(),20000);addEventListener('beforeunload',ev=>{if(B.bd&&(indo||muda(B))){b.grava();ev.preventDefault()}});return b})();
