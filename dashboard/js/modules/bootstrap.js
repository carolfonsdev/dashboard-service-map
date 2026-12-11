// Inicialização offline-first do dashboard. Deve ser carregada por último.
let ultimoTimestamp=null;
let tentativasOffline=0;
const MAX_TENTATIVAS_ANTES_OFFLINE=2;

document.getElementById("useLocalSnapshot").addEventListener("click",()=>{
  document.body.classList.add("source-selected");
  document.querySelector(".shell").removeAttribute("inert");
  document.getElementById("authGate").setAttribute("aria-hidden","true");
  document.getElementById("search").focus({preventScroll:true});
});

document.getElementById("changeSource").addEventListener("click",()=>{
  closePanel();
  closeSrv();
  document.body.classList.remove("source-selected");
  document.querySelector(".shell").setAttribute("inert","");
  document.getElementById("authGate").removeAttribute("aria-hidden");
  document.getElementById("useLocalSnapshot").focus({preventScroll:true});
});

setEstado("sem-dados","Carregando…");
const temDadosJS=tentarDadosJS();
if(!temDadosJS){
  setEstado("sem-dados","O watcher ainda não gerou o primeiro snapshot");
  document.getElementById("dropLink").style.display="inline";
}
pollServidor();
setInterval(pollServidor,5000);
