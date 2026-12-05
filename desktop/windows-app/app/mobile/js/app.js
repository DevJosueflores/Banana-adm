/* Banana ADM Mobile — JavaScript */

/* ================= helpers ================= */
var $ = function(s){ return document.querySelector(s); };
var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function pad(n){ return String(n).padStart(2,"0"); }
function dstr(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function todayStr(){ return dstr(new Date()); }
function addDays(n){ var d=new Date(); d.setDate(d.getDate()+n); return dstr(d); }
function fmtDate(iso){ if(!iso) return "—"; var p=iso.split("-"); return p[2]+"/"+p[1]+"/"+p[0]; }
function BRL(v){ return (Number(v)||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); }
function initials(name){ var parts=(name||"?").trim().split(/\s+/); return (parts[0][0]+(parts.length>1?parts[parts.length-1][0]:"")).toUpperCase(); }
function toast(msg){
  var t=document.createElement("div"); t.className="toast";
  t.innerHTML='<span class="dot"></span>'+esc(msg);
  $("#toast-root").appendChild(t);
  setTimeout(function(){ t.remove(); }, 3400);
}
function msg(el, text, ok){
  var box=$(el); if(!box) return;
  box.innerHTML = text ? '<div class="'+(ok?"form-ok":"form-error")+'">'+esc(text)+"</div>" : "";
}

/* ================= data (em memória, por conta) ================= */
var users = [];
var currentUser = null;
var finFilter = "todos";
var searchTerm = "";
var resetTarget = null;

function seedDemo(){
  var clients = [
    {id:"c1", name:"Carlos Mendes", phone:"(51) 99988-1122", email:"carlos@email.com", doc:"123.456.789-00"},
    {id:"c2", name:"Mariana Costa", phone:"(51) 98877-3344", email:"mariana@email.com", doc:"987.654.321-00"},
    {id:"c3", name:"João Silva", phone:"(51) 97766-5566", email:"joao@email.com", doc:"456.789.123-00"}
  ];
  function tx(type, clientId, desc, value, dueOff, paid, method){
    return { id: uid()+Math.random().toString(36).slice(2,5), type:type, clientId:clientId, desc:desc,
      value:value, due:addDays(dueOff), paid:!!paid, paidDate: paid? addDays(dueOff): null,
      method: paid? (method||"Pix") : null, created: Date.now() };
  }
  var txs = [
    tx("receita","c1","Mensalidade",350,-2,true),
    tx("receita","c2","Serviço",250,3,false),
    tx("despesa",null,"Fornecedor XYZ — Pagamento",480,-1,true,"Transferência"),
    tx("receita","c3","Mensalidade",350,-5,true),
    tx("receita","c1","Consultoria",1200,-10,true),
    tx("receita","c2","Mensalidade",890,-12,false),
    tx("despesa",null,"Aluguel do escritório",1500,-8,true,"Boleto"),
    tx("receita","c3","Projeto site novo",2400,-20,true,"Transferência"),
    tx("despesa",null,"Internet fibra",149.9,-15,true,"Pix"),
    tx("receita","c1","Manutenção mensal",700,-25,true),
    tx("receita","c3","Mensalidade",950,6,false),
    tx("despesa",null,"Material de escritório",320,-3,true,"Cartão")
  ];
  return { clients:clients, txs:txs };
}
var demoData = seedDemo();
users.push({ id:uid(), name:"Admin", email:"demo@bananaadm.com", pass:"banana123",
  clients:demoData.clients, txs:demoData.txs, recovery:null });

function findUser(email){ email=(email||"").trim().toLowerCase();
  for(var i=0;i<users.length;i++){ if(users[i].email===email) return users[i]; } return null; }
function clientById(u,id){ for(var i=0;i<u.clients.length;i++){ if(u.clients[i].id===id) return u.clients[i]; } return null; }
function txStatus(tx){
  if(tx.paid) return "pago";
  if(tx.type==="receita" && tx.due < todayStr()) return "vencido";
  return "pendente";
}
function statusChip(st){
  if(st==="pago") return '<span class="chip chip-pago">Pago</span>';
  if(st==="vencido") return '<span class="chip chip-vencido">Vencido</span>';
  return '<span class="chip chip-pendente">Pendente</span>';
}
function totals(u){
  var t={ saldo:0, entradasMes:0, saidasMes:0, receber:0, pendentes:0, vencidos:0, vencidoValor:0, recebido:0, cobrado:0, pagoDespesas:0 };
  var now=new Date(), ym=now.getFullYear()+"-"+pad(now.getMonth()+1);
  u.txs.forEach(function(tx){
    var st=txStatus(tx);
    if(tx.type==="receita"){
      t.cobrado+=tx.value;
      if(tx.paid){ t.recebido+=tx.value; t.saldo+=tx.value;
        if(tx.paidDate && tx.paidDate.slice(0,7)===ym) t.entradasMes+=tx.value; }
      else { t.receber+=tx.value; t.pendentes++;
        if(st==="vencido"){ t.vencidos++; t.vencidoValor+=tx.value; } }
    } else {
      if(tx.paid){ t.pagoDespesas+=tx.value; t.saldo-=tx.value;
        if(tx.paidDate && tx.paidDate.slice(0,7)===ym) t.saidasMes+=tx.value; }
    }
  });
  return t;
}
function clientTotals(u, cid){
  var ct={ cobrado:0, recebido:0, receber:0, vencido:false };
  u.txs.forEach(function(tx){
    if(tx.type!=="receita" || tx.clientId!==cid) return;
    ct.cobrado+=tx.value;
    if(tx.paid) ct.recebido+=tx.value; else { ct.receber+=tx.value; if(txStatus(tx)==="vencido") ct.vencido=true; }
  });
  return ct;
}

/* ================= view switching ================= */
var PAGES = ["dashboard","clientes","financeiro","relatorios","config","suporte","mais"];
function showLanding(){ $("#view-landing").classList.remove("hidden"); $("#view-auth").classList.add("hidden"); $("#view-app").classList.add("hidden"); window.scrollTo(0,0); }
function showAuth(which){
  $("#view-landing").classList.add("hidden"); $("#view-app").classList.add("hidden"); $("#view-auth").classList.remove("hidden");
  ["form-login","form-register","form-forgot","form-reset"].forEach(function(id){ $("#"+id).classList.add("hidden"); });
  $("#form-"+which).classList.remove("hidden");
  window.scrollTo(0,0);
}
function showApp(){
  $("#view-landing").classList.add("hidden"); $("#view-auth").classList.add("hidden"); $("#view-app").classList.remove("hidden");
  window.scrollTo(0,0);
  renderAll(); navTo("dashboard");
}
function navTo(page){
  PAGES.forEach(function(p){ $("#page-"+p).classList.toggle("hidden", p!==page); });
  var active = (page==="config"||page==="suporte") ? "mais" : page;
  $$(".bottom-nav .bnav").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-nav")===active); });
  if(page==="dashboard"){ drawChart(); }
  window.scrollTo(0,0);
}
document.addEventListener("click", function(e){
  var go = e.target.closest("[data-go]");
  if(go){ e.preventDefault(); var g=go.getAttribute("data-go");
    if(g==="landing") showLanding();
    else if(g==="demo"){ var d=findUser("demo@bananaadm.com"); if(d){ currentUser=d; showApp(); toast("Você entrou na conta demo. Explore à vontade!"); } }
    else showAuth(g);
    return; }
  var nav = e.target.closest("[data-nav]");
  if(nav && currentUser){ e.preventDefault(); navTo(nav.getAttribute("data-nav")); }
});

/* ================= auth ================= */
$("#form-login").addEventListener("submit", function(e){
  e.preventDefault();
  var email=$("#login-email").value, pass=$("#login-pass").value;
  var u=findUser(email);
  if(!u || u.pass!==pass){ msg("#login-msg","E-mail ou senha incorretos. Confira e tente de novo."); return; }
  currentUser=u; msg("#login-msg",""); showApp(); toast("Bem-vindo, "+u.name.split(" ")[0]+"!");
});
$("#form-register").addEventListener("submit", function(e){
  e.preventDefault();
  var name=$("#reg-name").value.trim(), email=$("#reg-email").value.trim().toLowerCase(),
      p1=$("#reg-pass").value, p2=$("#reg-pass2").value;
  if(name.length<2){ msg("#register-msg","Informe seu nome."); return; }
  if(findUser(email)){ msg("#register-msg","Já existe uma conta com esse e-mail. Faça login ou recupere a senha."); return; }
  if(p1.length<6){ msg("#register-msg","A senha precisa ter pelo menos 6 caracteres."); return; }
  if(p1!==p2){ msg("#register-msg","As senhas não conferem. Digite a mesma senha nos dois campos."); return; }
  var u={ id:uid(), name:name, email:email, pass:p1, clients:[], txs:[], recovery:null };
  users.push(u); currentUser=u; showApp(); toast("Conta criada! Bem-vindo ao Banana ADM, "+name.split(" ")[0]+".");
});
$("#form-forgot").addEventListener("submit", function(e){
  e.preventDefault();
  var u=findUser($("#forgot-email").value);
  if(!u){ msg("#forgot-msg","Não encontramos conta com esse e-mail. Confira o endereço ou crie uma conta."); return; }
  var code=String(Math.floor(100000+Math.random()*900000));
  u.recovery={ code:code, expires:Date.now()+30*60*1000 };
  resetTarget=u;
  $("#reset-code-box").innerHTML='<div class="code-box"><div class="code">'+code+'</div><p>Código de recuperação da conta '+esc(u.email)+' · válido por 30 minutos</p></div>';
  msg("#reset-msg",""); showAuth("reset");
});
$("#form-reset").addEventListener("submit", function(e){
  e.preventDefault();
  var code=$("#reset-code").value.trim(), p1=$("#reset-pass").value, p2=$("#reset-pass2").value;
  if(!resetTarget || !resetTarget.recovery){ msg("#reset-msg","Gere um código de recuperação primeiro."); return; }
  if(Date.now()>resetTarget.recovery.expires){ msg("#reset-msg","Esse código expirou (validade de 30 minutos). Gere um novo código."); return; }
  if(code!==resetTarget.recovery.code){ msg("#reset-msg","Código incorreto. Confira os 6 dígitos e tente de novo."); return; }
  if(p1.length<6){ msg("#reset-msg","A nova senha precisa ter pelo menos 6 caracteres."); return; }
  if(p1!==p2){ msg("#reset-msg","As senhas não conferem."); return; }
  resetTarget.pass=p1; resetTarget.recovery=null;
  showAuth("login"); msg("#login-msg","Senha redefinida com sucesso! Entre com a nova senha.", true);
  $("#login-email").value=resetTarget.email; resetTarget=null;
});
$$(".js-logout").forEach(function(b){ b.addEventListener("click", function(){
  currentUser=null; closeModal(); showLanding(); toast("Você saiu da conta.");
}); });

/* ================= bottom sheets ================= */
function closeModal(){ $("#modal-root").innerHTML=""; }
function openSheet(html){
  $("#modal-root").innerHTML='<div class="sheet-back"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>'+html+'</div></div>';
  var back=$("#modal-root .sheet-back");
  back.addEventListener("click", function(e){ if(e.target===back) closeModal(); });
}
function openBellSheet(){
  var u=currentUser; if(!u) return;
  var over=u.txs.filter(function(tx){ return txStatus(tx)==="vencido"; });
  var h='<h3>Pagamentos vencidos</h3><p class="msub">'+(over.length? over.length+(over.length===1?" pagamento passou":" pagamentos passaram")+" do vencimento sem pagar." : "Nenhum pagamento vencido. Tudo em dia!")+'</p>';
  over.forEach(function(tx){
    var c=clientById(u,tx.clientId);
    h+='<button class="bell-item" data-bell-tx="'+tx.id+'"><span><b>'+esc(c?c.name:tx.desc)+'</b><span>'+esc(tx.desc)+' · '+BRL(tx.value)+' · venceu '+fmtDate(tx.due)+'</span></span></button>';
  });
  h+='<button class="btn btn-ghost btn-block" id="m-close">Fechar</button>';
  openSheet(h);
  $("#m-close").addEventListener("click", closeModal);
  $$("#modal-root [data-bell-tx]").forEach(function(b){ b.addEventListener("click", function(){
    closeModal(); finFilter="vencidos"; syncFinChips(); navTo("financeiro"); renderFinanceiro();
  }); });
}
$("#btn-bell").addEventListener("click", openBellSheet);

function openActionSheet(){
  openSheet('<h3>Novo lançamento</h3><p class="msub">O que você quer registrar agora?</p>'
    +'<button class="sheet-item" id="as-cliente"><span class="mic" style="background:var(--ink)"><svg viewBox="0 0 24 24" fill="none" stroke="#FFC800" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M18.5 5v6M15.5 8h6"/></svg></span><span><b>Novo cliente</b><span>Cadastrar nome, telefone e e-mail</span></span></button>'
    +'<button class="sheet-item" id="as-receita"><span class="mic" style="background:var(--yellow)"><svg viewBox="0 0 24 24" fill="none" stroke="#161616" stroke-width="2"><path d="M12 2v20M17 6.5c-.8-1.2-2.6-2-5-2-3 0-5 1.4-5 3.5 0 4.8 10 2.6 10 7 0 2.1-2 3.5-5 3.5-2.4 0-4.2-.8-5-2"/></svg></span><span><b>Nova receita</b><span>Cobrança de um cliente, com vencimento</span></span></button>'
    +'<button class="sheet-item" id="as-despesa"><span class="mic" style="background:var(--ink)"><svg viewBox="0 0 24 24" fill="none" stroke="#FFC800" stroke-width="2"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/></svg></span><span><b>Nova despesa</b><span>Aluguel, fornecedor, internet...</span></span></button>'
    +'<button class="btn btn-ghost btn-block" id="m-close">Cancelar</button>');
  $("#m-close").addEventListener("click", closeModal);
  $("#as-cliente").addEventListener("click", function(){ openClientModal(null); });
  $("#as-receita").addEventListener("click", function(){ openTxModal("receita"); });
  $("#as-despesa").addEventListener("click", function(){ openTxModal("despesa"); });
}
$("#btn-fab").addEventListener("click", openActionSheet);

/* ================= dashboard ================= */
function txIcon(tx){
  if(tx.type==="despesa") return { bg:"#FDECEC", svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#E5484D" stroke-width="2"><path d="M7 17L17 7M9 7h8v8"/></svg>' };
  if(tx.paid) return { bg:"#E8EFFD", svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/></svg>' };
  return { bg:"#FFF3C4", svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#B8860B" stroke-width="2"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3.5 8.5L12 13l8.5-4.5"/></svg>' };
}
function txRowHTML(u, tx){
  var c = tx.clientId ? clientById(u, tx.clientId) : null;
  var title = c ? c.name : tx.desc;
  var sub = c ? tx.desc : "Despesa";
  var st = txStatus(tx);
  var ic = txIcon(tx);
  var val = (tx.type==="receita" ? (tx.paid?"+ ":"") : "− ") + BRL(tx.value);
  return '<div class="tx-row"><span class="tx-ic" style="background:'+ic.bg+'">'+ic.svg+'</span>'
    + '<span class="tx-main"><b>'+esc(title)+'</b><span>'+esc(sub)+' · vence '+fmtDate(tx.due)+(tx.paid&&tx.paidDate?' · pago em '+fmtDate(tx.paidDate):'')+'</span></span>'
    + '<span class="tx-side"><span class="tx-val '+(tx.type==="receita"?"pos":"neg")+'">'+val+'</span>' + statusChip(st) + '</span></div>';
}
function renderDashboard(){
  var u=currentUser; if(!u) return;
  var t=totals(u);
  $("#greet-title").textContent="Olá, "+u.name.split(" ")[0]+"!";
  $("#topbar-name").textContent=u.name+" · Plano Pro";
  $("#avatar-initials").textContent=initials(u.name);
  $("#mais-avatar").textContent=initials(u.name);
  $("#mais-name").textContent=u.name;
  $("#mais-email").textContent=u.email;
  $("#stat-saldo").textContent=BRL(t.saldo);
  $("#stat-entradas").textContent=BRL(t.entradasMes);
  $("#stat-saidas").textContent=BRL(t.saidasMes);
  $("#stat-receber").textContent=BRL(t.receber);
  $("#stat-receber-sub").textContent=t.pendentes+(t.pendentes===1?" pagamento pendente":" pagamentos pendentes");
  $("#stat-vencidos").textContent=BRL(t.vencidoValor);
  $("#stat-vencidos-sub").textContent=t.vencidos? t.vencidos+(t.vencidos===1?" pagamento vencido":" pagamentos vencidos") : "Nenhum vencido";
  var badge=$("#bell-badge");
  if(t.vencidos>0){ badge.textContent=t.vencidos; badge.classList.remove("hidden"); } else badge.classList.add("hidden");
  var recent=u.txs.slice().sort(function(a,b){ return (b.due||"").localeCompare(a.due||""); }).slice(0,5);
  $("#recent-list").innerHTML = recent.length ? recent.map(function(tx){ return txRowHTML(u,tx); }).join("")
    : '<div class="empty"><b>Nenhuma movimentação ainda</b>Cadastre um cliente e registre a primeira receita.</div>';
}

/* ---- chart: últimos 30 dias, 6 faixas de 5 dias ---- */
function drawChart(){
  var u=currentUser, cv=$("#chart"); if(!u||!cv) return;
  var dpr=window.devicePixelRatio||1;
  var W=cv.clientWidth, H=230; if(!W) return;
  cv.width=W*dpr; cv.height=H*dpr;
  var ctx=cv.getContext("2d"); ctx.scale(dpr,dpr); ctx.clearRect(0,0,W,H);
  var groups=[]; var i;
  for(i=5;i>=0;i--){ var end=new Date(); end.setDate(end.getDate()-i*5); var start=new Date(end); start.setDate(start.getDate()-4);
    groups.push({ label: pad(start.getDate())+"/"+pad(start.getMonth()+1), from:dstr(start), to:dstr(end), inV:0, outV:0 }); }
  u.txs.forEach(function(tx){ groups.forEach(function(g){ if(tx.due>=g.from && tx.due<=g.to){ if(tx.type==="receita") g.inV+=tx.value; else g.outV+=tx.value; } }); });
  var max=0; groups.forEach(function(g){ max=Math.max(max,g.inV,g.outV); });
  if(max<=0) max=1000;
  var nice=Math.pow(10, Math.floor(Math.log10(max))); max=Math.ceil(max/nice)*nice;
  var padL=46, padR=10, padT=12, padB=28, iw=W-padL-padR, ih=H-padT-padB;
  ctx.font="10.5px Manrope"; ctx.fillStyle="#8a8a8a"; ctx.strokeStyle="#EFEFEA"; ctx.lineWidth=1;
  for(i=0;i<=4;i++){ var y=padT+ih-(ih*i/4); ctx.beginPath(); ctx.moveTo(padL,y); ctx.lineTo(W-padR,y); ctx.stroke();
    var val=max*i/4; ctx.fillText(val>=1000? "R$"+(val/1000)+"k" : "R$"+val, 2, y+4); }
  function pts(key){ return groups.map(function(g,idx){ return [padL + iw*(idx/(groups.length-1)), padT+ih-(ih*(g[key]/max))]; }); }
  function line(key, color, fill){
    var p=pts(key); ctx.beginPath(); p.forEach(function(pt,idx){ idx?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]); });
    if(fill){ var grad=ctx.createLinearGradient(0,padT,0,padT+ih); grad.addColorStop(0,"rgba(255,200,0,.35)"); grad.addColorStop(1,"rgba(255,200,0,0)");
      ctx.save(); ctx.lineTo(p[p.length-1][0], padT+ih); ctx.lineTo(p[0][0], padT+ih); ctx.closePath(); ctx.fillStyle=grad; ctx.fill(); ctx.restore();
      ctx.beginPath(); p.forEach(function(pt,idx){ idx?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]); }); }
    ctx.strokeStyle=color; ctx.lineWidth=2.6; ctx.lineJoin="round"; ctx.stroke();
    ctx.fillStyle=color; p.forEach(function(pt){ ctx.beginPath(); ctx.arc(pt[0],pt[1],4,0,7); ctx.fill(); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(pt[0],pt[1],1.8,0,7); ctx.fill(); ctx.fillStyle=color; });
  }
  line("inV","#F5B800",true); line("outV","#161616",false);
  ctx.fillStyle="#8a8a8a"; groups.forEach(function(g,idx){ var x=padL+iw*(idx/(groups.length-1)); ctx.fillText(g.label, x-12, H-9); });
}
window.addEventListener("resize", function(){ if(currentUser && !$("#page-dashboard").classList.contains("hidden")) drawChart(); });

