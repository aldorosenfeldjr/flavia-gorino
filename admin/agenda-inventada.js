'use strict';
// Dois anos de uma agenda inventada, escrita com a bagunça de uma agenda de verdade. Nenhuma pessoa existe.
// "v" é o gabarito [pessoa, procedimento, situação], usado só no teste de acerto; o leitor não o vê.
function agendaInventada(){
 let x=20261231;const rnd=()=>((x=Math.imul(x^x>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296,um=a=>a[Math.floor(rnd()*a.length)],E=[],usado=new Set();let n=0;
 const vago=(d,min)=>{while(!(dt(d).getDay()%6))d=mais(d,1);for(let i=0;i<60;i++){const h=um([8,9,10,11,13,14,15,16,17]);let ok=1;for(let k=0;k<Math.ceil(min/60);k++)if(usado.has(d+(h+k)))ok=0;if(ok){for(let k=0;k<Math.ceil(min/60);k++)usado.add(d+(h+k));return[d,hora(h*60)]}if(i%12===11)do d=mais(d,1);while(!(dt(d).getDay()%6))}return[d,'18:00']};
 const bota=(titulo,d0,min,v,o={})=>{const[d,h]=o.h?[d0,o.h]:vago(d0,min);E.push({id:'inv'+String(++n).padStart(4,'0'),titulo,desc:'',d,h,min,cor:'',serie:'',...o,v})};
 const P=[['Helena Marques',['toxina',4,'Botox'],['fibrina',6,'PRF']],['Beatriz Lobato',['toxina',5,'btx'],['facetas',7,'facetas']],['Renata Siqueira',['toxina',4,'Botox'],['micro',3,'microagulhamento'],['labios',12,'preench labial']],['Lúcia Ferraz',['fibrina',6,'rich fibrin'],['bio',12,'Sculptra']],['Joana Vidigal',['toxina',4,'toxina'],['labios',11,'lábios']],['Marina Prado',['fios',12,'fios PDO'],['toxina',5,'botox']],['Mariana Prado',['toxina',4,'botox']],['Teresa Amaral',['bio',12,'bioestimulador'],['fibrina',5,'PRF']],['Paulo Teles',['clareamento',12,'clareamento']],['Inês Bastos',['facetas',6,'manutenção facetas'],['toxina',4,'Botox']],['Sílvia Rezende',['toxina',4,'BOTOX'],['preenchimento',12,'preenchimento']],['Renata Quintela',['bioforce',6,'Bioforce']],['Dóris Valverde',['toxina',4,'botox'],['fios',13,'fio']]];
 const forma=[(a,p)=>`${a} - ${p}`,(a,p)=>`${p} ${a}`,(a,p)=>`${a} ${p}`,(a,p)=>`${a} (${p})`,(a,p)=>`${p} - ${a}`,(a,p)=>`${a.toUpperCase()} - ${p.toUpperCase()}`,(a,p)=>`${a} | ${p} ok`,(a,p)=>`${a.toLowerCase()} ${p.toLowerCase()}`];
 const COR={toxina:'3'};
 for(const[nome,...T]of P){const f1=um(forma);bota(um([`${nome} - avaliação`,`Avaliação ${nome}`,`${nome} 1ª consulta`]),mais(HOJE,-740+Math.floor(rnd()*40)),60,[nome,'avaliacao','feita']);
  for(const[t,m,ap]of T)for(let d=mais(HOJE,-690+Math.floor(rnd()*60));d<mais(HOJE,100);d=mais(d,Math.round(m*30.4+(rnd()-.5)*24))){const r=rnd(),f=rnd()<.7?f1:um(forma);let s=d<HOJE?'feita':'aconfirmar',ti=f(nome,ap);if(/ ok$/.test(ti)&&d>=HOJE)s='confirmada';if(d<HOJE&&r<.05){ti+=' FALTOU';s='faltou'}else if(d<HOJE&&r<.09){ti+=' - desmarcou';s='cancelada'}bota(ti,d,TRAT[t][2],[nome,t,s],{cor:COR[t]||''})}}
 // casos difíceis, escritos à mão
 const d=k=>mais(HOJE,k);
 bota('Renata S. retorno',d(-200),30,['Renata Siqueira','retorno','feita']);bota('Renata botox',d(-333),30,['?','toxina','feita']);bota('Helena',d(-58),30,['Helena Marques','toxina','feita'],{cor:'3'});bota('Helena Marqes - botox',d(-455),30,['Helena Marques','toxina','feita'],{cor:'3'});
 bota('Botox + preenchimento labial Sílvia Rezende',d(-120),90,['Sílvia Rezende','toxina','feita']);bota('Dóris V. (19) 99999-0101 botox',d(-77),30,['Dóris Valverde','toxina','feita']);bota('Dóris Valverde fios 10 fios (19) 99999-0101',d(-300),60,['Dóris Valverde','fios','feita']);
 bota('Sofia (indicação da Helena)',d(-15),60,['Sofia','consulta','feita']);bota('Marta e Olavo - avaliação',d(-90),60,['?','avaliacao','feita']);bota('Paciente nova 14h',d(-40),60,['?','','feita']);bota('Botox',d(-66),30,['?','toxina','feita'],{cor:'3'});
 for(const[a,k]of[['Beatriz Lobato',-410],['Joana Vidigal',-280],['Lúcia Ferraz',-190],['Teresa Amaral',-95]])bota(`${a} exossomos`,d(k),45,[a,'consulta','feita']);
 bota('Paulo Teles - lentes',d(-150),120,['Paulo Teles','consulta','feita']);bota('Inês Bastos lentes ajuste',d(-20),60,['Inês Bastos','consulta','feita']);
 for(let k=-721;k<60;k+=14)bota('Aula na Unique',mais(d(k),(9-dt(d(k)).getDay())%7),240,null,{h:'14:00',serie:'serie-aula'});
 for(let k=-60;k<30;k+=7)bota('Almoço',mais(d(k),(10-dt(d(k)).getDay())%7),60,null,{h:'12:00',serie:'serie-almoco'});
 bota('Férias',d(-170),1440,null,{h:'00:00',diaTodo:1});bota('Aniversário da Renata',d(-30),1440,null,{h:'00:00',diaTodo:1});bota('Buscar lab',d(-33),30,null);bota('Reunião contador',d(-12),60,null);bota('Unha',d(-9),60,null);bota('Eliane Laboratório',d(-44),30,null);
 return E.sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h))}
