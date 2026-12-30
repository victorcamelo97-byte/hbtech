/* Página pública de status da OS. Só lê o andamento pela função os_status do Supabase. */
(function(){
var SB_URL="https://sbgrstbmqefevhpkpnpp.supabase.co",SB_KEY="sb_publishable_pomJPfqH9f0O-hq3SfVHcQ_ZZH1t51R";
var ETAPAS=[["Recebido","Recebido"],["Em análise","Em análise"],["Em reparo","Em reparo"],["Pronto","Pronto para retirada"],["Entregue","Entregue"]];
var m=document.getElementById("m"),tok=(location.hash||"").replace(/^#/,"").replace(/^t=/,""),timer=0;

function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function brl(v){return Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function quando(iso){var d=new Date(iso);if(isNaN(d))return "";
 try{return d.toLocaleString("pt-BR",{timeZone:"America/Recife",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).replace(".","")}catch(e){return d.toLocaleString("pt-BR")}}
function zap(tel,num){var d=String(tel||"").replace(/\D/g,"");if(!d)return "";if(d.length<=11)d="55"+d;return "https://wa.me/"+d+"?text="+encodeURIComponent("Olá! Quero falar sobre a minha OS nº "+num+".")}
function fone(tel){var d=String(tel||"").replace(/\D/g,"");if(d.length===11)return "("+d.slice(0,2)+") "+d.slice(2,7)+"-"+d.slice(7);if(d.length===10)return "("+d.slice(0,2)+") "+d.slice(2,6)+"-"+d.slice(6);return tel||""}

function aviso(t,s){m.textContent="";m.appendChild(el("h1",0,t));m.appendChild(el("p","sub",s))}

function desenha(o){
 var at=-1;ETAPAS.forEach(function(e,i){if(e[0]===o.status)at=i});if(at<0)at=0;
 var h=o.hist||{};if(!h.Recebido&&o.data)h.Recebido=o.data;
 var txt=[["Recebemos seu aparelho","Ele já está registrado na loja e entra na fila de análise."],
  ["Estamos analisando","O técnico está conferindo o defeito antes de começar o conserto."],
  ["Seu aparelho está em reparo","O conserto já começou. Você não precisa fazer nada agora."],
  ["Pronto para retirada","Seu aparelho está pronto. Venha buscar no horário da loja."],
  ["Aparelho entregue","Obrigado pela confiança. A garantia de "+(o.garantia||"90")+" dias começou na entrega."]][at];
 if(at===2&&/iphone/i.test(o.aparelho||""))txt[0]="Seu iPhone está em reparo";
 m.textContent="";
 var top=el("div");top.appendChild(el("div","k","Ordem de serviço nº "+o.num));top.appendChild(el("h1",0,txt[0]));top.appendChild(el("p","sub",txt[1]));m.appendChild(top);

 var dev=[o.aparelho,o.mem,o.cor].filter(Boolean).join(" · "),c=el("div","card");
 if(dev)c.appendChild(el("b",0,dev));
 var linha=[o.servico,o.nome?"Cliente: "+o.nome:""].filter(Boolean).join(" · ");if(linha)c.appendChild(el("span",0,linha));
 if(dev||linha)m.appendChild(c);

 var ol=el("ol");ol.setAttribute("aria-label","Etapas do conserto");
 ETAPAS.forEach(function(e,i){var li=el("li",i<at?"feita":i===at?"atual":""),r=el("div","rail");r.appendChild(el("div","dot"));r.appendChild(el("div","ln"));li.appendChild(r);
  var tx=el("div","tx");tx.appendChild(el("b",0,e[1]));
  var q=i<=at?(h[e[0]]?quando(h[e[0]]):"Concluída"):"Ainda não";if(i===at)q=(h[e[0]]?quando(h[e[0]]):"Agora")+" · etapa atual";
  tx.appendChild(el("small",0,q));li.appendChild(tx);ol.appendChild(li)});
 m.appendChild(ol);

 var tiles=el("div","tiles"),falta=Math.max(0,(o.valor||0)-(o.sinal||0));
 function tile(a,b){var t=el("div","tile");t.appendChild(el("small",0,a));t.appendChild(el("b",0,b));tiles.appendChild(t)}
 if(at>=3&&h[ETAPAS[at][0]])tile(at===4?"Entregue em":"Ficou pronto em",quando(h[ETAPAS[at][0]]));
 else if(at<3&&o.prev)tile("Previsão de entrega",o.prev);
 if(o.valor>0)tile(o.pago?"Pagamento":"Falta pagar",o.pago?"Quitado":brl(falta));
 if(tiles.childNodes.length)m.appendChild(tiles);
 if(o.valor>0)m.appendChild(el("p","mini","Valor do serviço: "+brl(o.valor)+(o.sinal>0?" · sinal pago: "+brl(o.sinal):"")));

 var emp=o.emp||{},w=zap(emp.tel,o.num);
 if(w){var a=el("a","btn",at===3?"Combinar a retirada":"Falar com a loja");a.href=w;a.target="_blank";a.rel="noopener noreferrer";m.appendChild(a)}
 var d=new Date();m.appendChild(el("p","foot",[emp.nome||"HBTECH",fone(emp.tel)].filter(Boolean).join(" · ")+" · atualizado às "+("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)));
 document.title=txt[0]+" · OS "+o.num;
}

function carrega(){
 if(!/^[A-Za-z0-9]{20,40}$/.test(tok)){aviso("Link incompleto","Confira se o link foi copiado inteiro ou peça um novo link à loja.");return}
 fetch(SB_URL+"/rest/v1/rpc/os_status",{method:"POST",headers:{"apikey":SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({p_token:tok}),referrerPolicy:"no-referrer",cache:"no-store"})
 .then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json()})
 .then(function(o){
  if(!o||!o.ok){clearInterval(timer);if(o&&o.expirado)aviso("Este link expirou","O acompanhamento fica disponível por 30 dias depois da entrega. Fale com a loja se precisar de algo.");else aviso("Link não encontrado","Este link foi trocado ou não existe. Peça um novo link à loja.");return}
  desenha(o)})
 .catch(function(){if(!m.querySelector("ol"))aviso("Sem conexão","Não consegui carregar agora. Confira a internet e abra o link de novo.")});
}
carrega();
timer=setInterval(function(){if(document.visibilityState==="visible")carrega()},60000);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")carrega()});
window.addEventListener("hashchange",function(){tok=(location.hash||"").replace(/^#/,"").replace(/^t=/,"");carrega()});
})();