/* ================= clientes ================= */
function renderClientes(){
  var u=currentUser; if(!u) return;
  var list=u.clients.slice();
  if(searchTerm){ var q=searchTerm.toLowerCase(); list=list.filter(function(c){ return c.name.toLowerCase().indexOf(q)>=0; }); }
  $("#clientes-sub").textContent = u.clients.length ? u.clients.length+(u.clients.length===1?" cliente cadastrado":" clientes cadastrados")+" — situação de cobrança de cada um." : "Cadastre seu primeiro cliente para começar a cobrar.";
  if(!list.length){ $("#clientes-list").innerHTML='<div class="empty"><b>'+(searchTerm?"Nenhum cliente encontrado":"Nenhum cliente ainda")+'</b>'+(searchTerm?"Tente outra busca.":"Toque no botão “+” e cadastre em segundos.")+'</div>'; return; }
  $("#clientes-list").innerHTML=list.map(function(c){
    var ct=clientTotals(u,c.id);
    var chip = ct.receber>0 ? (ct.vencido? '<span class="chip chip-vencido">Vencido</span>' : '<span class="chip chip-pendente">Devendo '+BRL(ct.receber)+'</span>') : '<span class="chip chip-pago">Em dia</span>';
    return '<div class="row-card"><div class="rc-top"><span class="avatar">'+esc(initials(c.name))+'</span>'
      +'<span class="grow"><b>'+esc(c.name)+'</b><div class="meta">'+esc(c.phone||"")+(c.email?' · '+esc(c.email):'')+(c.doc?'<br />'+esc(c.doc):'')+'</div></span>'+ chip +'</div>'
      +'<div class="meta" style="margin-top:10px">Recebido: <b style="color:var(--green)">'+BRL(ct.recebido)+'</b> · A receber: <b>'+BRL(ct.receber)+'</b> · Cobrado: <b>'+BRL(ct.cobrado)+'</b></div>'
      +'<div class="rc-actions"><button class="mini-btn primary" data-act="nova-receita" data-id="'+c.id+'">+ Receita</button>'
      +'<button class="mini-btn" data-act="edit-cliente" data-id="'+c.id+'">Editar</button>'
      +'<button class="mini-btn danger" data-act="del-cliente" data-id="'+c.id+'">Excluir</button></div></div>';
  }).join("");
}

