/* Roldan Demolition questionnaire. One question per screen. Answers are sent to /api/roldan-submit. */
(function(){
'use strict';
var KEY='na-roldan-v1';
var JERRY='Jerry', PEGGY='Peggy';
/* type: m = pick any, s = pick one. */
var Q=[
 {id:'j1',sec:JERRY,t:'m',q:'Where do bid invitations come from?',help:'Tap all that apply.',o:['Email from general contractors','Plan rooms (BuildingConnected, PlanHub, etc.)','Phone calls or texts from GCs','Past clients call me directly','Other']},
 {id:'j2',sec:JERRY,t:'m',q:'About how many bid invitations come in a normal week?',o:['Fewer than 5','5 to 15','15 to 30','More than 30']},
 {id:'j3',sec:JERRY,t:'m',q:'Where does bidding slow down most?',help:'Tap all that apply.',o:['Getting the plans','Takeoff and quantities','Pricing disposal, hauling and subs','Waiting on numbers from other people','Writing and sending the proposal','It runs smooth']},
 {id:'j4',sec:JERRY,t:'m',q:'How do you decide to chase a job or pass?',help:'Tap all that apply.',o:['Size of the job','Who the GC is','Schedule and location','How the GC pays','Asbestos or hazmat risk','Gut feel','No set rule']},
 {id:'j5',sec:JERRY,t:'m',q:'How do you keep track of bids you sent: won, lost or never heard back?',o:['Spreadsheet','Paper or notebook','Email only','In my head','Software (tell us which)']},
 {id:'j6',sec:JERRY,t:'m',q:'How do crews find out where they work tomorrow?',o:['Phone calls','Group text','The foreman handles it','Whiteboard or paper','An app']},
 {id:'j7',sec:JERRY,t:'m',q:'A casino moves a night shift at the last minute. How hard is that?',o:['Easy, a quick text','A few annoying phone calls','A real scramble','It happens a lot and costs us']},
 {id:'j8',sec:JERRY,t:'m',q:'How do you keep track of equipment: excavators, skid steers, breakers?',o:['Spreadsheet','Whiteboard or paper','The foremen just know','Software (tell us which)','We don\u2019t track it well']},
 {id:'j9',sec:JERRY,t:'m',q:'Daily reports, photos and sign-offs for the GC: how do they get done?',help:'Tap all that apply.',o:['Foremen fill out paper','Photos get texted around','I put it together at night','The office puts it together','Few are required']},
 {id:'j10',sec:JERRY,t:'m',q:'The scope changes on site. How does extra work get written up and paid?',o:['Written up and approved right away','Handshake first, paperwork later','Sometimes extra work slips through unbilled','A lot of extra work goes unbilled']},
 {id:'j11',sec:JERRY,t:'m',q:'If you got 10 hours a week back, what would you do with them?',help:'Tap all that apply.',o:['Chase more bids','Be out on the jobs','Time with family','Rest','Other']},
 {id:'j12',sec:JERRY,t:'m',q:'What\u2019s the one task you dread most each week?',help:'Tap the main one, or a few.',o:['Bids and takeoffs','Paperwork and payroll','Chasing payments','Scheduling crews','Phone calls and email','Insurance and compliance papers','Other']},
 {id:'j13',sec:JERRY,t:'m',q:'What software do you use now?',help:'Tap all that apply.',o:['QuickBooks','A payroll service','Email (Outlook or Gmail)','Spreadsheets','Mostly paper','Other']},
 {id:'j14',sec:JERRY,t:'m',q:'What has to keep working no matter what we change?',help:'Tap all that apply.',o:['Payroll goes out on time','Union reports','Phone and email','QuickBooks','How the crews get scheduled','Other']},
 {gate:true,id:'gate'},
 {id:'p1',sec:PEGGY,t:'m',q:'Union paperwork each pay period (Local 872): how much time does it take?',help:'Certified payroll, fringe reports, dues.',o:['Under 2 hours','2 to 5 hours','5 to 10 hours','More than 10 hours']},
 {id:'p2',sec:PEGGY,t:'m',q:'Insurance certificates and lien waivers: how do they get done?',o:['I request each one from the agent','The agent sends them quickly','We\u2019re always behind on them','The GC chases us for them']},
 {id:'p3',sec:PEGGY,t:'m',q:'Safety papers, hazmat, permits and OSHA records: where do they live?',help:'Tap all that apply.',o:['Paper binders','Computer folders','Email','Scattered around','Someone else keeps them']},
 {id:'p4',sec:PEGGY,t:'m',q:'About how long after you bill does a GC pay?',help:'Include retention in the note if you can.',o:['30 days or less','About 45 days','About 60 days','Longer than 60 days','It depends on the GC']},
 {id:'p5',sec:PEGGY,t:'m',q:'Scrap metal and recycling money: how is it tracked?',o:['Matched back to each job','Tracked in total only','Not really tracked','We don\u2019t get any']}
];
var contactStep={id:'contact',contact:true};
var steps=Q.concat([contactStep]);
var starHint='Select all that apply, then star \u2605 the most important one.';
var S=load();
var body=document.getElementById('rd-body'), lbl=document.getElementById('rd-lbl'), prog=document.getElementById('rd-prog'), live=document.getElementById('rd-live');
var tsKey=null, tsToken='', tsState='off', tsId=null;

function load(){
  var d=null;
  try{ d=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  if(!d||typeof d!=='object') d={};
  return {i:+d.i||0, a:d.a&&typeof d.a==='object'?d.a:{}, name:d.name||'Jerry Roldan', phone:d.phone||'', peggy:!!d.peggy, done:false};
}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify({i:S.i,a:S.a,name:S.name,phone:S.phone,peggy:S.peggy})); }catch(e){} }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function ans(id){ return S.a[id]||(S.a[id]={p:[],n:'',s:null}); }

