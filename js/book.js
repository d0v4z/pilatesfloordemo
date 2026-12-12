/* Booking: pick a slot -> details -> confirmation popup -> WhatsApp */
(function(){
  var D=document, WA="96171266000";
  var CL={
    reformer:{en:"Reformer",ar:"ريفورمر",min:50,lvl:{en:"All levels",ar:"كل المستويات"}},
    tower:{en:"Tower",ar:"تاور",min:50,lvl:{en:"All levels",ar:"كل المستويات"}},
    combo:{en:"Combo · Reformer + Tower",ar:"كومبو · ريفورمر + تاور",min:55,lvl:{en:"Some experience",ar:"خبرة بسيطة"}},
    chair:{en:"Chair",ar:"تشير",min:45,lvl:{en:"Intermediate",ar:"متوسّط"}},
    mat:{en:"Mat",ar:"ماط",min:50,lvl:{en:"All levels",ar:"كل المستويات"}},
    private:{en:"Private 1:1",ar:"حصّة خاصّة 1:1",min:55,lvl:{en:"Just you, every apparatus",ar:"أنت فقط، كل الأجهزة"}},
    semi:{en:"Semi-private (2 to 3)",ar:"شبه خاصّة (2 إلى 3)",min:55,lvl:{en:"Bring a friend",ar:"أحضر صديقاً"}}
  };
  /* demo timetable, Mon=1..Fri=5 (placeholder until the studio sends real times) */
  var WEEK={1:[["09:00","reformer"],["10:30","mat"],["12:30","combo"],["16:00","tower"]],
            2:[["09:00","reformer"],["11:00","chair"],["13:00","reformer"],["16:00","mat"]],
            3:[["09:00","tower"],["10:30","reformer"],["12:30","mat"],["16:00","combo"]],
            4:[["09:00","reformer"],["11:00","combo"],["13:00","chair"],["16:00","reformer"]],
            5:[["09:00","mat"],["10:30","reformer"],["12:30","tower"]]};
  var t=function(k){return PF.t(k)}, L=function(){return PF.lang};
  var loc=function(){return L()==="ar"?"ar-LB-u-nu-latn":"en-GB"};
  function nm(k){return CL[k][L()]}

  /* Beirut "today" */
  function beirutNow(){var p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Beirut",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
    var g=function(x){return +p.find(function(q){return q.type===x}).value}; return {d:new Date(Date.UTC(g("year"),g("month")-1,g("day"))),m:g("hour")*60+g("minute")}}
  var now=beirutNow(), days=[];
  for(var i=0;i<8;i++){var d=new Date(now.d.getTime()+i*864e5); days.push({date:d,wd:d.getUTCDay(),today:i===0})}

  var st={mode:"group",day:null,slot:null,priv:null,lvl:"first"};
  var qs=new URLSearchParams(location.search).get("c");

  function fmtDay(d,o){return new Intl.DateTimeFormat(loc(),Object.assign({timeZone:"UTC"},o)).format(d)}
  function past(day,time){if(!day.today)return false;var hm=time.split(":");return (+hm[0])*60+(+hm[1])<=now.m}

  var elDays=D.getElementById("days"), elSlots=D.getElementById("slots"), elPriv=D.getElementById("privOpts"), sel=D.getElementById("selBox"),
      mbar=D.getElementById("mbar"), bk=D.getElementById("bk"), err=D.getElementById("err");

  function renderDays(){
    elDays.innerHTML=days.map(function(x,i){var off=!WEEK[x.wd];
      return '<button class="day'+(off?" off":"")+(st.day===i?" on":"")+'" data-i="'+i+'"><small>'+fmtDay(x.date,{weekday:"short"})+'</small><b>'+fmtDay(x.date,{day:"numeric"})+'</b><small>'+(off?t("b.closed"):fmtDay(x.date,{month:"short"}))+'</small></button>'}).join("");
  }
  function renderSlots(){
    var day=days[st.day], list=WEEK[day.wd]||[];
    elSlots.innerHTML=list.map(function(s,j){var k=s[1],pst=past(day,s[0]),on=st.slot&&st.slot.day===st.day&&st.slot.j===j;
      return '<button class="slot rv in'+(on?" on":"")+'" data-j="'+j+'"'+(pst?' disabled style="opacity:.4;pointer-events:none"':'')+'><span class="t" dir="ltr">'+s[0]+'<small>'+CL[k].min+' '+t("b.min")+'</small></span><span><h4>'+nm(k)+'</h4><div class="m">'+(pst?t("b.full"):CL[k].lvl[L()])+'</div></span><span class="pick">+</span></button>'}).join("");
  }
  function renderPriv(){
    elPriv.innerHTML='<p style="color:var(--ink2);margin:26px 0 6px">'+t("b.privPick")+'</p>'+["private","semi"].map(function(k){
      return '<button class="slot rv in'+(st.priv===k?" on":"")+'" data-p="'+k+'"><span class="t">'+(k==="private"?"1:1":"2–3")+'<small>'+CL[k].min+' '+t("b.min")+'</small></span><span><h4>'+nm(k)+'</h4><div class="m">'+CL[k].lvl[L()]+'</div></span><span class="pick">+</span></button>'}).join("");
    var pd=D.getElementById("pDay"), keep=pd.value;
    pd.innerHTML=days.filter(function(x){return WEEK[x.wd]}).map(function(x){var v=x.date.toISOString().slice(0,10);return '<option value="'+v+'">'+fmtDay(x.date,{weekday:"long",day:"numeric",month:"long"})+'</option>'}).join("");
    if(keep)pd.value=keep;
  }
  function summary(){
    if(st.mode==="group"&&st.slot){var d=days[st.slot.day],s=WEEK[d.wd][st.slot.j];
      return {cls:nm(s[1]),when:fmtDay(d.date,{weekday:"long",day:"numeric",month:"long"})+" · "+s[0],dur:CL[s[1]].min}}
    if(st.mode==="private"&&st.priv){var pd=D.getElementById("pDay"),pt=D.getElementById("pTime");
      return {cls:nm(st.priv),when:t("msg.pref")+": "+(pd.options[pd.selectedIndex]||{}).text+" · "+(pt.options[pt.selectedIndex]||{}).text,dur:CL[st.priv].min}}
    return null}
  function renderSel(){
    var s=summary();
    sel.innerHTML=s?'<b>'+s.cls+'</b>'+s.when+' · '+s.dur+' '+t("b.min"):t("b.none");
    var show=!!s&&window.innerWidth<=600;
    D.getElementById("mbarT").textContent=s?s.cls:""; D.getElementById("mbarS").textContent=s?s.when:"";
    mbar.classList.toggle("on",show); D.body.classList.toggle("has-bar",show);
  }
  function renderAll(){renderDays();renderSlots();renderPriv();renderSel();
    D.querySelectorAll(".tabs button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-mode")===st.mode)});
    bk.classList.toggle("mode-private",st.mode==="private");
    D.querySelectorAll("#lvl button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-l")===st.lvl)});}

  /* first open day with a future slot */
  st.day=days.findIndex(function(x){return (WEEK[x.wd]||[]).some(function(s){return !past(x,s[0])})});
  if(qs==="private"||qs==="semi"){st.mode="private";st.priv=qs}
  else if(qs&&CL[qs]){ for(var a=0;a<days.length&&!st.slot;a++){(WEEK[days[a].wd]||[]).forEach(function(s,j){if(!st.slot&&s[1]===qs&&!past(days[a],s[0])){st.slot={day:a,j:j};st.day=a}})} }

  elDays.addEventListener("click",function(e){var b=e.target.closest(".day");if(!b)return;st.day=+b.getAttribute("data-i");renderDays();renderSlots();});
  elSlots.addEventListener("click",function(e){var b=e.target.closest(".slot");if(!b)return;var j=+b.getAttribute("data-j");
    st.slot=(st.slot&&st.slot.day===st.day&&st.slot.j===j)?null:{day:st.day,j:j};err.textContent="";renderSlots();renderSel();PF.track("slot_pick")});
  elPriv.addEventListener("click",function(e){var b=e.target.closest(".slot");if(!b)return;st.priv=b.getAttribute("data-p");err.textContent="";renderPriv();renderSel()});
  ["pDay","pTime"].forEach(function(id){D.getElementById(id).addEventListener("change",renderSel)});
  D.querySelectorAll(".tabs button").forEach(function(b){b.addEventListener("click",function(){st.mode=b.getAttribute("data-mode");renderAll()})});
  D.getElementById("lvl").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;st.lvl=b.getAttribute("data-l");renderAll()});
  D.getElementById("mbarGo").addEventListener("click",function(){D.getElementById("panel").scrollIntoView({behavior:"smooth",block:"start"});setTimeout(function(){D.getElementById("fName").focus({preventScroll:true})},600)});
  window.addEventListener("resize",renderSel);
  D.addEventListener("langchange",renderAll);

  /* remember details for next time */
  try{var saved=JSON.parse(localStorage.getItem("pf_me")||"{}");if(saved.n)D.getElementById("fName").value=saved.n;if(saved.p)D.getElementById("fPhone").value=saved.p}catch(e){}

  var scrim=D.getElementById("scrim"), modal=D.getElementById("modal");
  function closeM(){modal.classList.remove("on");scrim.classList.remove("on")}
  scrim.addEventListener("click",closeM); D.getElementById("mClose").addEventListener("click",closeM); D.getElementById("mEdit").addEventListener("click",closeM);
  D.addEventListener("keydown",function(e){if(e.key==="Escape")closeM()});

  D.getElementById("confirm").addEventListener("click",function(){
    var s=summary(), n=D.getElementById("fName").value.trim(), p=D.getElementById("fPhone").value.trim(), note=D.getElementById("fNote").value.trim();
    if(!s){err.textContent=t("e.slot");return}
    if(n.length<2){err.textContent=t("e.name");D.getElementById("fName").focus();return}
    if(p.replace(/\D/g,"").length<7){err.textContent=t("e.phone");D.getElementById("fPhone").focus();return}
    err.textContent="";
    try{localStorage.setItem("pf_me",JSON.stringify({n:n,p:p}))}catch(e){}
    var lv=t("l."+st.lvl);
    var msg=t("msg.hi")+"\n\n• "+s.cls+"\n• "+s.when+"\n• "+t("m.name")+": "+n+"\n• "+t("v.phone")+": "+p+"\n• "+t("m.lvl")+": "+lv+(note?"\n• "+t("msg.note")+": "+note:"")+"\n\n("+t("msg.end")+")";
    D.getElementById("mSum").innerHTML='<span>'+t("m.class")+'</span><span>'+s.cls+'</span><span>'+t("m.when")+'</span><span>'+s.when+'</span><span>'+t("m.name")+'</span><span>'+n.replace(/</g,"&lt;")+'</span><span>'+t("m.lvl")+'</span><span>'+lv+'</span>';
    D.getElementById("mPv").textContent=msg;
    D.getElementById("mSend").href="https://wa.me/"+WA+"?text="+encodeURIComponent(msg);
    scrim.classList.add("on"); modal.classList.add("on");
  });
  renderAll();
})();