/* ================= financeiro ================= */
function syncFinChips(){ $$("#fin-filters .fchip").forEach(function(ch){ ch.classList.toggle("active", ch.getAttribute("data-filter")===finFilter); }); }
$("#fin-filters").addEventListener("click", function(e){
  var ch=e.target.closest("[data-filter]"); if(!ch) return;
  finFilter=ch.getAttribute("data-filter"); syncFinChips(); renderFinanceiro();
});
function renderFinanceiro(){
  var u=currentUser; if(!u) return;
  var list=u.txs.slice().sort(function(a,b){ return (b.due||"").localeCompare(a.due||""); });
  list=list.filter(function(tx){
    var st=txStatus(tx);
    if(finFilter==="devendo") return tx.type==="receita" && !tx.paid;
    if(finFilter==="vencidos") return st==="vencido";
    if(finFilter==="pagos") return tx.paid;
    if(finFilter==="saidas") return tx.type==="despesa";
    return true;
  });
  if(searchTerm){ var q=searchTerm.toLowerCase();
    list=list.filter(function(tx){ var c=tx.clientId?clientById(u,tx.clientId):null;
      return tx.desc.toLowerCase().indexOf(q)>=0 || (c && c.name.toLowerCase().indexOf(q)>=0); }); }
  if(!list.length){ $("#fin-list").innerHTML='<div class="empty"><b>Nada por aqui</b>Nenhum lançamento neste filtro. Registre uma receita ou despesa para começar.</div>'; return; }
  $("#fin-list").innerHTML=list.map(function(tx){
    var c=tx.clientId?clientById(u,tx.clientId):null;
    var st=txStatus(tx);
    var ic=txIcon(tx);
    var payBtn = tx.paid
      ? '<button class="mini-btn" data-act="unpay" data-id="'+tx.id+'">Desfazer pagamento</button>'
      : '<button class="mini-btn primary" data-act="pay" data-id="'+tx.id+'">Marcar como pago</button>';
    return '<div class="row-card"><div class="rc-top"><span class="tx-ic" style="background:'+ic.bg+'">'+ic.svg+'</span>'
      +'<span class="grow"><b>'+esc(c?c.name:tx.desc)+'</b><div class="meta">'+esc(tx.desc)+(c?'':' · Despesa')+' · Vence '+fmtDate(tx.due)
      +(tx.paid?'<br />Pago em '+fmtDate(tx.paidDate)+(tx.method?' via '+esc(tx.method):''):'')+'</div></span>'
      +'<span class="tx-side"><span class="rc-val" style="color:'+(tx.type==="receita"?"var(--green)":"var(--red)")+'">'+(tx.type==="receita"?"+ ":"− ")+BRL(tx.value)+'</span>'+ statusChip(st) +'</span></div>'
      +'<div class="rc-actions">'+ payBtn
      + '<button class="mini-btn" data-act="edit-tx" data-id="'+tx.id+'">Editar</button>'
      + '<button class="mini-btn danger" data-act="del-tx" data-id="'+tx.id+'">Excluir</button></div></div>';
  }).join("");
}