/* The steps that are shown. Peggy's questions only appear if she is chosen. */
function path(){
  return steps.filter(function(s){ return !(s.sec===PEGGY && !S.peggy); });
}
function progressFor(p,idx){
  var total=p.length; return Math.round(((idx)/(total-1))*100);
}

function render(dir){
  var p=path();
  if(S.i>=p.length) S.i=p.length-1;
  if(S.i<0) S.i=0;
  var s=p[S.i];
  var h='';
  if(s.gate) h=renderGate(s,p);
  else if(s.contact) h=renderContact(s,p);
  else h=renderQ(s,p);
  document.body.classList.toggle('rd-compact',S.i>0);
  body.innerHTML='<div class="qwrap'+(dir==='back'?' back':'')+'">'+h+'</div>';
  prog.style.width=progressFor(p,S.i)+'%';
  wire(s,p);
  save();
  var top=document.getElementById('main'); if(top&&top.scrollIntoView&&S.i>0){ try{ window.scrollTo({top:0}); }catch(e){} }
  if(live) live.textContent=lbl.textContent;
}
function qNumber(s,p){
  var jerry=p.filter(function(x){return x.sec===JERRY;});
  var j=jerry.indexOf(s);
  if(j>=0) return 'Question '+(j+1)+' of '+jerry.length;
  var pp=p.filter(function(x){return x.sec===PEGGY;});
  return 'Peggy\u2019s question '+(pp.indexOf(s)+1)+' of '+pp.length;
}
function navHtml(nextLabel){
  return '<div class="scan-nav">'+(S.i>0?'<button type="button" class="btn btn-g" data-act="back"><span aria-hidden="true">\u2190</span> Back</button>':'<span></span>')+'<button type="button" class="btn btn-p" data-act="next">'+nextLabel+' <span class="arr" aria-hidden="true">\u2192</span></button></div>';
}
function renderQ(s,p){
  lbl.textContent=qNumber(s,p);
  var a=ans(s.id);
  var base=s.help||'';
  var help=base.indexOf('Tap all that apply.')===0 ? starHint+base.slice('Tap all that apply.'.length) : (base ? base+' '+starHint : starHint);
  var h=(s.sec===PEGGY?'<p class="rd-sec">Peggy\u2019s section</p>':'')+'<h2 class="qtitle" id="rq">'+esc(s.q)+'</h2>';
  h+='<p class="qhelp">'+esc(help)+'</p>';
  h+='<div class="answers" role="group" aria-labelledby="rq">';
  s.o.forEach(function(o,k){
    var on=a.p.indexOf(o)>=0;
    var starred=a.s===o;
    h+='<label class="ans multi"><input type="checkbox" name="q" value="'+k+'"'+(on?' checked':'')+'><span class="box" aria-hidden="true"></span><span><b>'+esc(o)+'</b></span><button type="button" class="star-btn'+(starred?' on':'')+'" data-val="'+k+'" aria-pressed="'+(starred?'true':'false')+'" aria-label="Mark as most important" '+(on?'':'disabled')+'>\u2605</button></label>';
  });
  h+='</div>';
  h+='<div class="field"><label for="rd-note">Anything to add?<span class="opt-l">optional</span></label><textarea id="rd-note" rows="3" maxlength="1500" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Type here or tap the microphone on your keyboard to talk">'+esc(a.n)+'</textarea><span class="rd-tip">Tip: tap the microphone on your phone\u2019s keyboard to talk instead of type.</span></div>';
  return h+navHtml('Next');
}
function renderGate(s,p){
  lbl.textContent='Almost done';
  var h='<h2 class="qtitle">That\u2019s all of Jerry\u2019s questions. Thank you!</h2>';
  h+='<p class="qhelp">There are 5 optional questions about payroll, insurance papers and getting paid. <b>Peggy handles this? Hand her the phone or skip.</b></p>';
  h+='<div class="rd-gate"><button type="button" class="btn btn-p" data-act="peggy">Hand to Peggy: 5 quick questions</button><button type="button" class="btn btn-g" data-act="skip">Skip, go to the last step</button></div>';
  h+='<div class="scan-nav"><button type="button" class="btn btn-g" data-act="back"><span aria-hidden="true">\u2190</span> Back</button><span></span></div>';
  return h;
}
function renderContact(s,p){
  lbl.textContent='Last step';
  var h='<h2 class="qtitle">Last step: who is this?</h2><p class="qhelp">Fix the name if someone else filled this in.</p>';
  h+='<div class="field"><label for="rd-name">Your name</label><input id="rd-name" type="text" autocomplete="name" maxlength="80" value="'+esc(S.name)+'"><p class="err" id="err-name" role="alert">Please enter a name.</p></div>';
  h+='<div class="field"><label for="rd-phone">Phone number<span class="opt-l">optional</span></label><input id="rd-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="40" value="'+esc(S.phone)+'"><p class="err" id="err-phone" role="alert">Use digits, spaces and + ( ) . - only.</p></div>';
  h+='<div class="rd-hp" aria-hidden="true"><label>Company website<input id="rd-hp" type="text" tabindex="-1" autocomplete="off"></label></div>';
  h+=(tsKey?'<p class="rd-tip">One quick check: if a box shows up below, tap it. Then tap Submit.</p>':'')+'<div id="rd-ts" class="rd-tswrap"></div><p class="err" id="err-ts" role="alert"></p><p class="err" id="err-send" role="alert"></p>';
  h+='<div class="scan-nav"><button type="button" class="btn btn-g" data-act="back"><span aria-hidden="true">\u2190</span> Back</button><button type="button" class="btn btn-p" data-act="submit">Submit <span class="arr" aria-hidden="true">\u2192</span></button></div>';
  return h;
}
function readQ(s){
  var a=ans(s.id), picks=[];
  var inputs=body.querySelectorAll('input[name=q]');
  for(var k=0;k<inputs.length;k++){ if(inputs[k].checked) picks.push(s.o[+inputs[k].value]); }
  a.p=picks;
  var on=body.querySelector('.star-btn.on');
  a.s=on?s.o[+on.getAttribute('data-val')]:null;
  if(a.s && picks.indexOf(a.s)<0) a.s=null;
  var n=document.getElementById('rd-note'); if(n) a.n=n.value;
}
function wire(s,p){
  body.onclick=function(e){
    var t=e.target.closest?e.target.closest('[data-act]'):null; if(!t) return;
    var act=t.getAttribute('data-act');
    if(act==='back'){ if(!s.gate&&!s.contact) readQ(s); if(s.contact) readContact(); S.i=Math.max(0,S.i-1); render('back'); }
    else if(act==='next'){ readQ(s); S.i++; render(); }
    else if(act==='peggy'){ S.peggy=true; S.i++; render(); }
    else if(act==='skip'){ S.peggy=false; S.i=path().length-1; render(); }
    else if(act==='submit'){ submit(); }
  };
  if(s.contact) mountTurnstile();
  if(!s.gate&&!s.contact) wireStars(s);
}
/* Same star behaviour as the AI Opportunity Scan: star only an answer you picked, one star per question,
   starring is optional, tapping the star again removes it, unpicking a starred answer removes the star. */
