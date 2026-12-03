(function(){
var AR=document.documentElement.lang==='ar';
var BOOKS=[
{id:1,t:['أساسيات HTML و CSS','HTML and CSS Basics'],a:['أحمد علي','Ahmed Ali'],s:['برمجة','Programming'],out:0},
{id:2,t:['قواعد البيانات','Databases'],a:['منى سعيد','Mona Said'],s:['برمجة','Programming'],out:1},
{id:3,t:['شبكات الحاسب','Computer Networks'],a:['خالد حسن','Khaled Hassan'],s:['شبكات','Networks'],out:0},
{id:4,t:['نظم التشغيل','Operating Systems'],a:['سارة محمود','Sara Mahmoud'],s:['حاسب','Computing'],out:0},
{id:5,t:['الذكاء الاصطناعي','Artificial Intelligence'],a:['عمر يوسف','Omar Youssef'],s:['حاسب','Computing'],out:1}];
var L=AR?0:1, MAX=3, DAYS=14;
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function set(k,v){localStorage.setItem(k,JSON.stringify(v))}
function me(){return localStorage.getItem('lib_session')}
function loans(){return get('lib_loans',{})}
function borrowedByAnyone(id){var l=loans();for(var u in l){for(var i=0;i<l[u].length;i++)if(l[u][i].id===id)return true}return false}
function available(b){return !b.out&&!borrowedByAnyone(b.id)}
function mine(){return (loans()[me()]||[])}
function fmt(ts){return new Date(ts).toLocaleDateString(AR?'ar-EG':'en-GB',{year:'numeric',month:'short',day:'numeric'})}
function T(ar,en){return AR?ar:en}
function hash(s){
  if(window.crypto&&crypto.subtle&&window.TextEncoder){return crypto.subtle.digest('SHA-256',new TextEncoder().encode('lib:'+s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('')})}
  return Promise.resolve('p:'+btoa(unescape(encodeURIComponent(s))));
}
function sfx(){return AR?'.html':'-en.html'}
function page(n){return n+sfx()}
function dlabel(d){return d===1?T('يوم واحد','1 day'):d===3?T('3 أيام','3 days'):T('أسبوع','1 week')}
function getDays(){var s=document.getElementById('dur')||document.getElementById('sdur');var v=s?+s.value:7;return (v===1||v===3||v===7)?v:7}
function left(l){var ms=l.due-Date.now();if(ms<=0)return {exp:1,txt:T('انتهت مدة الاستعارة','Loan ended')};var d=Math.ceil(ms/864e5);
  if(ms<864e5){var h=Math.max(1,Math.ceil(ms/36e5));return {exp:0,warn:1,txt:T('باقي '+h+(h===1?' ساعة':h<=10?' ساعات':' ساعة'),h+(h===1?' hour':' hours')+' left')}}
  return {exp:0,warn:(ms<=864e5),txt:d===1?T('باقي يوم واحد','1 day left'):d===2?T('باقي يومين','2 days left'):T('باقي '+d+(d<=10?' أيام':' يوم'),d+' days left')}}
function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
function next(){var m=/[?&]next=([^&]+)/.exec(location.search);return m?decodeURIComponent(m[1]):null}
function safeNext(n){return n&&/^(borrow|search|mybooks|books|index|register|login)(-en)?\.html$/.test(n)?n:null}

var pg=document.body.getAttribute('data-page');
// guard
if((pg==='borrow'||pg==='search'||pg==='mybooks')&&!me()){location.replace(page('login')+'?next='+encodeURIComponent(page(pg)));return}

// nav: swap login/register for logout when signed in
function navFix(){
  if(!me())return;
  var ul=document.querySelector('.nav ul');if(!ul)return;
  var as=ul.querySelectorAll('a');
  for(var i=0;i<as.length;i++){var h=as[i].getAttribute('href')||'';
    if(/^register/.test(h)){as[i].parentNode.parentNode.removeChild(as[i].parentNode)}
    else if(/^login/.test(h)){as[i].setAttribute('href','#');as[i].setAttribute('data-logout','1');var sp=as[i].querySelector('span');if(sp)sp.textContent=T('تسجيل الخروج','Logout')}}
  ul.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-logout]');if(a){e.preventDefault();localStorage.removeItem('lib_session');location.href=page('index')}});
}
navFix();
function myNav(){
  if(!me())return;var ul=document.querySelector('.nav ul');if(!ul)return;
  var li=document.createElement('li');
  li.innerHTML='<a href="'+page('mybooks')+'"'+(pg==='mybooks'?' class="active"':'')+'><svg class="i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg> <span>'+T('كتبي','My books')+'</span></a>';
  var bk=ul.querySelectorAll('li');ul.insertBefore(li,bk[2]||null);
  var n=mine().filter(function(x){return x.due<=Date.now()}).length;
  if(n){var b=document.createElement('em');b.className='bdg';b.textContent=n;li.firstChild.appendChild(b)}
}
myNav();

// account circle (top-left) + hero button swap after login
function acctFix(){
  var u=me();if(!u)return;
  var nav=document.querySelector('.nav');if(!nav)return;
  nav.classList.add('has-acct');
  var w=document.createElement('div');w.className='acct';
  var ini=(u.charAt(0)||'?').toUpperCase();
  w.innerHTML='<button type="button" class="acct-c" aria-label="'+T('حسابي','My account')+'" aria-expanded="false">'+esc(ini)+'</button><div class="acct-m"><small>'+T('مسجّل الدخول باسم','Signed in as')+'</small><b>'+esc(u)+'</b><a href="#" data-logout2="1">'+T('تسجيل الخروج','Logout')+'</a></div>';
  nav.appendChild(w);
  w.addEventListener('click',function(e){
    var lo=e.target.closest&&e.target.closest('[data-logout2]');
    if(lo){e.preventDefault();localStorage.removeItem('lib_session');location.href=page('index');return}
    if(e.target.closest&&e.target.closest('.acct-c')){var o=w.classList.toggle('open');w.firstChild.setAttribute('aria-expanded',o)}});
  document.addEventListener('click',function(e){if(!w.contains(e.target)){w.classList.remove('open')}});
  var hb=document.querySelector('.hero a.btn');
  if(hb&&/^register/.test(hb.getAttribute('href')||'')){
    hb.setAttribute('href',page('search'));
    hb.lastChild.textContent=T('البحث في المكتبة','Search the library');
  }
}
acctFix();

// service cards: first tap shows the go button, tapping it navigates
document.addEventListener('click',function(e){
  var c=e.target.closest&&e.target.closest('a.card');if(!c)return;
  if(e.target.closest('.go'))return;
  e.preventDefault();
  var all=document.querySelectorAll('a.card.open');for(var i=0;i<all.length;i++)if(all[i]!==c)all[i].classList.remove('open');
  c.classList.toggle('open');
});
// forms
var f=document.querySelector('form[data-form]');
if(f){f.addEventListener('submit',function(e){
  e.preventDefault();
  var kind=f.getAttribute('data-form'),msg=document.getElementById('msg');
  var u=f.elements.username.value.trim().toLowerCase(),p=f.elements.password.value;
  function say(t,ok){msg.className='msg '+(ok?'ok':'err');msg.textContent=t}
  var users=get('lib_users',{});
  hash(p).then(function(h){
    if(kind==='register'){
      if(users[u]){say(T('اسم المستخدم ده موجود قبل كده، جرب اسم تاني.','That username is already taken.'),0);return}
      users[u]={h:h,g:f.elements.gender.value,n:f.elements.nationality.value};set('lib_users',users);
      say(T('تم إنشاء الحساب. هنحولك لتسجيل الدخول...','Account created. Taking you to login...'),1);
      setTimeout(function(){location.href=page('login')+(next()?'?next='+encodeURIComponent(next()):'')},900);
    }else{
      if(!users[u]||users[u].h!==h){say(T('اسم المستخدم أو كلمة المرور غلط. لو ملكش حساب اعمل حساب جديد.','Wrong username or password. No account yet? Sign up first.'),0);return}
      localStorage.setItem('lib_session',u);
      location.href=safeNext(next())||page('index');
    }});
})}

function pickDays(b,cb){var o=document.createElement('div');o.className='pkov';o.setAttribute('role','dialog');
var opts=[[1,T('يوم واحد','1 day')],[3,T('3 أيام','3 days')],[7,T('أسبوع','1 week')]];
o.innerHTML='<div class="pkbox"><h3>'+T('اختار مدة الاستعارة','Choose the loan period')+'</h3><p>'+esc(b.t[L])+'</p>'+opts.map(function(x){return '<button type="button" class="pkbtn" data-pk="'+x[0]+'">'+x[1]+'</button>'}).join('')+'<button type="button" class="pkcancel" data-pk="0">'+T('إلغاء','Cancel')+'</button></div>';
o.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-pk');if(v===null&&e.target!==o)return;e.stopPropagation();document.body.removeChild(o);if(v&&+v)cb(+v)});
document.body.appendChild(o)}
// borrow page
if(pg==='borrow'){
  var msgEl=document.getElementById('msg'),q=document.getElementById('q');
  var dl=document.getElementById('booklist');
  function say(t,ok){msgEl.className='msg '+(ok?'ok':'err');msgEl.textContent=t}
  function render(){
    var av=BOOKS.filter(available);
    dl.innerHTML=av.map(function(b){return '<option value="'+esc(b.t[L])+'">'}).join('');
    document.getElementById('avail').innerHTML=BOOKS.map(function(b){var ok=available(b);
      return '<li><div><b>'+esc(b.t[L])+'</b><small>'+esc(b.a[L])+' · '+esc(b.s[L])+'</small></div>'+
      (ok?'<button class="mini" data-b="'+b.id+'">'+T('استعارة','Borrow')+'</button>':'<span class="tag out">'+T('مستعار','Borrowed')+'</span>')+'</li>'}).join('');
    var m=mine();
    document.getElementById('mine').innerHTML=m.length?m.map(function(l){var b=BOOKS[l.id-1];
      return '<li><div><b>'+esc(b.t[L])+'</b><small>'+left(l).txt+' · '+T('التسليم: ','Due: ')+fmt(l.due)+'</small></div><button class="mini ghost" data-r="'+l.id+'">'+T('إرجاع','Return')+'</button></li>'}).join(''):'<li class="empty">'+T('مفيش كتب مستعارة دلوقتي.','No borrowed books yet.')+'</li>';
    document.getElementById('cnt').textContent=m.length+'/'+MAX;
  }
  function borrow(b){
    if(!b){say(T('اكتب اسم كتاب من الموجودين أو اختار من القايمة.','Type a book name from the list or pick one below.'),0);return}
    if(!available(b)){say(T('الكتاب ده مستعار دلوقتي.','That book is currently borrowed.'),0);return}
    if(mine().length>=MAX){say(T('وصلت للحد الأقصى: 3 كتب. ارجع كتاب الأول.','You reached the limit of 3 books. Return one first.'),0);return}
    pickDays(b,function(d){var l=loans(),u=me();l[u]=l[u]||[];var now=Date.now();l[u].push({id:b.id,at:now,d:d,due:now+d*864e5});set('lib_loans',l);
    say(T('تمت استعارة "','Borrowed "')+b.t[L]+T('" لمدة ','" for ')+dlabel(d)+T('. التسليم: ','. Due: ')+fmt(now+d*864e5)+T(' (هتلاقيه في كتبي)',' (see it in My books)'),1);q.value='';render()});
  }
  document.getElementById('bf').addEventListener('submit',function(e){e.preventDefault();
    var v=q.value.trim().toLowerCase();var b=BOOKS.filter(function(x){return x.t[L].toLowerCase()===v||x.t[1-L].toLowerCase()===v})[0]||BOOKS.filter(function(x){return v&&x.t[L].toLowerCase().indexOf(v)>-1})[0];
    if(!b&&v){say(T('مفيش كتاب بالاسم ده في المكتبة.','No book with that name in the library.'),0);return}
    borrow(b)});
  document.addEventListener('click',function(e){var t=e.target;
    if(t.getAttribute&&t.getAttribute('data-b'))borrow(BOOKS[t.getAttribute('data-b')-1]);
    if(t.getAttribute&&t.getAttribute('data-r')){var id=+t.getAttribute('data-r'),l=loans(),u=me();l[u]=(l[u]||[]).filter(function(x){return x.id!==id});set('lib_loans',l);say(T('تم إرجاع الكتاب.','Book returned.'),1);render()}});
  render();
}

// search page
if(pg==='search'){
  var sq=document.getElementById('sq'),sm=document.getElementById('only'),res=document.getElementById('res');
  function draw(){
    var v=sq.value.trim().toLowerCase(),m=mine();
    var list=BOOKS.filter(function(b){
      var hit=!v||(b.t[0]+' '+b.t[1]+' '+b.a[0]+' '+b.a[1]+' '+b.s[0]+' '+b.s[1]).toLowerCase().indexOf(v)>-1;
      var isM=m.some(function(x){return x.id===b.id});
      return hit&&(!sm.checked||isM)});
    res.innerHTML=list.length?list.map(function(b){var l=m.filter(function(x){return x.id===b.id})[0],ok=available(b)&&!l;
      return '<div class="res"><h3>'+esc(b.t[L])+'</h3><dl><dt>'+T('المؤلف','Author')+'</dt><dd>'+esc(b.a[L])+'</dd><dt>'+T('التخصص','Subject')+'</dt><dd>'+esc(b.s[L])+'</dd><dt>'+T('الحالة','Status')+'</dt><dd>'+
      (l?'<span class="tag mine">'+T('مستعار منك','Borrowed by you')+'</span>':ok?'<span class="tag in">'+T('متاح','Available')+'</span>':'<span class="tag out">'+T('مستعار','Borrowed')+'</span>')+'</dd>'+
      (l?'<dt>'+T('تاريخ الاستعارة','Borrowed on')+'</dt><dd>'+fmt(l.at)+'</dd><dt>'+T('التسليم','Due')+'</dt><dd>'+fmt(l.due)+' · '+left(l).txt+'</dd>':'')+
      '</dl>'+(ok?'<button type="button" class="mini" data-sb="'+b.id+'">'+T('استعارة','Borrow')+'</button>':'')+'</div>'}).join(''):'<p class="empty">'+T('مفيش نتايج.','No results.')+'</p>';
  }
  var sbm=document.getElementById('smsg');
  document.addEventListener('click',function(e){var t=e.target;var id=t.getAttribute&&t.getAttribute('data-sb');if(!id)return;
    var b=BOOKS[id-1],l=loans(),u=me();l[u]=l[u]||[];
    function say2(x,ok){sbm.className='msg '+(ok?'ok':'err');sbm.textContent=x}
    if(!available(b)){say2(T('الكتاب ده مستعار دلوقتي.','That book is currently borrowed.'),0);draw();return}
    if(l[u].length>=MAX){say2(T('وصلت للحد الأقصى: 3 كتب. ارجع كتاب الأول من صفحة الاستعارة.','You reached the limit of 3 books. Return one first on the Borrow page.'),0);return}
    pickDays(b,function(d){var now=Date.now();l[u].push({id:b.id,at:now,d:d,due:now+d*864e5});set('lib_loans',l);
    say2(T('تمت استعارة "','Borrowed "')+b.t[L]+T('" لمدة ','" for ')+dlabel(d)+T('. التسليم: ','. Due: ')+fmt(now+d*864e5)+T(' (هتلاقيه في كتبي)',' (see it in My books)'),1);draw()})});
  sq.addEventListener('input',draw);sm.addEventListener('change',draw);draw();
}

if(pg==='mybooks'){
  var ml=document.getElementById('ml'),mn=document.getElementById('mnote'),mm=document.getElementById('mmsg');
  function drawM(){
    var m=mine().slice().sort(function(a,b){return a.due-b.due});
    var ex=m.filter(function(x){return x.due<=Date.now()});
    mn.innerHTML=ex.length?'<div class="msg err" style="display:block">'+T('انتهت مدة استعارة '+ex.length+(ex.length===1?' كتاب. ارجعه للمكتبة.':' كتب. ارجعهم للمكتبة.'),ex.length+(ex.length===1?' loan has ended. Please return the book.':' loans have ended. Please return the books.'))+'</div>':'';
    document.getElementById('cnt').textContent=m.length+'/'+MAX;
    ml.innerHTML=m.length?m.map(function(l){var b=BOOKS[l.id-1],r=left(l);
      return '<div class="res loan'+(r.exp?' expired':'')+'"><div class="rem'+(r.exp?' exp':r.warn?' warn':'')+'">'+(r.exp?'⚠ ':'⏳ ')+r.txt+'</div><h3>'+esc(b.t[L])+'</h3><dl><dt>'+T('المؤلف','Author')+'</dt><dd>'+esc(b.a[L])+'</dd><dt>'+T('المدة','Period')+'</dt><dd>'+dlabel(l.d||Math.round((l.due-l.at)/864e5))+'</dd><dt>'+T('تاريخ الاستعارة','Borrowed on')+'</dt><dd>'+fmt(l.at)+'</dd><dt>'+T('التسليم','Due')+'</dt><dd>'+fmt(l.due)+'</dd></dl><button class="mini ghost" data-r="'+l.id+'">'+T('إرجاع','Return')+'</button></div>'}).join(''):'<p class="empty">'+T('مفيش كتب مستعارة دلوقتي. روح البحث في المكتبة واستعير كتاب.','No borrowed books yet. Search the library and borrow one.')+'</p>';
  }
  document.addEventListener('click',function(e){var t=e.target;if(t.getAttribute&&t.getAttribute('data-r')){var id=+t.getAttribute('data-r'),l=loans(),u=me();l[u]=(l[u]||[]).filter(function(x){return x.id!==id});set('lib_loans',l);mm.className='msg ok';mm.textContent=T('تم إرجاع الكتاب.','Book returned.');drawM()}});
  drawM();setInterval(drawM,60000);
}
})();