/* ================= relatórios ================= */
function renderRelatorios(){
  var u=currentUser; if(!u) return;
  var t=totals(u);
  var cards=[
    {label:"Saldo Atual", val:BRL(t.saldo), ic:"ic-yellow", svg:'<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><rect x="2.5" y="6" width="19" height="13" rx="3"/><path d="M16 12.5h.01M2.5 10h19"/></svg>'},
    {label:"Total Recebido", val:BRL(t.recebido), ic:"ic-green", svg:'<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M12 3v10m0 0l-4-4m4 4l4-4"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5V17"/></svg>'},
    {label:"A Receber", val:BRL(t.receber), ic:"ic-blue", svg:'<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>'},
    {label:"Vencido", val:BRL(t.vencidoValor), ic:"ic-red", svg:'<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M12 8v5M12 16.5h.01"/><circle cx="12" cy="12" r="9"/></svg>'}
  ];
  $("#rep-stats").innerHTML=cards.map(function(c){
    return '<div class="stat-card"><div class="stat-top"><span class="stat-ic '+c.ic+'">'+c.svg+'</span><span class="slabel">'+c.label+'</span></div><p class="svalue">'+c.val+'</p></div>';
  }).join("");
  var rows=u.clients.map(function(c){ var ct=clientTotals(u,c.id); return {c:c, ct:ct}; });
  $("#rep-clients").innerHTML = rows.length ? rows.map(function(r){
    var sit = r.ct.receber>0 ? (r.ct.vencido? '<span class="chip chip-vencido">Vencido</span>' : '<span class="chip chip-pendente">Devendo</span>') : '<span class="chip chip-pago">Pagou tudo</span>';
    return '<div class="rep-client"><span class="avatar" style="width:40px;height:40px;font-size:.85rem">'+esc(initials(r.c.name))+'</span>'
      +'<span class="grow"><b>'+esc(r.c.name)+'</b><small>Cobrado '+BRL(r.ct.cobrado)+' · Recebido '+BRL(r.ct.recebido)+' · A receber '+BRL(r.ct.receber)+'</small></span>'+ sit +'</div>';
  }).join("") : '<div class="empty"><b>Nenhum cliente cadastrado ainda</b>Cadastre um cliente para ver o relatório por cliente.</div>';
  var months=[]; var now=new Date();
  for(var i=5;i>=0;i--){ var d=new Date(now.getFullYear(), now.getMonth()-i, 1);
    months.push({ key:d.getFullYear()+"-"+pad(d.getMonth()+1), label:["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"][d.getMonth()]+" "+String(d.getFullYear()).slice(2), inV:0, outV:0 }); }
  u.txs.forEach(function(tx){ months.forEach(function(m){ if(tx.due && tx.due.slice(0,7)===m.key){ if(tx.type==="receita") m.inV+=tx.value; else m.outV+=tx.value; } }); });
  var max=1; months.forEach(function(m){ max=Math.max(max, m.inV+m.outV); });
  $("#rep-bars").innerHTML=months.map(function(m){
    var wi=Math.round(m.inV/max*100), wo=Math.round(m.outV/max*100);
    return '<div class="bar-row"><span>'+m.label+'</span><span class="bar-track"><span class="bar-in" style="width:'+wi+'%"></span><span class="bar-out" style="width:'+wo+'%"></span></span><span class="bv">Entradas '+BRL(m.inV)+' · Saídas '+BRL(m.outV)+'</span></div>';
  }).join("");
}
function exportCSV(){
  var u=currentUser; if(!u) return;
  var lines=["Tipo;Cliente;Descrição;Valor;Vencimento;Situação;Data do pagamento;Forma de pagamento"];
  u.txs.forEach(function(tx){ var c=tx.clientId?clientById(u,tx.clientId):null;
    lines.push([tx.type==="receita"?"Receita":"Despesa", c?c.name:"", tx.desc, String(tx.value).replace(".",","), fmtDate(tx.due),
      txStatus(tx)==="pago"?"Pago":(txStatus(tx)==="vencido"?"Vencido":"Pendente"), tx.paidDate?fmtDate(tx.paidDate):"", tx.method||""].join(";")); });
  var blob=new Blob(["\ufeff"+lines.join("\n")], {type:"text/csv;charset=utf-8"});
  var a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="banana-adm-relatorio.csv"; a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
  toast("Relatório exportado em CSV.");
}
$("#btn-export").addEventListener("click", exportCSV);
$("#btn-export2").addEventListener("click", exportCSV);

