/* The Pilates Floor — shared behaviour */
(function(){
  var D=document, H=D.documentElement, I=window.I18N||{en:{},ar:{}};
  var lang=(function(){try{return localStorage.getItem("pf_lang")||"en"}catch(e){return "en"}})();
  window.PF={lang:lang,t:function(k){return (I[PF.lang]&&I[PF.lang][k])||I.en[k]||k}};

  function applyLang(l){
    PF.lang=l; H.lang=l; H.dir=l==="ar"?"rtl":"ltr";
    D.querySelectorAll("[data-i18n]").forEach(function(el){var v=I[l][el.getAttribute("data-i18n")]; if(v!=null) el.innerHTML=v;});
    D.querySelectorAll("[data-lang-toggle]").forEach(function(b){b.textContent=l==="ar"?"EN":"عربي"});
    try{localStorage.setItem("pf_lang",l)}catch(e){}
    status(); D.dispatchEvent(new CustomEvent("langchange"));
  }
  D.querySelectorAll("[data-lang-toggle]").forEach(function(b){b.addEventListener("click",function(){applyLang(PF.lang==="ar"?"en":"ar");track("lang_"+PF.lang)})});

  /* analytics hook: Clarity / GA4 pick these up once installed */
  function track(name){window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:"cta",cta:name});if(window.clarity)try{window.clarity("event",name)}catch(e){}}
  window.PF.track=track;
  D.addEventListener("click",function(e){var a=e.target.closest("[data-track]");if(a)track(a.getAttribute("data-track"))});

  /* loader: once per tab, never longer than ~1.3s, CSS fail-safe at 3s */
  var loader=D.getElementById("loader"), readyDone=false;
  function ready(){ if(readyDone)return; readyDone=true;
    if(loader)loader.classList.add("done");
    try{sessionStorage.setItem("pf_seen","1")}catch(e){}
    requestAnimationFrame(function(){H.classList.add("ready")});
  }
  if(H.classList.contains("no-loader")) ready();
  else { var t0=Date.now(); var go=function(){setTimeout(ready,Math.max(0,1250-(Date.now()-t0)))};
    if(D.readyState==="complete")go(); else window.addEventListener("load",go);
    setTimeout(ready,2500); }

  /* header */
  var hdr=D.getElementById("hdr");
  function onScroll(){ if(hdr)hdr.classList.toggle("solid",window.scrollY>12) }
  window.addEventListener("scroll",onScroll,{passive:true}); onScroll();

  /* mobile menu */
  var burger=D.getElementById("burger");
  function menu(open){D.body.classList.toggle("menu-open",open);H.classList.toggle("menu-open",open);burger&&burger.setAttribute("aria-expanded",open)}
  burger&&burger.addEventListener("click",function(){menu(!D.body.classList.contains("menu-open"))});
  D.querySelectorAll("#mmenu nav a").forEach(function(a){a.addEventListener("click",function(){menu(false)})});
  D.addEventListener("keydown",function(e){if(e.key==="Escape")menu(false)});

  /* reveal + line drawings */
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:.08});
  D.querySelectorAll(".rv, svg.ln:not(.hero-ref)").forEach(function(el){io.observe(el)});

  /* principles: highlight the one in view */
  var big=D.getElementById("pbig"), lis=D.querySelectorAll("#plist li");
  if(lis.length){ var pio=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){lis.forEach(function(l){l.classList.remove("act")});en.target.classList.add("act");if(big)big.textContent=en.target.getAttribute("data-n")}})},{rootMargin:"-45% 0px -45% 0px"}); lis.forEach(function(l){pio.observe(l)}); lis[0].classList.add("act"); }

  /* open / closed by Beirut time (hours are a placeholder: Mon–Fri 9–17) */
  function status(){ var el=D.getElementById("openStatus"); if(!el)return;
    var p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Beirut",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
    var g=function(t){return (p.find(function(x){return x.type===t})||{}).value};
    var wd=g("weekday"), h=+g("hour")+(+g("minute"))/60, open=["Mon","Tue","Wed","Thu","Fri"].indexOf(wd)>-1&&h>=9&&h<17;
    el.textContent=PF.t(open?"st.open":"st.closed"); el.classList.toggle("closed",!open); }

  /* floating WhatsApp: hidden while the home hero (which has its own button) is on screen */
  var wa=D.getElementById("waFloat"), hero=D.getElementById("hero");
  if(wa&&hero){ new IntersectionObserver(function(es){wa.classList.toggle("hide",es[0].isIntersecting&&es[0].intersectionRatio>.35)},{threshold:[0,.35,.6]}).observe(hero); }

  /* classes filter */
  var filters=D.getElementById("filters");
  if(filters){ filters.addEventListener("click",function(e){var b=e.target.closest(".chip");if(!b)return;
    filters.querySelectorAll(".chip").forEach(function(c){c.classList.toggle("on",c===b)});
    var f=b.getAttribute("data-f"); D.querySelectorAll(".crow").forEach(function(r){r.classList.toggle("hide",f!=="all"&&r.getAttribute("data-kind")!==f);r.classList.add("in")}); }); }

  D.querySelectorAll("[data-year]").forEach(function(y){y.textContent=new Date().getFullYear()});
  if(lang==="ar") applyLang("ar"); else status();
})();
