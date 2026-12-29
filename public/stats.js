(function(){
var $=function(i){return document.getElementById(i)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function cards(box,list){box.textContent='';list.forEach(function(x){var d=el('div','card');d.appendChild(el('b',null,x[1]==null?'—':String(x[1])));d.appendChild(el('span',null,x[0]));box.appendChild(d)})}
function bars(box,days,key,color){box.textContent='';var max=1;days.forEach(function(d){max=Math.max(max,d.v[key]||0)});days.forEach(function(d){var r=el('div','row');r.appendChild(el('span',null,d.day.slice(5)));var w=el('div');var b=el('div','bar');b.style.width=((d.v[key]||0)/max*100)+'%';b.style.background=color;w.appendChild(b);r.appendChild(w);r.appendChild(el('span','num',String(d.v[key]||0)));box.appendChild(r)})}
var ST={idle:'في الرئيسية',queue:'بيدوّر على لاعب',waiting:'مستني صاحبه',playing:'بيلعب',tour:'في ماتش بطولة','tour-lobby':'في لوبي بطولة'};
function btn(txt,cls,fn){var b=el('button',cls||'mini',txt);b.onclick=fn;return{node:b}}
function table(rows,cols){var t=el('table');var h=el('tr');cols.forEach(function(c){h.appendChild(el('th',null,c))});t.appendChild(h);rows.forEach(function(r){var tr=el('tr');r.forEach(function(c){var td=el('td');if(c&&c.tag){td.appendChild(el('span','tag '+c.cls,c.tag))}else if(c&&c.node){td.appendChild(c.node)}else if(c&&c.nodes){c.nodes.forEach(function(n){td.appendChild(n)})}else td.textContent=c;tr.appendChild(td)});t.appendChild(tr)});return t}
function show(gate,msg){$('gate').hidden=!gate;$('dash').hidden=gate;if(msg)$('gmsg').textContent=msg}
function render(d){
  var L=d.live;
  cards($('live'),[['متصلين الآن',L.connections],['مسجّلين',L.loggedIn],['ضيوف',L.guests],['ماتشات شغّالة',L.activeRooms],['في الطابور',L.queue],['بطولات',L.tournaments]]);
  var box=$('people');box.textContent='';
  if(!L.people.length)box.appendChild(el('small',null,'مفيش لاعبين مسجّلين أونلاين دلوقتي'));
  else box.appendChild(table(L.people.map(function(p){return[p.name,{tag:ST[p.state]||p.state,cls:p.state},p.vs||'—',p.code||'—']}),['الاسم','الحالة','بيلعب ضد','كود الغرفة']));
  var D=d.db||{};
  cards($('db'),[['إجمالي المسجّلين',D.players],['جدد آخر 24 ساعة',D.new24h],['جدد آخر 7 أيام',D.new7d],['إجمالي ألعاب المسجّلين',D.games]]);
  var tb=$('top');tb.textContent='';
  if(D.top&&D.top.length)tb.appendChild(table(D.top.map(function(x,i){return[String(i+1),x.name,String(x.points),String(x.wins),String(x.games)]}),['#','الاسم','النقاط','انتصارات','ألعاب']));else tb.appendChild(el('small',null,'لسه مفيش بيانات'));
  var u=d.usage||{};var days=Object.keys(u).sort().reverse().slice(0,14).map(function(k){return{day:k,v:u[k]}});
  var tot=function(k){return Object.keys(u).reduce(function(s,x){return s+(u[x][k]||0)},0)};
  var today=u[new Date().toISOString().slice(0,10)]||{};
  cards($('cards'),[['زيارات النهارده',today.visits||0],['ألعاب النهارده',today.games||0],['زيارات (30 يوم)',tot('visits')],['ألعاب (30 يوم)',tot('games')],['بلاغات (30 يوم)',tot('reports')],['منضمين للبطولات',tot('tournaments_joined')]]);
  bars($('visits'),days,'visits','#3f7fd6');bars($('games'),days,'games','#1d6b4a');
  $('note').textContent='آخر تحديث: '+new Date().toLocaleTimeString('ar-EG');
}
async function act(o,msg){
  if(msg&&!confirm(msg))return;
  var t=await window.BasraAccount.token();
  await fetch('/api/admin',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(o)});load();
}
function fmt(ms){return new Date(ms).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'})}
function ban(uid,name){return btn('حظر','mini danger',function(){act({act:'ban',uid:uid,name:name},'تحظر '+name+' من اللعبة؟')})}
function renderAdmin(d){
  var L=d.live,bans=d.bans||[],banned={};bans.forEach(function(b){banned[b.uid]=1});
  var box=$('people');box.textContent='';
  if(!L.people.length)box.appendChild(el('small',null,'مفيش لاعبين مسجّلين أونلاين دلوقتي'));
  else box.appendChild(table(L.people.map(function(p){return[p.name,{tag:ST[p.state]||p.state,cls:p.state},p.vs||'—',p.code||'—',banned[p.uid]?'محظور':{nodes:[btn('طرد','mini',function(){act({act:'kick',uid:p.uid})}).node,ban(p.uid,p.name).node]}]}),['الاسم','الحالة','بيلعب ضد','كود الغرفة','تحكم']));
  var rb=$('rooms');rb.textContent='';
  if(!(L.rooms||[]).length)rb.appendChild(el('small',null,'مفيش ماتشات شغّالة'));
  else rb.appendChild(table(L.rooms.map(function(r){var a=el('a',null,'👀 تفرّج');a.href='/?w='+r.code;a.target='_blank';return[r.a+' × '+r.b,r.sa+' - '+r.sb,String(r.watchers),r.code,{node:a}]}),['اللاعبين','النتيجة','متفرجين','الكود','']));
  var rp=$('reports');rp.textContent='';
  if(!(d.reports||[]).length)rp.appendChild(el('small',null,'مفيش بلاغات'));
  else rp.appendChild(table(d.reports.slice(0,50).map(function(r){return[fmt(r.at),r.by,r.against,r.code,r.againstId?(banned[r.againstId]?'محظور':ban(r.againstId,r.against)):'ضيف']}),['الوقت','المُبلِّغ','عن','الغرفة','تحكم']));
  var bl=$('blocks');bl.textContent='';
  if(!(d.blocks||[]).length)bl.appendChild(el('small',null,'مفيش حظر بين لاعبين'));
  else bl.appendChild(table(d.blocks.slice(0,50).map(function(r){return[fmt(r.at),r.by,r.against]}),['الوقت','اللي حظر','اتحظر']));
  var bn=$('bans');bn.textContent='';
  if(!bans.length)bn.appendChild(el('small',null,'مفيش حد محظور'));
  else bn.appendChild(table(bans.map(function(b){return[b.name||b.uid.slice(0,8),fmt(b.at),btn('فك الحظر','mini',function(){act({act:'unban',uid:b.uid})})]}),['الاسم','من','']));
  var er=$('errors');er.textContent='';
  if(!(d.errors||[]).length)er.appendChild(el('small',null,'مفيش أخطاء متسجّلة ✅'));
  else er.appendChild(table(d.errors.slice(0,30).map(function(r){return[fmt(r.at),r.where,r.msg.slice(0,160)]}),['الوقت','فين','الخطأ']));
  document.querySelectorAll('[data-clear]').forEach(function(b){b.onclick=function(){act({act:'clear',kind:b.dataset.clear},'تمسح السجل؟')}});
}
async function load(){
  try{
    var t=await window.BasraAccount.token();if(!t){show(true);return}
    var r=await fetch('/api/admin',{cache:'no-store',headers:{authorization:'Bearer '+t}});
    if(r.status===403){show(true,'الحساب ده مش مسموح له يشوف اللوحة.');return}
    if(!r.ok)throw 0;show(false);var dd=await r.json();render(dd);renderAdmin(dd);
  }catch(e){$('note').textContent='مقدرتش أجيب الأرقام، هحاول تاني'}
}
$('gbtn').onclick=function(){window.BasraAccount.signInGoogle()};
$('rf').onclick=load;
window.BasraAccount.init().then(function(){load();setInterval(function(){if(!document.hidden&&!$('dash').hidden)load()},10000)});
})();