/* ================= formulários (sheets) ================= */
function clientOptions(selected){
  var u=currentUser;
  var opts='<option value="">Selecione o cliente…</option>';
  u.clients.forEach(function(c){ opts+='<option value="'+c.id+'"'+(c.id===selected?" selected":"")+'>'+esc(c.name)+"</option>"; });
  return opts;
}
function openClientModal(c){
  var isEdit=!!c; c=c||{name:"",phone:"",email:"",doc:""};
  openSheet('<h3>'+(isEdit?"Editar cliente":"Cadastrar cliente")+'</h3><p class="msub">Preencha os dados do cliente. Só o nome é obrigatório.</p>'
    +'<form id="m-form"><div id="m-msg"></div>'
    +'<div class="field"><label>Nome *</label><input id="m-name" required value="'+esc(c.name)+'" placeholder="Nome completo" /></div>'
    +'<div class="field"><label>Telefone / WhatsApp</label><input id="m-phone" inputmode="tel" value="'+esc(c.phone||"")+'" placeholder="(00) 90000-0000" /></div>'
    +'<div class="field"><label>E-mail</label><input id="m-email" type="email" value="'+esc(c.email||"")+'" placeholder="cliente@email.com" /></div>'
    +'<div class="field"><label>CPF / CNPJ</label><input id="m-doc" value="'+esc(c.doc||"")+'" placeholder="000.000.000-00" /></div>'
    +'<div class="modal-actions"><button type="button" class="btn btn-ghost" id="m-cancel">Cancelar</button><button class="btn btn-yellow" type="submit">'+(isEdit?"Salvar":"Cadastrar")+'</button></div></form>');
  $("#m-cancel").addEventListener("click", closeModal);
  $("#m-form").addEventListener("submit", function(e){ e.preventDefault();
    var name=$("#m-name").value.trim(); if(name.length<2){ msg("#m-msg","Informe o nome do cliente."); return; }
    var data={ name:name, phone:$("#m-phone").value.trim(), email:$("#m-email").value.trim(), doc:$("#m-doc").value.trim() };
    if(isEdit){ var t=clientById(currentUser, c.id); Object.assign(t, data); toast("Cliente atualizado."); }
    else { currentUser.clients.push(Object.assign({id:uid()}, data)); toast("Cliente cadastrado!"); }
    closeModal(); renderAll();
  });
}
function openTxModal(type, tx, presetClient){
  var u=currentUser;
  var isEdit=!!tx;
  tx=tx||{ clientId:presetClient||"", desc:"", value:"", due:todayStr(), paid:false, method:"Pix" };
  var isReceita = type==="receita";
  openSheet('<h3>'+(isEdit?"Editar lançamento":(isReceita?"Registrar receita":"Registrar despesa"))+'</h3>'
    +'<p class="msub">'+(isReceita?"Lance a cobrança: valor, vencimento e, se já recebeu, marque como pago.":"Registre a despesa com valor e data.")+'</p>'
    +'<form id="m-form"><div id="m-msg"></div>'
    +(isReceita? '<div class="field"><label>Cliente *</label><select id="m-client" required>'+clientOptions(tx.clientId)+'</select>'+(u.clients.length?'':'<p class="hint">Você ainda não tem clientes — cadastre o primeiro pelo botão “+”.</p>')+'</div>' : '')
    +'<div class="field"><label>Descrição *</label><input id="m-desc" required value="'+esc(tx.desc)+'" placeholder="'+(isReceita?"Ex.: Mensalidade, Serviço, Produto":"Ex.: Aluguel, Fornecedor, Internet")+'" /></div>'
    +'<div class="field"><label>Valor (R$) *</label><input id="m-value" type="number" inputmode="decimal" step="0.01" min="0.01" required value="'+(tx.value||"")+'" placeholder="0,00" /></div>'
    +'<div class="field"><label>'+(isReceita?"Data de vencimento":"Data")+' *</label><input id="m-due" type="date" required value="'+esc(tx.due)+'" /></div>'
    +'<div class="field"><label>Forma de pagamento</label><select id="m-method">'
    +["Pix","Dinheiro","Cartão","Transferência","Boleto"].map(function(m){ return '<option'+(tx.method===m?" selected":"")+'>'+m+"</option>"; }).join("")+'</select></div>'
    +'<label class="switch-row"><input type="checkbox" id="m-paid" '+(tx.paid?"checked":"")+' /> Já foi '+(isReceita?"recebido":"pago")+'</label>'
    +'<div class="modal-actions"><button type="button" class="btn btn-ghost" id="m-cancel">Cancelar</button><button class="btn btn-yellow" type="submit">'+(isEdit?"Salvar":"Registrar")+'</button></div></form>');
  $("#m-cancel").addEventListener("click", closeModal);
  $("#m-form").addEventListener("submit", function(e){ e.preventDefault();
    var desc=$("#m-desc").value.trim(), value=parseFloat($("#m-value").value), due=$("#m-due").value;
    var paid=$("#m-paid").checked, method=$("#m-method").value;
    var clientId = isReceita ? $("#m-client").value : null;
    if(isReceita && !clientId){ msg("#m-msg","Selecione o cliente da cobrança."); return; }
    if(!desc || !(value>0) || !due){ msg("#m-msg","Preencha descrição, valor e data."); return; }
    if(isEdit){ tx.desc=desc; tx.value=value; tx.due=due; tx.clientId=clientId;
      if(paid && !tx.paid){ tx.paid=true; tx.paidDate=todayStr(); tx.method=method; }
      if(!paid){ tx.paid=false; tx.paidDate=null; tx.method=null; }
      if(paid) tx.method=method;
      toast("Lançamento atualizado."); }
    else { u.txs.push({ id:uid(), type:type, clientId:clientId, desc:desc, value:value, due:due,
      paid:paid, paidDate: paid? todayStr(): null, method: paid? method: null, created:Date.now() });
      toast(isReceita?"Receita registrada!":"Despesa registrada!"); }
    closeModal(); renderAll();
  });
}
function openPayModal(tx){
  openSheet('<h3>Marcar como pago</h3><p class="msub">'+esc(tx.desc)+' · '+BRL(tx.value)+'. Confirme a data e a forma do pagamento.</p>'
    +'<form id="m-form"><div class="field"><label>Data do pagamento</label><input id="m-paydate" type="date" value="'+todayStr()+'" required /></div>'
    +'<div class="field"><label>Forma de pagamento</label><select id="m-paymethod">'
    +["Pix","Dinheiro","Cartão","Transferência","Boleto"].map(function(m){ return "<option>"+m+"</option>"; }).join("")+'</select></div>'
    +'<div class="modal-actions"><button type="button" class="btn btn-ghost" id="m-cancel">Cancelar</button><button class="btn btn-yellow" type="submit">Confirmar pagamento</button></div></form>');
  $("#m-cancel").addEventListener("click", closeModal);
  $("#m-form").addEventListener("submit", function(e){ e.preventDefault();
    tx.paid=true; tx.paidDate=$("#m-paydate").value||todayStr(); tx.method=$("#m-paymethod").value;
    closeModal(); renderAll(); toast("Pagamento registrado. Totais atualizados!");
  });
}
function openConfirm(title, text, onYes){
  openSheet('<h3>'+esc(title)+'</h3><p class="msub">'+esc(text)+'</p>'
    +'<div class="modal-actions"><button class="btn btn-ghost" id="m-cancel">Cancelar</button><button class="btn btn-dark" id="m-yes">Confirmar</button></div>');
  $("#m-cancel").addEventListener("click", closeModal);
  $("#m-yes").addEventListener("click", function(){ closeModal(); onYes(); });
}

