// Gerador dos documentos comerciais: lê arquivo/docs-parsed.json (extraído dos .docx) e monta o template do DC.
// Não altera texto: só envolve em marcação. Rótulos em caixa alta viram caixa normal (regra 3.7), mesmas palavras.
var MANTER = ['IA','SEO','SUS','CRM','ICP','SPIN','LGPD','CFM','TISS','TUSS','API','NF-e','B2B','B2C','ROI','CEO','SDR','BANT','MEDDIC','PDF','URL','URLs','Kyon','Med','KyonMed','Pay','Agents','WhatsApp','Starter','Growth','Scale','Beta','SBIS','NGS2','PCDT','CID','CNPJ','CPF','UTI','SaaS','ICP-Brasil'];
function caixaNormal(s){
  var low=s.toLocaleLowerCase('pt-BR');
  var out=low.replace(/(^|·\s+|\.\s+|:\s+)(\p{L})/gu,function(m,p,l){return p+l.toLocaleUpperCase('pt-BR');});
  MANTER.forEach(function(w){var re=new RegExp('(^|[^\\p{L}])('+w.toLocaleLowerCase('pt-BR')+')(?=$|[^\\p{L}])','giu');out=out.replace(re,function(m,p){return p+w;});});
  out=out.replace(/(^|\s)(\p{L})(?=\s·|$)/gu,function(m,p,l){return p+l.toLocaleUpperCase('pt-BR');});
  return out;
}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\{\{/g,'{&#123;');}
function runsHTML(runs,opt){
  opt=opt||{};var segs=[];
  runs.forEach(function(r){if(!r.t)return;var b=opt.semNegrito?0:(r.b?1:0),i=r.i?1:0;var last=segs[segs.length-1];if(last&&last.b===b&&last.i===i)last.t+=r.t;else segs.push({t:r.t,b:b,i:i});});
  if(opt.trim&&segs.length){segs[0].t=segs[0].t.replace(/^\s+/,'');segs[segs.length-1].t=segs[segs.length-1].t.replace(/\s+$/,'');}
  return segs.map(function(s){var h=esc(s.t).replace(/\n/g,'<br>');if(s.i)h='<em>'+h+'</em>';if(s.b)h='<strong>'+h+'</strong>';return h;}).join('');
}
function txt(b){return b.runs.map(function(r){return r.t;}).join('');}
var NUM=/^(R\$\s?[\d.,]+(\/m[eê]s)?|[\d.,]+\s?%|[\d.,]+|até \d+|\d+ dias?|R\$\s?[\d.,]+ por nota)$/;
function tabelaHTML(t,cfg){
  var rows=t.rows,head=rows[0],body=rows.slice(1);
  var ncol=head.length;
  var cellTxt=function(c){return c.ps.map(txt).join(' ').trim();};
  var numCol=[];for(var k=0;k<ncol;k++){var cs=body.map(function(r){return r[k]?cellTxt(r[k]):'';});var m=cs.filter(function(x){return NUM.test(x);}).length;numCol[k]=k>0&&cs.length&&m/cs.length>=0.8;}
  var comparativo=!cellTxt(head[0])&&ncol>=3;
  var cls='tabela'+(comparativo?' comparativo':'')+(cfg&&cfg.cls?' '+cfg.cls:'');
  var h='<div class="'+cls+'"'+(cfg&&cfg.attrs?' '+cfg.attrs:'')+'><table><thead><tr>';
  head.forEach(function(c,k){var hc=[];if(numCol[k])hc.push('num');if(cfg&&cfg.colCls&&cfg.colCls[k])hc.push(cfg.colCls[k]);h+='<th'+(hc.length?' class="'+hc.join(' ')+'"':'')+(c.span?' colspan="'+c.span+'"':'')+'>'+c.ps.map(function(p){return runsHTML(p.runs,{semNegrito:true,trim:true});}).join('<br>')+'</th>';});
  h+='</tr></thead><tbody>';
  body.forEach(function(r){h+='<tr>';r.forEach(function(c,k){
    var allB=c.ps.every(function(p){return p.runs.filter(function(x){return x.t.trim();}).every(function(x){return x.b;});});
    var semN=k===0&&allB;var cl=[];if(cfg&&cfg.colCls&&cfg.colCls[k])cl.push(cfg.colCls[k]);if(k===0&&ncol>1)cl.push('rot');if(numCol[k])cl.push('num');
    h+='<td'+(cl.length?' class="'+cl.join(' ')+'"':'')+(c.span?' colspan="'+c.span+'"':'')+'>'+c.ps.map(function(p){return runsHTML(p.runs,{semNegrito:semN,trim:true});}).join('<br>')+'</td>';});h+='</tr>';});
  return h+'</tbody></table></div>';
}
function isLabel(b){var r=b.runs.find(function(r){return r.t.trim();});return r&&r.c==='6B7280'&&r.b&&!b.shd&&!b.numId;}
// cfg: {nome, numFmt, shd, navSub, secao(si,t)->{decisao,attrs,grupoTabelas,quem}, h2(si,t)->{attrs}, rotulo(si,t)->{cls,attrs}, tabela(si,b)->{cls,attrs,colCls}}
function gerarDoc(blocks,cfg){
  var rel={rotulos:[]};
  var i=0,capa={titulo:[],sub:'',meta:''};
  for(;i<blocks.length;i++){var b=blocks[i];if(b.pb)break;if(b.type!=='p')continue;var r=b.runs.find(function(r){return r.t.trim();});if(!r)continue;
    if(r.sz==='36')capa.titulo.push(txt(b));else if(r.c==='4338CA')capa.sub=b;else if(r.c==='6B7280')capa.meta=b;}
  var secs=[],cur=null;
  for(i=i+1;i<blocks.length;i++){var b=blocks[i];if(b.type==='p'&&b.style==='Heading1'){cur={h:b,items:[]};secs.push(cur);continue;}if(cur)cur.items.push(b);}
  var nav=[],corpo='';
  secs.forEach(function(s,si){
    var id='s'+si,t=txt(s.h),m=t.match(/^(\d+)\s·\s(.*)$/);
    nav.push({id:id,n:m?m[1]:'',t:m?m[2]:t});
    var hook=cfg.secao&&cfg.secao(si,t)||{};
    var h='<section class="secao doc-fluxo" id="'+id+'"'+(hook.attrs?' '+hook.attrs:'')+'><h1 class="t1"'+(cfg.trilhas?' data-trilha=""':'')+'>'+(m?'<span class="t1-num">'+esc(m[1])+' ·</span> '+esc(m[2]):esc(t))+'</h1>';
    var list=null,listHTML='',h2n=0,its=s.items;
    var fechaLista=function(){if(list){h+=listHTML+'</'+list.tag+'>';list=null;listHTML='';}};
    var rotInfo=function(b){if(!b||b.type!=='p'||!isLabel(b))return null;var tx=txt(b).trim();var n=caixaNormal(tx);var o=cfg.rotulo&&cfg.rotulo(si,tx,n)||{};return {tx:tx,n:n,cls:o.cls||'rotulo',attrs:o.attrs||''};};
    var rotHTML=function(ri){rel.rotulos.push(ri.tx+' → '+ri.n);return '<p class="'+ri.cls+'"'+(ri.attrs?' '+ri.attrs:'')+'>'+esc(ri.n)+'</p>';};
    var tipo=function(b){return b&&b.type==='p'&&b.shd?cfg.shd[b.shd]:null;};
    var isQuem=function(b){var ri=rotInfo(b);return ri&&ri.cls==='fala-quem';};
    var caixa=function(b){var c=cfg.shd[b.shd];return '<div class="'+c+'">'+runsHTML(b.runs,{trim:true})+'</div>';};
    var gt=false;
    for(var k=0;k<its.length;k++){var b=its[k];
      if(b.type==='table'){fechaLista();var abre=hook.grupoTabelas&&!gt&&its[k+1]&&its[k+1].type==='table';if(abre){h+='<div class="grupo">';gt=true;}h+=tabelaHTML(b,cfg.tabela&&cfg.tabela(si,b));if(gt&&!(its[k+1]&&its[k+1].type==='table')){h+='</div>';gt=false;}continue;}
      var tx=txt(b);
      if(b.numId){var fmt=cfg.numFmt[b.numId]||'bullet';var tag=fmt==='decimal'?'ol':'ul';var key=b.numId;
        if(!list||list.key!==key){fechaLista();list={tag:tag,key:key};var dec=hook.decisao&&tag==='ol';listHTML='<'+tag+' class="lista'+(dec?' lista-decisao':'')+'">';list.dec=dec;list.n=0;}
        var inner=runsHTML(b.runs,{trim:true});var num=tag==='ol'?'<span class="li-n">'+(++list.n)+'</span>':'';
        listHTML+=list.dec?'<li>'+num+'<div>'+inner+'</div><span class="anotar"><i></i><i></i><i></i></span></li>':'<li>'+num+inner+'</li>';continue;}
      fechaLista();
      if(!tx.trim())continue;
      // par de fala e resposta: [quem] fala [quem] resposta
      var j=k,partes=[];
      if(isQuem(its[j])&&tipo(its[j+1])==='fala'){partes.push(rotHTML(rotInfo(its[j])),caixa(its[j+1]));j+=2;}else if(tipo(its[j])==='fala'){partes.push(caixa(its[j]));j++;}
      if(partes.length){var pj=j;while(pj<its.length&&its[pj].type==='p'&&!txt(its[pj]).trim()&&!its[pj].pb)pj++;
        if(isQuem(its[pj])&&tipo(its[pj+1])==='resposta'){partes.push(rotHTML(rotInfo(its[pj])),caixa(its[pj+1]));j=pj+2;}else if(tipo(its[pj])==='resposta'){partes.push(caixa(its[pj]));j=pj+1;}
        else {j=-1;}
        if(j>0){h+='<div class="par">'+partes.join('')+'</div>';k=j-1;continue;}
      }
      if(b.style==='Heading2'){var mm=tx.match(/^(\d+(?:\.\d+)+)\s(.*)$/s);var hid=id+'-'+(h2n++);var o2=cfg.h2&&cfg.h2(si,tx)||{};
        var corpoT=mm?mm[2]:tx,meta='';var sp=corpoT.indexOf('   ·   ');if(sp>0){meta=corpoT.slice(sp);corpoT=corpoT.slice(0,sp);}
        if(cfg.navSub)nav.push({id:hid,n:mm?mm[1]:'',t:corpoT+(meta?meta.replace(/\s+/g,' '):''),sub:true});
        h+='<h2 class="t2'+(o2.cls?' '+o2.cls:'')+'" id="'+hid+'"'+(o2.attrs?' '+o2.attrs:'')+'>'+(mm?'<span class="t2-num">'+esc(mm[1])+'</span> ':'')+esc(corpoT)+(meta?'<span class="t2-meta">'+esc(meta)+'</span>':'')+'</h2>';continue;}
      if(b.style==='Heading3'){h+='<h3 class="t3">'+esc(tx)+'</h3>';continue;}
      if(b.shd&&cfg.shd[b.shd]){h+=caixa(b);continue;}
      if(b.shd){rel.desconhecido=(rel.desconhecido||[]).concat(b.shd);}
      var ri=rotInfo(b);if(ri){h+=rotHTML(ri);continue;}
      h+='<p>'+runsHTML(b.runs,{trim:true})+'</p>';
    }
    fechaLista();
    corpo+=h+'</section>\n';
  });
  var capaHTML='<header class="capa-tela"><img class="capa-logo" src="marca/kyon-med-fundo-claro.png" alt="Kyon Med" width="188" height="32"></img><div class="capa-fio"></div><h1 class="capa-titulo">'+capa.titulo.map(esc).join('<br>')+'</h1><p class="capa-sub">'+(capa.sub?runsHTML(capa.sub.runs,{trim:true}):'')+'</p><div class="capa-meta"><span>'+(capa.meta?runsHTML(capa.meta.runs,{trim:true}):'')+'</span><span>Documento interno · Kyon Digital</span></div></header>';
  var navHTML=nav.map(function(e){return '<li><a href="#'+e.id+'"'+(e.sub?' class="sub"':'')+'><span class="n">'+esc(e.n)+'</span><span class="t">'+esc(e.t)+'</span></a></li>';}).join('');
  var nome=cfg.nome;
  var tpl='<helmet>\n<title>'+esc(nome)+' · Kyon Med</title>\n<meta name="omelette-owns-print" content="true"></meta>\n<link rel="preconnect" href="https://fonts.googleapis.com"></link>\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin=""></link>\n<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..600&amp;display=swap" rel="stylesheet"></link>\n<link rel="stylesheet" href="css/app-base.css"></link>\n<link rel="stylesheet" href="css/documento.css?v=20261121b"></link>\n<script src="js/documento.js?v=20261121b"></script>\n</helmet>\n'+
  '<div class="doc-app" data-nome="'+esc(nome)+'">\n<div class="doc-progresso"><span></span></div>\n<div class="doc-topo"><img src="marca/kyon-med-fundo-claro.png" alt="Kyon Med" width="118" height="20"></img><button class="doc-botao" type="button" data-acao="sumario">Sumário</button></div>\n'+
  '<nav class="doc-nav" aria-label="Sumário"><img class="doc-nav-logo" src="marca/kyon-med-fundo-claro.png" alt="Kyon Med" width="129" height="22"></img><div class="doc-nav-nome">'+esc(nome)+'</div><ol class="doc-nav-lista">'+navHTML+'</ol><div class="doc-nav-ferramentas"><button class="doc-botao" type="button" data-acao="tema" aria-pressed="false">Tema escuro <span class="doc-botao-estado">Desligado</span></button><button class="doc-botao" type="button" data-acao="a4" aria-pressed="false">Prova A4 <span class="doc-botao-estado">Desligada</span></button><button class="doc-botao" type="button" data-acao="imprimir">Imprimir ou salvar PDF</button></div></nav>\n<div class="doc-veu"></div>\n'+
  '<main class="doc-tela"><article class="doc-coluna doc doc-fonte">\n'+capaHTML+'\n'+corpo+'</article></main>\n<div class="doc-impressao"></div>\n</div>';
  return {tpl:tpl,rel:rel,capa:capa,nav:nav};
}
var LOGICA='class Component extends DCLogic {\n  componentDidMount() {\n    const go = () => (window.KyonDoc ? window.KyonDoc.iniciar(document.querySelector(\'.doc-app\')) : setTimeout(go, 50));\n    go();\n  }\n  renderVals() { return {}; }\n}';
function arquivoDC(tpl){return '<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n'+tpl+'\n</x-dc>\n<script type="text/x-dc" data-dc-script>\n'+LOGICA+'\n</script>\n</body>\n</html>\n';}
// conferência: texto do original x texto gerado (rótulos comparados sem caixa)
function textoOriginal(blocks){var a=[];blocks.forEach(function(b){if(b.type==='table')b.rows.forEach(function(r){r.forEach(function(c){c.ps.forEach(function(p){a.push(txt(p));});});});else a.push(txt(b));});return a.join(' ');}
function norm(s){return s.replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR');}
function textoGerado(tpl){var d=new DOMParser().parseFromString(tpl.replace(/<br><\/br>/g,' '),'text/html');d.querySelectorAll('nav,.doc-topo,.capa-meta span:last-child,title,.li-n').forEach(function(n){n.remove();});return d.body.textContent;}
