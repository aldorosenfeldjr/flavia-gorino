// Tudo aqui é inventado. Os prazos de retorno são exemplos: quem define é a Dra. Flávia.
const AREAS={sorriso:'Sorriso',rosto:'Rosto',pele:'Pele'};
const TRAT={ // nome, área, duração em minutos, meses (exemplo; 0 = não mostra). Em estética é a duração típica do efeito; em preventivo, o intervalo do lembrete
 facetas:['Facetas em resina','sorriso',120,0],porcelana:['Facetas de porcelana','sorriso',90,0],reabilitacao:['Reabilitação oral','sorriso',90,0],clareamento:['Clareamento','sorriso',60,12],implante:['Próteses e implantes','sorriso',90,0],gengiva:['Plástica gengival','sorriso',60,0],limpeza:['Limpeza','sorriso',45,4],
 labios:['Preenchimento labial','rosto',60,12],liplift:['Lip lift','rosto',90,0],toxina:['Toxina botulínica','rosto',30,4],preenchimento:['Preenchimento facial','rosto',60,12],fios:['Fios de PDO','rosto',60,12],wlift:['WLIFT®','rosto',60,12],bichectomia:['Bichectomia','rosto',90,0],
 fibrina:['Rich Fibrin','pele',60,6],bio:['Bioestimuladores de colágeno','pele',60,12],bioforce:['BIOFORCE®','pele',60,6],micro:['Microagulhamento','pele',60,3],
 avaliacao:['Avaliação','',60,0],retorno:['Retorno','',30,0],consulta:['Consulta','',60,0]};
// Regra da Dra. Flávia: só o que é preventivo gera mensagem de lembrete. Em estética ninguém é chamado; a paciente vê a duração quando entra e decide.
const PREVENTIVO=new Set(['limpeza']);
const SIT={aconfirmar:'A confirmar',confirmada:'Confirmada',feita:'Feita',faltou:'Faltou',cancelada:'Cancelada'};
function exemplo(dia){ // dia(k): data do k-ésimo dia útil a partir de hoje
 const P=[['helena','Helena Marques',46],['beatriz','Beatriz Lobato',38],['renata','Renata Siqueira',52],['otavio','Otávio Brandão',49],['lucia','Lúcia Ferraz',61],['camila','Camila Antunes',33],['marina','Marina Prado',41],['paulo','Paulo Teles',57],['joana','Joana Vidigal',36],['teresa','Teresa Amaral',64],['clara','Clara Nogueira',29],['ines','Inês Bastos',55]].map(([id,nome,idade])=>({id,nome,idade,nota:''}));
 P[0].nota='Prefere o fim da manhã.';P[3].nota='Vem de Valinhos, avisar com antecedência.';P[4].nota='Gosta de ouvir cada passo antes.';
 let n=0;const c=(p,t,k,h,s,feito='',prox='',nota='')=>({id:'c'+(++n),p,t,d:dia(k),h,min:TRAT[t][2],s,feito,prox,nota});
 const C=[
  // hoje
  c('helena','toxina',0,'09:00','confirmada'),c('otavio','reabilitacao',0,'10:00','confirmada'),c('camila','avaliacao',0,'13:30','aconfirmar'),c('lucia','fibrina',0,'15:00','confirmada'),c('joana','labios',0,'16:30','aconfirmar'),
  // próximos dias
  c('beatriz','facetas',1,'09:00','confirmada'),c('teresa','bio',1,'14:00','aconfirmar'),c('paulo','clareamento',1,'16:00','aconfirmar'),c('clara','avaliacao',2,'10:00','confirmada'),c('marina','fios',3,'11:00','aconfirmar'),c('otavio','reabilitacao',5,'10:00','aconfirmar'),c('helena','fibrina',8,'11:00','aconfirmar'),c('ines','avaliacao',6,'15:00','confirmada'),
  // dias passados
  c('marina','avaliacao',-1,'09:00','feita','Conversa e fotos iniciais.','Fios de PDO.'),c('paulo','avaliacao',-1,'14:00','feita','Avaliação do sorriso.','Clareamento.'),c('clara','avaliacao',-2,'11:00','faltou'),c('teresa','avaliacao',-3,'10:00','feita','Avaliação da pele.','Bioestimulador.'),
  // histórico
  c('helena','toxina',-84,'11:00','feita','Aplicação em testa e olhar.','Repetir em cerca de quatro meses.','Gostou do resultado mais leve.'),c('helena','fibrina',-150,'11:00','feita','Primeira sessão no rosto.','Nova sessão em seis meses.'),c('helena','avaliacao',-158,'10:00','feita','Primeira conversa e plano.','Começar pela pele.'),
  c('otavio','reabilitacao',-10,'10:00','feita','Ajuste da mordida e provisórios.','Prova das peças.'),c('otavio','avaliacao',-22,'09:00','feita','Fotos, escaneamento e plano.','Provisórios.'),
  c('lucia','fibrina',-128,'15:00','feita','Sessão no rosto e no pescoço.','Repetir em seis meses.'),c('lucia','bio',-250,'15:00','feita','Bioestimulador no rosto.','Reavaliar em um ano.'),
  c('beatriz','avaliacao',-9,'09:00','feita','Ensaio do sorriso.','Facetas em resina.'),c('beatriz','toxina',-91,'17:00','feita','Aplicação em testa.','Repetir em quatro meses.'),
  c('renata','toxina',-88,'10:00','feita','Aplicação em testa e pescoço.','Repetir em quatro meses.'),c('renata','micro',-70,'10:00','feita','Sessão no rosto.','Repetir em três meses.'),c('renata','labios',-270,'10:00','feita','Hidratação dos lábios.','Reavaliar em um ano.'),
  c('joana','toxina',-80,'16:00','feita','Aplicação em testa.','Repetir em quatro meses.'),c('ines','facetas',-134,'09:00','feita','Facetas nos seis dentes da frente.','Revisão em seis meses.'),
  c('lucia','limpeza',-82,'09:00','feita','Limpeza e orientação.'),c('paulo','limpeza',-96,'09:00','feita','Limpeza e orientação.'),c('helena','limpeza',-40,'09:00','feita','Limpeza e orientação.'),
  c('camila','clareamento',-256,'14:00','feita','Clareamento finalizado.','Reavaliar em um ano.')];
 return{P,C,
  // compromissos que a Dra. Flávia criou direto no Google Agenda e o sistema ainda não ligou a uma ficha
  G:[{id:'g1',titulo:'Renata S. retorno',d:dia(2),h:'14:00',min:60},{id:'g2',titulo:'Sofia (indicação da Helena)',d:dia(4),h:'09:00',min:60},{id:'g3',titulo:'Almoço',d:dia(0),h:'12:00',min:60,pessoal:1},{id:'g4',titulo:'Aula na Unique',d:dia(3),h:'14:00',min:240,pessoal:1}],
  R:[{id:'r1',nome:'Alice Moura',t:'fios',quando:'De manhã, terça ou quinta',de:'site'},{id:'r2',p:'renata',t:'toxina',quando:'À tarde, qualquer dia',de:'area'}],
  chamados:{},ret:Object.fromEntries(Object.entries(TRAT).map(([k,v])=>[k,v[3]])),google:true}}