/* ações das listas */
document.addEventListener("click", function(e){
  var b=e.target.closest("[data-act]"); if(!b || !currentUser) return;
  var act=b.getAttribute("data-act"), id=b.getAttribute("data-id"), u=currentUser;
  var tx=null; u.txs.forEach(function(t){ if(t.id===id) tx=t; });
  if(act==="edit-cliente"){ var c=clientById(u,id); if(c) openClientModal(c); }
  if(act==="del-cliente"){ var c2=clientById(u,id); if(!c2) return;
    openConfirm("Excluir cliente?", "Excluir "+c2.name+" também apaga todos os lançamentos dele. Essa ação não pode ser desfeita.", function(){
      u.clients=u.clients.filter(function(x){ return x.id!==id; });
      u.txs=u.txs.filter(function(x){ return x.clientId!==id; });
      renderAll(); toast("Cliente excluído."); }); }
  if(act==="nova-receita"){ openTxModal("receita", null, id); }
  if(act==="edit-tx" && tx){ openTxModal(tx.type, tx); }
  if(act==="del-tx" && tx){ openConfirm("Excluir lançamento?", "Excluir “"+tx.desc+"” ("+BRL(tx.value)+")? Os totais serão recalculados.", function(){
      u.txs=u.txs.filter(function(x){ return x.id!==id; }); renderAll(); toast("Lançamento excluído."); }); }
  if(act==="pay" && tx){ openPayModal(tx); }
  if(act==="unpay" && tx){ tx.paid=false; tx.paidDate=null; tx.method=null; renderAll(); toast("Pagamento desfeito."); }
});
$("#btn-novo-cliente").addEventListener("click", function(){ openClientModal(null); });
$("#qa-cliente").addEventListener("click", function(){ openClientModal(null); });
$("#qa-receita").addEventListener("click", function(){ openTxModal("receita"); });
$("#qa-despesa").addEventListener("click", function(){ openTxModal("despesa"); });
$("#btn-nova-receita").addEventListener("click", function(){ openTxModal("receita"); });
$("#btn-nova-despesa").addEventListener("click", function(){ openTxModal("despesa"); });
$("#global-search").addEventListener("input", function(e){
  searchTerm=e.target.value.trim();
  if(searchTerm && !$("#page-dashboard").classList.contains("hidden")){ navTo("financeiro"); }
  renderClientes(); renderFinanceiro();
});

