'use strict';
// Leitor da agenda: transforma o título de cada compromisso em paciente, procedimento, situação e horário.
// Regra de ouro: na dúvida, pergunta. Juntar a história de duas pessoas é pior do que deixar um compromisso de fora.
const LEITOR=(()=>{
 const limpa=s=>s.normalize('NFC').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const PROC=[['wlift',/\bw ?-?lift\b/g],['liplift',/\blip ?-?lift\b/g],['bioforce',/\bbio ?-?force\b/g],['fibrina',/\b(rich ?fibrin|[ila]?-?prf|fibrina)\b/g],
  ['labios',/\b((preench\w*|hidrat\w*)\.? (de |dos |nos )?)?(labios?|labial|boca)\b/g],['toxina',/\b(botox|btx|toxina( botulinica)?|dysport|xeomin)\b/g],
  ['bio',/\b(bio ?-?estimulador\w*( de colageno)?|sculptra|radiesse|ellanse|colageno)\b/g],['fios',/\b(fios?( de)? ?pdo|fios?|pdo)\b/g],['micro',/\b(micro ?-?agulhamento|dermapen|micro)\b/g],
  ['porcelana',/\b(facetas?|lentes?|laminados?)( de| em)? (porcelana|ceramica)\b/g],['facetas',/\b(facetas?|lentes?) (em|de) resina\b|\bfacetas?\b|\bresinas?\b/g],['clareamento',/\bclarea\w*\b/g],
  ['gengiva',/\b(plastica gengival|gengivo\w*|gengiva)\b/g],['implante',/\b(implantes?|proteses?|coroas?)\b/g],['reabilitacao',/\b(reabilitacao|reab)( oral)?\b/g],['bichectomia',/\b(bichectomia|bichat)\b/g],
  ['preenchimento',/\b(preench\w*( facial)?|malar|mandibula|olheiras?|bigode chines)\b/g],
  ['avaliacao',/\b(avaliacao|aval|(primeira|1a|1ª) (vez|consulta))\b/g],['retorno',/\b(retorno|ret|revisao|rev|manutencao|reavaliacao)\b/g],['consulta',/\b(consulta|atendimento)\b/g]];
 const GENERICO=['avaliacao','retorno','consulta'];
 const PERGUNTA=/\b(lentes?( de contato)?|harmonizacao( facial| orofacial)?|hof|acido hialuronico|skinbooster|peeling|laser|rinomodelacao|rino)\b/g; // termos de sentido aberto: quem diz é a Flávia
 const PESSOAL=/\b(almoco|jantar|academia|pilates|yoga|treino|aulas?|cursos?|congresso|imersao|mentoria|reuniao|call|live|ferias|feriado|viagem|voo|hotel|aniversario|niver|medic[oa]|terapia|salao|unhas?|cabelo|mercado|banco|contador[a]?|bloque\w*|folga|fechad[oa]|compromisso|casamento|missa|pessoal|gravacao|fornecedor|pagar|laboratorio|lab|buscar|levar|ligar|comprar)\b/;
 const SITU=[['faltou',/\b(faltou|nao (veio|compareceu)|no ?show)\b/g],['cancelada',/\b(cancel\w*|desmarc\w*|remarcou)\b/g],['confirmada',/\b(confirmad[oa]|confirmou|conf|ok)\b|[✅✔☑👍]/gu]];
 const FONE=/(?:\+?55[\s-]?)?\(?\b\d{2}\)?[\s-]?9?\d{4}[\s-]?\d{4}\b/g,LIGA=new Set(['de','da','do','das','dos','e']),BORDA=new Set([...LIGA,'com','para','a','o','no','na','em','as','os','p']);
 const NOMES=new Set('adriana adriano alberto alessandra alex alexandre alice aline amanda ana andre andrea andreia angela antonia antonio ariane arthur augusto barbara beatriz bernardo bianca bruna bruno caio camila carla carlos carolina caroline cassia catarina cecilia celia celso cesar cintia clara claudia claudio cleide cristiane cristina daiane daniel daniela danielle davi debora denise diego edson eduarda eduardo elaine eliana eliane elisa elisabete elza emilia enzo erica erika ester fabiana fabio fatima felipe fernanda fernando flavio francisca francisco gabriel gabriela gilberto giovana gisele giulia guilherme gustavo heitor helena heloisa henrique hugo ines ingrid isabel isabela isadora ivone jaqueline jessica joana joao joaquim jorge jose josefa julia juliana juliano julio karen karina katia laila larissa laura leandro leonardo leticia lia lidia lilian livia lorena lourdes luana lucas lucia luciana luciano luis luisa luiz luiza luzia magda maira manuela mara marcela marcelo marcia marcio marcos maria mariana marilia marina mario marisa marlene marta mateus matheus mauricio mayara melissa michele miguel milena miriam monica murilo nadia natalia neide nelson neusa nicole olga olivia otavio patricia paula paulo pedro priscila rafael rafaela raquel regina renan renata renato ricardo rita roberta roberto rodrigo rogerio rosa rosana rosangela samanta sandra sara sergio silvana silvia simone sofia solange sonia sophia stella suely suzana tais tania tatiana telma teresa thais thiago tiago valentina valeria vanessa vania vera veronica victor vinicius vitor vitoria viviane wagner wanda yara yasmin'.split(' '));
 const SOBRE=new Set('silva santos oliveira souza sousa rodrigues ferreira alves pereira lima gomes costa ribeiro martins carvalho almeida lopes soares fernandes vieira barbosa rocha dias nascimento andrade moreira nunes marques machado mendes freitas cardoso ramos goncalves santana teixeira araujo pinto castro campos melo moura cunha azevedo correia barros borges prado reis neto junior filho'.split(' '));
 const bonito=s=>s.split(/\s+/).map((w,i)=>{const l=w.toLowerCase();return i&&LIGA.has(limpa(l))?l:l.charAt(0).toUpperCase()+l.slice(1)}).join(' ');
 const toks=n=>limpa(n).replace(/\./g,'').split(/\s+/).filter(t=>t&&!LIGA.has(t)),inteiro=k=>k.length>1&&k[k.length-1].length>1;
 const digitos=s=>s.replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');
 function perto(a,b){if(Math.abs(a.length-b.length)>1||a===b)return false;let i=0,j=0,n=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++n>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return n+(a.length-i)+(b.length-j)<=1}
 const abrevia=(c,l)=>{if(c[0]!==l[0]||c.length>=l.length+1)return false;let j=1;for(let i=1;i<c.length;i++){while(j<l.length&&!l[j].startsWith(c[i]))j++;if(j++>=l.length)return false}return true};
 const mediana=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length?s.length%2?s[m]:(s[m-1]+s[m])/2:0};

 // 1. separa o que é procedimento, situação, telefone e observação; o que sobra é candidato a nome
 function parte(x,termos){
  let t=' '+(x.titulo||'').normalize('NFC').replace(/\s+/g,' ')+' ',l=limpa(t);if(l.length!==t.length){t=t.normalize('NFKC').replace(/[^\p{L}\p{N}\p{P}\p{S}\s]/gu,'');l=limpa(t)}
  if(l.length!==t.length)t=l;const pos={},r={x,procs:[],abertos:[],s:'',obs:[],fone:''};
  const tira=(re,f)=>{re.lastIndex=0;l=l.replace(re,(m,...z)=>{const i=z.find(v=>typeof v==='number');f?.(m,t.slice(i,i+m.length),i);t=t.slice(0,i)+' '.repeat(m.length)+t.slice(i+m.length);return' '.repeat(m.length)})};
  r.pessoal=x.diaTodo||PESSOAL.test(l);
  tira(FONE,m=>r.fone=r.fone||digitos(m));if(!r.fone){const m=(x.desc||'').match(FONE);if(m)r.fone=digitos(m[0])}
  tira(/\(?\b(indicacao|indicad[oa]|ind\.?|mae|filh[oa]|irma|irmao|marido|esposa|amig[oa]) (de |da |do )[^)\-–|/,]*\)?/g,(m,o)=>r.obs.push(o.replace(/[()]/g,'').trim()));
  tira(/r\$ ?[\d.,]+/g);tira(/\b\d{1,2}(h\d{0,2}|:\d{2})\b/g);tira(/\b\d+[aªo]? ?sess(ao|oes)\b|\bsess(ao|oes) ?\d*(\/\d+)?|\b\d+\/\d+\b/g,(m,o)=>r.obs.push(o.trim()));
  tira(/\b\d+([.,]\d+)? ?(ml|ui|u|un)\b/g,(m,o)=>r.obs.push(o.trim()));
  for(const[s,re]of SITU)tira(re,()=>r.s=r.s||s);
  for(const[w,v]of Object.entries(termos))if(v)tira(new RegExp(`(?<![\\p{L}\\d])${w.replace(/[^\p{L}\d ]/gu,'\\$&')}(?![\\p{L}\\d])`,'gu'),(m,o,i)=>{if(TRAT[v]){r.procs.push(v);pos[v]=i}});
  for(const[k,re]of PROC)tira(re,(m,o,i)=>{if(!r.procs.includes(k)){r.procs.push(k);pos[k]=i}});r.procs.sort((a,b)=>pos[a]-pos[b]);
  tira(PERGUNTA,(m,o,i)=>{const w=m.trim().replace(/^lentes?.*/,'lentes').replace(/^(hof|harmon.*)/,'harmonizacao').replace(/^rino.*/,'rinomodelacao');if(TRAT[termos[w]]){r.procs.push(termos[w]);pos[termos[w]]=i}else if(termos[w]===undefined)r.abertos.push(w);else r.visto=1});r.procs.sort((a,b)=>pos[a]-pos[b]);
  if(r.procs.some(p=>!GENERICO.includes(p)))r.procs=r.procs.filter(p=>!GENERICO.includes(p));
  tira(/\b(paciente|pct|pcte|pac|dra?|sra?|dona)\b\.?/g);
  r.seg=t.replace(/\d+/g,' ').split(/[-–—|/:,;+•()[\]*#!?"“”]+/).map(s=>{const w=s.replace(/[^\p{L}.'’\s]/gu,' ').trim().split(/\s+/).filter(Boolean);while(w.length&&(BORDA.has(limpa(w[0]))||w[0]==='.'))w.shift();while(w.length&&(BORDA.has(limpa(w[w.length-1]))||w[w.length-1]==='.'))w.pop();return w.join(' ')}).filter(s=>/\p{L}{2}/u.test(s));
  return r}

 function le(eventos,{pacientes=[],termos={},pessoais={},dec={},hoje}){
  const R=eventos.filter(x=>x.titulo||x.desc).map(x=>parte(x,termos));
  for(const r of R)if(pessoais[r.x.id]!==undefined)r.pessoal=pessoais[r.x.id];
  const C=R.filter(r=>!r.pessoal);
  // 2. aprende com o conjunto: quem aparece sozinho no título, e com procedimento, é nome
  const visto=new Set(pacientes.map(p=>toks(p.nome)[0]));for(const r of C)if(r.seg.length===1&&(r.procs.length||r.fone))visto.add(toks(r.seg[0])[0]);
  for(const r of C){const nota=(s,i)=>{const k=toks(s)[0];return(NOMES.has(k)?3:0)+(visto.has(k)?2:0)+(/^\p{Lu}/u.test(s)?1:0)-i*.1};
   const o=r.seg.map((s,i)=>[nota(s,i),s]).sort((a,b)=>b[0]-a[0]);r.nome=o[0]?.[1]||'';r.obs.push(...o.slice(1).map(z=>z[1]));
   r.certo=!!r.nome&&(NOMES.has(toks(r.nome)[0])||r.procs.length>0||r.abertos.length>0||r.visto||!!r.fone||visto.has(toks(r.nome)[0]));
   r.casal=/\s[eE]\s/.test(' '+r.nome+' ')}
  // 3. palavra que acompanha nomes diferentes e não é sobrenome comum: pode ser um procedimento que o sistema não conhece
  const W={};for(const r of C){const k=toks(r.nome);for(const w of new Set([...k.slice(1),...r.obs.flatMap(o=>toks(o))]))if(w.length>3&&!NOMES.has(w)&&!SOBRE.has(w)&&!/^\d/.test(w)&&!/^(indica|sess|filh|mae$|irma)/.test(w))(W[w]=W[w]||[]).push([k[0],r])}
  const novos=[];for(const[w,L]of Object.entries(W))if(new Set(L.map(z=>z[0])).size>=3&&termos[w]===undefined)novos.push({w,n:L.length,ex:L[0][1].x.titulo});
  const ab={};for(const r of C)for(const w of new Set(r.abertos))(ab[w]=ab[w]||[]).push(r);for(const[w,L]of Object.entries(ab))novos.push({w,n:L.length,ex:L[0].x.titulo,aberto:1});
  novos.sort((a,b)=>b.n-a.n);
  // 4. cor: se quase todos os compromissos de uma cor são do mesmo procedimento, a cor diz o procedimento dos que não têm
  const K={};for(const r of C)if(r.x.cor&&r.procs.length===1&&!GENERICO.includes(r.procs[0])){const k=K[r.x.cor]=K[r.x.cor]||{n:0,t:{}};k.n++;k.t[r.procs[0]]=(k.t[r.procs[0]]||0)+1}
  const cores={};for(const[c,k]of Object.entries(K)){const[t,n]=Object.entries(k.t).sort((a,b)=>b[1]-a[1])[0];if(k.n>=5&&n/k.n>=.85)cores[c]=t}
  // 5. junta os títulos por pessoa
  const G={},base={};for(const p of pacientes){const k=toks(p.nome).join(' ');base[k]=base[k]===undefined?p.id:null} // homônimos já cadastrados: pergunta
  const semNome=[];for(const r of C){if(!r.nome){semNome.push(r);continue}const k=toks(r.nome).join(' ');r.k=k;const g=G[k]=G[k]||{k,nomes:{},R:[],fones:new Set()};g.R.push(r);g.nomes[r.nome]=(g.nomes[r.nome]||0)+1;if(r.fone)g.fones.add(r.fone)}
  const L=Object.values(G);for(const g of L){g.nome=bonito(Object.entries(g.nomes).sort((a,b)=>b[1]-a[1]||(b[0]!==b[0].toUpperCase())-(a[0]!==a[0].toUpperCase()))[0][0]);g.t=g.k.split(' ');g.cheio=inteiro(g.t);g.p=base[g.k]||''}
  const alvos=[...L.map(g=>({k:g.k,t:g.t,nome:g.nome,n:g.R.length,cheio:g.cheio,p:g.p,fones:g.fones})),...pacientes.filter(p=>!G[toks(p.nome).join(' ')]).map(p=>({k:'='+p.id,t:toks(p.nome),nome:p.nome,n:1e6,cheio:1,p:p.id,fones:new Set(p.fone?[p.fone]:[])}))];
  const soNomes=C.filter(r=>r.nome&&!r.procs.length).length>C.length/2; // tem quem escreva só o nome
  for(const g of L){g.cand=[];if(base[g.k]===null){g.motivo='homonimo';g.cand=pacientes.filter(p=>toks(p.nome).join(' ')===g.k).map(p=>({k:'='+p.id,nome:p.nome}));continue}if(g.p)continue;
   const mesmoFone=alvos.find(a=>a.k!==g.k&&a.cheio&&a.t[0]===g.t[0]&&[...g.fones].some(f=>a.fones.has(f)));
   if(!g.cheio){if(mesmoFone&&g.fones.size===1&&g.R.every(r=>r.fone)){g.auto=mesmoFone.k;continue} // mesmo nome e mesmo telefone em todos
    g.cand=alvos.filter(a=>a.k!==g.k&&a.cheio&&abrevia(g.t,a.t));g.motivo=g.cand.length?'curto':'soprimeiro'}
   else{g.cand=alvos.filter(a=>a.k!==g.k&&a.cheio&&(a.n>g.R.length||a.n===g.R.length&&a.k<g.k)&&(abrevia(g.t,a.t)||a.t.every(w=>g.t.includes(w))||perto(g.t.join(''),a.t.join(''))));if(g.cand.length)g.motivo='parecido'}
   if(!g.motivo&&g.R.some(r=>r.casal))g.motivo='casal';
   if(!g.motivo&&g.R.length===1&&!soNomes&&!g.R[0].procs.length&&!g.R[0].abertos.length&&!g.R[0].visto&&!g.R[0].fone||!g.R.some(r=>r.certo)&&!g.cand.length)g.motivo='seraque';
   g.sug=g.motivo==='curto'||g.motivo==='parecido'?(g.cand.length===1&&g.cand[0].t[0]===g.t[0]?g.cand[0].k:''):g.motivo==='soprimeiro'?'nova':g.motivo==='seraque'?(NOMES.has(g.t[0])&&g.cheio?'nova':'fora'):''}
  for(const g of L)if(g.cand.length&&g.motivo!=='homonimo'){const m=new Map();for(const c of g.cand){const z=G[c.k]?.motivo==='parecido'&&G[c.k].sug&&G[c.k].sug!==g.k?alvos.find(a=>a.k===G[c.k].sug):c;m.set(z.k,z)}g.cand=[...m.values()];if(g.cand.length===1&&g.cand[0].t[0]===g.t[0])g.sug=g.cand[0].k}
  const fim=(k,v=new Set())=>{if(k[0]==='=')return k;const g=G[k];if(!g||v.has(k))return'fora';v.add(k);const d=g.auto||(g.motivo?dec[k]||'fora':'nova');return d==='nova'?k:d==='fora'?'fora':fim(d,v)};
  // 6. monta as consultas
  const cons=[];for(const g of L){const f=fim(g.k);for(const r of g.R){let via='titulo',[t,...t2]=r.procs;if(!t||GENERICO.includes(t)&&cores[r.x.cor]&&t==='consulta'){if(cores[r.x.cor]){t=cores[r.x.cor];via='cor'}else{t=t||'consulta';via='nenhum'}}
   const passou=r.x.d<hoje;cons.push({k:f,g:g.k,oid:r.x.id,orig:r.x.titulo,d:r.x.d,h:r.x.h,min:r.x.min,t,t2,via,serie:r.x.serie||'',obs:r.obs,fone:r.fone,s:r.s==='cancelada'||r.s==='faltou'?r.s:passou?'feita':r.s||'aconfirmar'})}}
  const vale=cons.filter(c=>c.k!=='fora'),pess={};for(const c of vale){const p=pess[c.k]=pess[c.k]||{k:c.k,p:c.k[0]==='='?c.k.slice(1):G[c.k].p,nome:c.k[0]==='='?pacientes.find(p=>p.id===c.k.slice(1)).nome:G[c.k].nome,C:[],fone:''};p.C.push(c);p.fone=p.fone||c.fone}
  for(const p of Object.values(pess))p.C.sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h));
  return{total:eventos.length,cons:vale,pessoas:Object.values(pess).sort((a,b)=>a.nome.localeCompare(b.nome,'pt')),duvidas:L.filter(g=>g.motivo).map(g=>({k:g.k,nome:g.nome,motivo:g.motivo,sug:g.sug,cand:g.cand.map(c=>({k:c.k,nome:c.nome})),n:g.R.length,ex:g.R.slice(0,3).map(r=>r.x)})).sort((a,b)=>b.n-a.n),
   semNome:semNome.map(r=>r.x),pessoais:R.filter(r=>r.pessoal).map(r=>r.x),novos,cores,ritmo:ritmo(vale)}}

 // 7. recorrência: de quanto em quanto tempo a mesma pessoa repete o mesmo procedimento
 function ritmo(cons){const S={};for(const c of cons)if(c.s==='feita')for(const t of[c.t,...c.t2])if(!GENERICO.includes(t))((S[t]=S[t]||{})[c.k]=S[t][c.k]||[]).push(c);
  return Object.entries(S).map(([t,P])=>{const v=[],dur=[];let pess=0;for(const L of Object.values(P)){const D=[...new Set(L.map(c=>c.d))].sort();let q=0;for(let i=1;i<D.length;i++){const n=entre(D[i-1],D[i]);if(n>=45){v.push(n);q=1}}pess+=q;for(const c of L)if(!c.t2.length)dur.push(c.min)}
   return{t,n:Object.values(P).flat().length,vezes:v.length,pess,meses:v.length>=4&&pess>=3?Math.max(1,Math.round(mediana(v)/30.4)):0,min:Math.round(mediana(dur)/5)*5}}).sort((a,b)=>b.n-a.n)}
 return{le,limpa,parte}})();
