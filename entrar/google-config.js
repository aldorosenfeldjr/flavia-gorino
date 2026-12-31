// ID do cliente criado no Google Cloud (termina em .apps.googleusercontent.com). Não é senha.
// Nunca colocar aqui a "chave secreta do cliente": este teste não usa.
const GOOGLE_CLIENT_ID='514103559748-9puon33rt22v9909ti048jdc45iubnd4.apps.googleusercontent.com';
// true só na cópia publicada em /admin (site/publicar.sh troca e tira os e-mails): lá não há banco, e quem barra outras contas é o Google, em modo de teste.
const PUBLICO=true;
// Quem administra. No teste com o Google, só entra quem está nesta lista. No sistema real ela fica no banco, conferida no servidor.
const ADMINS=[{id:'flavia',nome:'Dra. Flávia',ini:'FG'},{id:'aldo',nome:'Aldo',ini:'AR'}];
// false: a importação lê uma agenda inventada que o próprio sistema cria no Google. true: pede permissão para LER as agendas da pessoa.
// Só ligar com o banco de dados protegido no ar (ver "Segurança" em SISTEMA.md): a agenda da Flávia tem pacientes de verdade.
const LEITURA_REAL=false;