/* ================= perfil & senha ================= */
$("#form-profile").addEventListener("submit", function(e){ e.preventDefault();
  var name=$("#prof-name").value.trim(); if(name.length<2){ msg("#profile-msg","Informe seu nome."); return; }
  currentUser.name=name; $("#prof-name").value=name;
  msg("#profile-msg","Perfil salvo!", true); renderDashboard(); toast("Perfil atualizado.");
});
$("#form-password").addEventListener("submit", function(e){ e.preventDefault();
  var cur=$("#pw-current").value, n1=$("#pw-new").value, n2=$("#pw-new2").value;
  if(cur!==currentUser.pass){ msg("#password-msg","A senha atual está incorreta."); return; }
  if(n1.length<6){ msg("#password-msg","A nova senha precisa ter pelo menos 6 caracteres."); return; }
  if(n1!==n2){ msg("#password-msg","As senhas não conferem."); return; }
  currentUser.pass=n1; e.target.reset(); msg("#password-msg","Senha alterada com sucesso!", true); toast("Senha alterada.");
});

function renderAll(){
  if(!currentUser) return;
  $("#prof-name").value=currentUser.name; $("#prof-email").value=currentUser.email;
  renderDashboard(); renderClientes(); renderFinanceiro(); renderRelatorios();
  if(!$("#page-dashboard").classList.contains("hidden")) drawChart();
}