function wireStars(s){
  var a=ans(s.id);
  var stars=body.querySelectorAll('.star-btn');
  function sync(){
    for(var k=0;k<stars.length;k++){
      var st=stars[k], inp=st.parentElement.querySelector('input');
      st.disabled=!inp.checked;
      var on=a.s===s.o[+st.getAttribute('data-val')] && inp.checked;
      st.classList.toggle('on',on);
      st.setAttribute('aria-pressed',on?'true':'false');
    }
  }
  for(var j=0;j<stars.length;j++){
    stars[j].addEventListener('click',function(e){
      e.preventDefault(); e.stopPropagation();
      var inp=this.parentElement.querySelector('input');
      if(!inp.checked) return;
      var val=s.o[+this.getAttribute('data-val')];
      a.s=(a.s===val)?null:val;
      sync(); save();
    });
  }
  var ins=body.querySelectorAll('input[name=q]');
  for(var m=0;m<ins.length;m++){
    ins[m].addEventListener('change',function(){
      if(!this.checked && a.s===s.o[+this.value]) a.s=null;
      sync();
    });
  }
  sync();
}
function readContact(){
  var n=document.getElementById('rd-name'), ph=document.getElementById('rd-phone');
  if(n) S.name=n.value; if(ph) S.phone=ph.value;
}
/* Turnstile, the same spam check the AI Opportunity Scan uses. */
function mountTurnstile(){
  if(!tsKey){ tsState='off'; return; }
  function note(msg){ var e=document.getElementById('err-ts'); if(e){ e.textContent=msg; e.classList.add('on'); } }
  function draw(){
    var el=document.getElementById('rd-ts');
    if(!el||!window.turnstile||typeof window.turnstile.render!=='function'){ tsState='failed'; note('The spam check could not load. Please try again in a moment.'); return; }
    try{
      tsToken='';
      tsId=window.turnstile.render(el,{sitekey:tsKey,theme:'dark',
        callback:function(tok){ tsToken=tok; tsState='ready'; var e=document.getElementById('err-ts'); if(e) e.classList.remove('on'); },
        'expired-callback':function(){ tsToken=''; },
        'error-callback':function(){ tsState='failed'; note('The spam check could not load. Please try again in a moment.'); }});
      tsState='widget';
    }catch(err){ tsState='failed'; note('The spam check could not load. Please try again in a moment.'); }
  }
  if(window.turnstile&&typeof window.turnstile.render==='function'){ draw(); return; }
  var ex=document.getElementById('cf-turnstile-api');
  if(ex){ ex.addEventListener('load',draw); return; }
  var sc=document.createElement('script'); sc.id='cf-turnstile-api';
  sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async=false;
  sc.onload=draw; sc.onerror=function(){ tsState='failed'; note('The spam check could not load. Please try again in a moment.'); };
  document.head.appendChild(sc);
}
function submit(){
  readContact();
  var name=(S.name||'').replace(/\s+/g,' ').trim(), phone=(S.phone||'').trim();
  var en=document.getElementById('err-name'), ep=document.getElementById('err-phone'), es=document.getElementById('err-send'), et=document.getElementById('err-ts');
  [en,ep,es].forEach(function(x){ if(x) x.classList.remove('on'); });
  var bad=false;
  if(!name){ en.classList.add('on'); bad=true; }
  if(!/^[0-9+().\-\s]{0,40}$/.test(phone)){ ep.classList.add('on'); bad=true; }
  if(bad) return;
  if(tsKey && !tsToken){ et.textContent='Please wait a moment for the spam check to finish, then tap Submit again.'; et.classList.add('on'); return; }
  var out=[];
  path().forEach(function(s){
    if(s.gate||s.contact) return;
    var a=S.a[s.id]||{p:[],n:''};
    out.push({id:s.id,section:s.sec,q:s.q,picks:a.p.slice(0,12),star:(a.s&&a.p.indexOf(a.s)>=0)?a.s:null,note:(a.n||'').trim()});
  });
  var hp=document.getElementById('rd-hp');
  var payload={company_website:hp?hp.value:'',turnstileToken:tsToken||'',name:name,phone:phone,peggy:S.peggy,answers:out};
  var btn=body.querySelector('[data-act=submit]'); if(btn){ btn.disabled=true; btn.textContent='Sending...'; }
  var ctrl=typeof AbortController==='function'?new AbortController():null;
  var timer=setTimeout(function(){ if(ctrl) ctrl.abort(); },20000);
  function fail(msg){
    clearTimeout(timer);
    if(btn){ btn.disabled=false; btn.innerHTML='Submit <span class="arr" aria-hidden="true">\u2192</span>'; }
    es.textContent=msg; es.classList.add('on');
    if(window.turnstile&&tsId!=null){ try{ window.turnstile.reset(tsId); tsToken=''; }catch(e){} }
  }
  fetch('/api/roldan-submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},credentials:'same-origin',body:JSON.stringify(payload),signal:ctrl?ctrl.signal:undefined})
  .then(function(r){ return r.json().then(function(j){ return {s:r.status,j:j}; }).catch(function(){ return {s:r.status,j:null}; }); })
  .then(function(res){
    if(res.j&&res.j.sent){ clearTimeout(timer); thanks(name); return; }
    if(res.s===403) return fail('The spam check did not pass. Please tap Submit again.');
    if(res.s===429) return fail('Too many tries. Please wait a few minutes and try again.');
    fail('Sorry, that did not send. Your answers are saved on this phone. Please tap Submit again, or call Clint at (702) 714-0714.');
  }).catch(function(){ fail('Sorry, that did not send. Your answers are saved on this phone. Please tap Submit again, or call Clint at (702) 714-0714.'); });
}
function thanks(name){
  try{ localStorage.removeItem(KEY); }catch(e){}
  S.done=true; lbl.textContent='All done'; prog.style.width='100%';
  var first=name.split(' ')[0]||'';
  body.innerHTML='<div class="qwrap rd-thanks"><div class="tick" aria-hidden="true">\u2713</div><h2 class="qtitle">Thank you'+(first?', '+esc(first):'')+'!</h2><p class="qhelp">Your answers went to Clint. He\u2019ll look them over and get back to you with ideas to save you time. You can close this page.</p></div>';
  if(live) live.textContent='Thank you. Your answers were sent.';
  try{ window.scrollTo({top:0}); }catch(e){}
}
function start(){
  var go=function(){ if(!started){ started=true; render(); } }, started=false;
  setTimeout(go,2500);
  fetch('/api/scan-config',{headers:{'Accept':'application/json'},credentials:'same-origin'})
   .then(function(r){ return r.json(); })
   .then(function(j){ if(j&&j.turnstileSiteKey&&!/placeholder/i.test(j.turnstileSiteKey)) tsKey=j.turnstileSiteKey; })
   .catch(function(){})
   .then(go);
}
start();
})();
