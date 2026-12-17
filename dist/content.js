"use strict";(()=>{var f=r=>[1,3,5].map(a=>parseInt(r.slice(a,a+2),16)),w=r=>"#"+r.map(a=>Math.max(0,Math.min(255,Math.round(a))).toString(16).padStart(2,"0")).join(""),h=(r,a,t)=>w(f(r).map((o,e)=>o*(1-t)+f(a)[e]*t));function x(r){return f(r).reduce((a,t,o)=>{let e=t/255;return a+[.2126,.7152,.0722][o]*(e<=.04045?e/12.92:((e+.055)/1.055)**2.4)},0)}function B(r,a){let t=x(r)+.05,o=x(a)+.05;return Math.max(t/o,o/t)}var m=r=>x(r)>.179?"#000000":"#ffffff";function k(r,a){for(let t=0;t<=20;t++){let o=h(r,m(a),t/20);if(B(o,a)>=4.5)return o}return m(a)}function O(r,a,t){let o=m(a),e=i=>k(i,a);return{bg:r,panel:a,text:h(o,a,.06),muted:e(h(a,o,.63)),button:t,link:e(t),border:h(a,o,.21),success:e("#42c68b"),error:e("#ff586a"),warning:e("#eeae44"),active:t,hover:h(a,o,.09)}}var S=["Dark 181A20 292D36 7297DF","AMOLED 050505 191919 AAAAAA","Emerald 101E18 203C2E 5DA781","Purple 1C1429 342348 A17BD9","Crimson 241416 432329 C15D69","Ocean 101F2D 1B354D 559CD4","Graphite 303237 45484E A5ACB9","Coffee 251D18 44352A C29B76","Light E7E8EB FAFAFA 6388BC","Midnight 10121E 202438 777EAB"].map(r=>{let[a,t,o,e]=r.split(" ");return{id:a,name:a,c:O("#"+t,"#"+o,"#"+e)}}),E={menu:"\u0412\u0435\u0440\u0445\u043D\u0435\u0435 \u043C\u0435\u043D\u044E",side:"\u0411\u043E\u043A\u043E\u0432\u044B\u0435 \u043F\u0430\u043D\u0435\u043B\u0438",card:"\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0442\u043E\u0432\u0430\u0440\u043E\u0432",table:"\u0422\u0430\u0431\u043B\u0438\u0446\u044B",chat:"\u0427\u0430\u0442\u044B",buttons:"\u041A\u043D\u043E\u043F\u043A\u0438",popup:"\u0412\u0441\u043F\u043B\u044B\u0432\u0430\u044E\u0449\u0438\u0435 \u043E\u043A\u043D\u0430"},g={version:2,enabled:!0,theme:"Dark",custom:[],favorites:[],bg:{mode:"theme",color:"#151928",stops:["#101932","#403161"],radial:!1,angle:145,id:"",slides:[],seconds:15,random:!1,fit:"cover",fixed:!0,x:50,y:50,blur:0,dim:0,brightness:100,saturation:100,opacity:100,zoom:100,contrast:100},ui:{advanced:!1,alpha:94,menu:96,side:94,card:94,table:94,chat:96,buttons:100,popup:98,glass:!1,blur:12,radius:8,shadow:"#000000",strength:12,line:"",width:1,glow:"#779cff",neon:0,motion:!0,duration:160},comfort:{brightness:100,contrast:100,warmth:0,font:100,night:!1,day:"Light",dark:"Midnight",start:"22:00",end:"07:00",still:!1}};function v(r){if(r?.version&&r.version>2)throw Error("\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435 \u0434\u043B\u044F \u0447\u0442\u0435\u043D\u0438\u044F \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A");let{activeTheme:a,...t}=r||{};return{...g,...t,theme:t.theme||a||"Dark",version:2,bg:{...g.bg,...t.bg},ui:{...g.ui,...t.ui},comfort:{...g.comfort,...t.comfort}}}function P(r,a=new Date){let{night:t,start:o,end:e,day:i,dark:l}=r.comfort,n=a.toTimeString().slice(0,5);return t?(o<e?n>=o&&n<e:n>=o||n<e)?l:i:r.theme}var R=r=>[...S,...r.custom],z=r=>R(r).find(a=>a.id===P(r))||S[0];function A(r){let{brightness:a,contrast:t,warmth:o}=r.comfort,e={...z(r).c};for(let i of Object.keys(e))e[i]=w(f(e[i]).map((l,n)=>((l-128)*t/100+128)*a/100*(1-[0,.001,.0035][n]*o)));if(a!==100||t!==100||o)for(let i of["text","muted","link","success","error","warning"])e[i]=k(e[i],e.panel);return e}var T=r=>(r.radial?"radial-gradient(circle at "+r.x+"% "+r.y+"%":"linear-gradient("+r.angle+"deg")+","+r.stops.join(",")+")";var L=async()=>v((await chrome.storage.local.get("aura")).aura);function I(r,a){return new Promise((t,o)=>{let e=chrome.runtime.connect({name:"aura"}),i=()=>{e.disconnect(),o()};a.addEventListener("abort",i,{once:!0}),e.onDisconnect.addListener(()=>{a.removeEventListener("abort",i),o()});let l=[];e.onMessage.addListener(({type:n,data:s})=>{s&&l.push(Uint8Array.from(atob(s),c=>c.charCodeAt(0))),n&&(a.removeEventListener("abort",i),t(URL.createObjectURL(new Blob(l,{type:n}))),e.disconnect())}),e.postMessage(r)})}var y=class{host=document.createElement("div");root=this.host.attachShadow({mode:"closed"});layer=document.createElement("div");shade=document.createElement("div");key="";id="";timer=0;generation=0;loading=!1;controller=new AbortController;b;constructor(){this.host.id="aura-background",this.host.setAttribute("aria-hidden","true"),this.host.style.cssText="inset:0;pointer-events:none;z-index:-1;overflow:hidden;height:100vh",this.layer.style.cssText=this.shade.style.cssText="position:absolute;inset:0",this.root.append(this.layer,this.shade),document.documentElement.prepend(this.host),document.addEventListener("visibilitychange",this.visibility)}visibility=()=>{this.layer.querySelectorAll("video").forEach(a=>document.hidden?a.pause():void a.play().catch(()=>{})),this.schedule()};schedule(){clearTimeout(this.timer),!document.hidden&&!this.loading&&this.b.mode==="slides"&&this.b.slides.length>1&&(this.timer=window.setTimeout(()=>{let a=this.b.slides,t=a.filter(o=>o!==this.id);this.show(this.b.random?t[Math.floor(Math.random()*t.length)]:a[(a.indexOf(this.id)+1)%a.length])},Math.max(3,this.b.seconds)*1e3))}release(a){a.remove(),a instanceof HTMLVideoElement&&(a.pause(),a.removeAttribute("src"),a.load()),a.dataset.url&&URL.revokeObjectURL(a.dataset.url)}clear(){this.generation++,this.controller.abort(),this.controller=new AbortController,this.loading=!1,clearTimeout(this.timer);for(let a of Array.from(this.layer.children))this.release(a)}async show(a){this.loading=!0,this.id=a;let t=this.generation;try{let o=await I(a,this.controller.signal);if(this.controller.signal.aborted||t!==this.generation){URL.revokeObjectURL(o);return}let e=document.createElement(this.b.mode==="video"?"video":"div");e.dataset.url=o,e.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:var(--fit);object-position:var(--pos);background-size:var(--size);background-position:var(--pos);background-repeat:var(--repeat)",e instanceof HTMLVideoElement?(e.muted=!0,e.loop=!0,e.playsInline=!0,e.src=o):e.style.backgroundImage='url("'+o+'")';let i=this.layer.firstElementChild;if(this.layer.append(e),i){let l=e.animate([{opacity:0},{opacity:1}],{duration:this.fade});l.onfinish=()=>this.release(i)}this.visibility()}catch{this.key=""}finally{t===this.generation&&(this.loading=!1,this.schedule())}}fade=600;update(a){let t=a.bg,o=this.b;this.b=t,this.fade=a.comfort.still||!a.ui.motion?0:600;let e=this.layer.style;this.host.style.position=t.fixed?"fixed":"absolute",e.background=t.mode==="gradient"?T(t):t.mode==="color"?t.color:"transparent",e.setProperty("--pos",t.x+"% "+t.y+"%"),e.setProperty("--fit",t.fit==="repeat"?"cover":t.fit),e.setProperty("--size",t.fit==="repeat"?"auto":t.fit==="fill"?"100% 100%":t.fit),e.setProperty("--repeat",t.fit==="repeat"?"repeat":"no-repeat"),e.filter="blur("+t.blur+"px) brightness("+t.brightness+"%) saturate("+t.saturation+"%) contrast("+t.contrast+"%)",e.transformOrigin=t.x+"% "+t.y+"%",e.transform="scale("+t.zoom/100+")",e.opacity=String(t.opacity/100),this.shade.style.background="rgb(0 0 0 / "+(t.mode==="theme"?t.dim:t.dim*t.opacity/100)+"%)";let i=t.mode==="slides"?t.slides[0]:["image","video"].includes(t.mode)?t.id:"",l=JSON.stringify([t.mode,t.mode==="slides"?t.slides:i]);l!==this.key?(this.key=l,this.clear(),i&&this.show(i)):o?.seconds!==t.seconds&&this.schedule()}destroy(){document.removeEventListener("visibilitychange",this.visibility),this.clear(),this.host.remove()}};var D=`html[data-aura] {
  background: var(--aura-bg) !important;
  color-scheme: var(--aura-scheme);
}
html[data-aura] body {
  background: transparent !important;
  color: var(--aura-text) !important;
  font-size: calc(14px * var(--aura-scale)) !important;
}
html[data-aura]
  :is(
    #header,
    .navbar-default,
    .wrapper,
    .wrapper-content,
    .content-with-cd-wide,
    .panel-heading,
    .modal-header,
    .modal-body,
    .modal-footer,
    .chat-form-input,
    .tc-item,
    .tc-header,
    .table td,
    .table th,
    .profile-container,
    .profile-cover-container,
    .chat-header,
    .chat-form,
    .chat-message-list,
    .chat-msg-text,
    .review-item,
    .page-header,
    hr,
    .dropdown-menu li > a,
    .navbar-nav > li > a,
    .nav > li > a,
    .form-control,
    .form-control-box,
    .list-group-item,
    .pagination > li > a
  ) {
  border-color: var(--aura-border) !important;
  color: var(--aura-text) !important;
}
html[data-aura]
  :is(
    .navbar-default,
    #header,
    .wrapper-footer,
    .content-with-cd-wide,
    .panel-heading,
    .tc-item,
    .tc-header,
    .table td,
    .table th,
    .chat-form-input,
    .profile-container,
    .cd .spacer
  ) {
  background-color: transparent !important;
}
html[data-aura]
  :is(
    .panel,
    .promo-game-list,
    .offer,
    .tc,
    .table,
    .chat,
    .chat-contacts,
    .chat-detail,
    .modal-content,
    .dropdown-menu,
    .list-group-item,
    .banner-cookie-consent,
    .popover,
    .thumbnail,
    .review-item-answer,
    .chat-promo,
    .fixed-btn,
    .block-info,
    .profile-data-container,
    .showcase-filters,
    .nav-abc
  ) {
  background-color: var(--aura-side) !important;
  color: var(--aura-text) !important;
  border: var(--aura-width) solid var(--aura-border) !important;
  border-radius: var(--aura-radius) !important;
  box-shadow: var(--aura-shadow) !important;
}
html[data-aura] #header,
html[data-aura] .wrapper-footer {
  background-color: var(--aura-menu) !important;
}
html[data-aura] :is(.offer, .promo-game-list, .thumbnail) {
  background-color: var(--aura-card) !important;
}
html[data-aura] :is(.tc, .table) {
  background-color: var(--aura-table) !important;
}
html[data-aura] :is(.chat, .chat-contacts, .chat-detail) {
  background-color: var(--aura-chat) !important;
}
html[data-aura] :is(#header, .modal-content, .dropdown-menu, .chat) {
  backdrop-filter: var(--aura-glass);
}
html[data-aura]
  :is(.dropdown-menu, .popover, .fixed-btn, .banner-cookie-consent) {
  background-color: var(--aura-popup) !important;
}
@media (max-width: 767px) {
  html[data-aura] .navbar-default .navbar-collapse {
    background: var(--aura-panel) !important;
  }
}
html[data-aura]
  :is(
    .form-control,
    .form-control-box,
    .chat-message-list-date .inside,
    .pagination > li > a,
    select option,
    .nav-tabs > li.active > a,
    .withdraw-box .slave
  ) {
  background-color: var(--aura-panel) !important;
  color: var(--aura-text) !important;
  border-color: var(--aura-border) !important;
  border-radius: var(--aura-radius) !important;
}
html[data-aura]
  :is(
    a:not(.btn, .label, .badge, .social-statistic),
    .btn-link,
    .game-title,
    .chat-msg-author-link,
    .tc-sortable,
    .contact-item,
    .media-user-name,
    .back-link
  ) {
  color: var(--aura-link) !important;
}
html[data-aura]
  :is(
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    .h1,
    .h2,
    .h3,
    .lead,
    .control-label,
    .text-main,
    .promo-game-list-title,
    .tc-price,
    .tc-desc-text,
    .panel-title,
    .modal-title,
    .param-item,
    .rating-value,
    .close,
    .counter-value,
    .payment-title,
    .payment-value,
    .profile-header,
    .offer-list-title
  ) {
  color: var(--aura-text) !important;
}
html[data-aura]
  :is(
    .text-muted,
    .text-light,
    .help-block,
    .review-item-detail,
    .review-item-date,
    .contact-item-time,
    .contact-item-message,
    .chat-msg-date,
    .media-user-info,
    .media-user-reviews,
    .counter-param,
    .seller-promo-note
  ),
html[data-aura] .form-control::placeholder {
  color: var(--aura-muted) !important;
}
html[data-aura]
  :is(
    .btn,
    .tc-item,
    .contact-item,
    .nav > li > a,
    .dropdown-menu li > a,
    .form-control
  ) {
  transition:
    background-color var(--aura-time),
    border-color var(--aura-time),
    color var(--aura-time) !important;
}
html[data-aura] :is(.btn, .form-control) {
  font-size: calc(14px * var(--aura-scale)) !important;
  border-radius: var(--aura-radius) !important;
}
html[data-aura] :is(.btn-default, .btn-gray, .btn-dark) {
  background-color: var(--aura-neutral) !important;
  color: var(--aura-link) !important;
  border: var(--aura-width) solid var(--aura-border) !important;
}
html[data-aura] :is(.btn-primary, .btn-info) {
  background-color: var(--aura-buttons) !important;
  border: var(--aura-width) solid var(--aura-button) !important;
  color: var(--aura-buttonText) !important;
}
html[data-aura]
  :is(
    .tc.table-hover .tc-item:hover,
    .table-hover tbody tr:hover,
    .contact-item:hover,
    .nav > li > a:hover,
    .dropdown-menu li > a:hover,
    .btn:not(.btn-danger, .btn-success, .btn-warning):hover
  ) {
  background-color: var(--aura-hover) !important;
  color: var(--aura-text) !important;
}
html[data-aura]
  :is(
    .nav > li.active > a,
    .dropdown-menu li.active > a,
    .contact-item.active,
    .btn.active,
    .pagination > .active > a
  ) {
  background-color: var(--aura-active) !important;
  color: var(--aura-on) !important;
}
html[data-aura]
  :is(.contact-item.active, .contact-item.unread)
  :is(.contact-item-message, .contact-item-time, .media-user-name) {
  color: inherit !important;
}
html[data-aura] .contact-item.unread {
  background: var(--aura-warning) !important;
  color: var(--aura-unread) !important;
}
html[data-aura]
  :is(
    .alert,
    .modal-content,
    .payment-card,
    .payment-hold-box,
    .balance-claim-box,
    .withdraw-box,
    .balances-list,
    .finance-controls,
    .tc-finance,
    .offer-calc-box,
    .order-secrets-box,
    .order-log-table,
    .orders-table,
    .js-order-prices
  ) {
  background-color: var(--aura-panel) !important;
  color: var(--aura-text) !important;
}
html[data-aura]
  :is(
    .modal-content,
    .payment-card,
    .withdraw-box,
    .offer-calc-box,
    .finance-controls,
    .alert
  )
  .btn-primary {
  background-color: var(--aura-button) !important;
  color: var(--aura-safe) !important;
}
html[data-aura] :is(.text-success, .alert-success, .alert-success .alert-link) {
  color: var(--aura-success) !important;
  border-color: var(--aura-success) !important;
}
html[data-aura]
  :is(
    .text-danger,
    .alert-danger,
    .has-error .help-block,
    .alert-danger .alert-link
  ) {
  color: var(--aura-error) !important;
  border-color: var(--aura-error) !important;
}
html[data-aura] :is(.text-warning, .alert-warning, .alert-warning .alert-link) {
  color: var(--aura-warning) !important;
  border-color: var(--aura-warning) !important;
}
html[data-aura] .form-control:focus {
  border-color: var(--aura-active) !important;
}
html[data-aura="still"]
  :is(
    .fade,
    .collapsing,
    .btn,
    .nav > li > a,
    .dropdown-menu,
    .modal-dialog,
    .tc-item,
    .contact-item,
    .form-control
  ) {
  transition: none !important;
  animation: none !important;
}
html[data-aura] .bg-light-color {
  background: transparent !important;
}
html[data-aura] .counter-list .counter-item {
  background: var(--aura-panel) !important;
}
html[data-aura] .counter-list .counter-item.active {
  background: var(--aura-active) !important;
}
html[data-aura]
  .counter-list
  .counter-item.active
  :is(.counter-param, .counter-value) {
  color: var(--aura-on) !important;
}
html[data-aura]
  :is(.social-statistic, .promo-cd a, .corner-cd-container .back-link a) {
  color: white !important;
}
html[data-aura] .profile-header {
  background: var(--aura-side) !important;
  border-radius: var(--aura-radius);
}
html[data-aura]
  :is(
    .tc-desc-text,
    .tc-amount,
    .tc-price,
    .chat-msg-text,
    .contact-item-message,
    .review-item-text,
    .promo-game-item a,
    .navbar-nav > li > a,
    .dropdown-menu > li > a
  ) {
  font-size: calc(14px * var(--aura-scale)) !important;
}
html[data-aura] .alert-info {
  border-color: var(--aura-link) !important;
}
html[data-aura]
  :is(
    .chat-form-btn,
    .panel-footer,
    .input-group-addon,
    .list-group-item,
    .popover-title
  ) {
  background-color: var(--aura-panel) !important;
  border-color: var(--aura-border) !important;
  color: var(--aura-text) !important;
}
html[data-aura] :is(.panel, .alert, .modal-content) .btn-danger {
  color: white !important;
}
`;function M(){let r=document.documentElement,a=document.createElement("style"),t,o,e=0;function i(n){if(o=n,clearTimeout(e),!n.enabled){r.removeAttribute("data-aura"),a.remove(),t?.destroy(),t=void 0;return}let s=A(n),c=n.ui,b=n.comfort,p={...s,border:c.line||s.border,scheme:m(s.panel)==="#ffffff"?"dark":"light",on:m(s.active),radius:c.radius+"px",width:c.width+"px",glass:c.glass&&c.blur?"blur("+c.blur+"px)":"none",time:!c.motion||b.still?"0ms":c.duration+"ms",scale:String(b.font/100),safe:m(s.button),unread:m(s.warning),shadow:"0 5px 20px "+l(c.shadow,c.strength)+",0 0 18px "+l(c.glow,c.neon)};for(let d of Object.keys(E)){let u=c.advanced?c[d]:c.alpha;d==="buttons"&&(p.neutral=l(s.panel,u)),p[d]=l(d==="buttons"?s.button:s.panel,Math.max(d==="popup"?90:0,u)),d==="buttons"&&(p.buttonText=m(h(s.panel,s.button,u/100)))}let j="html[data-aura]{"+Object.entries(p).map(([d,u])=>"--aura-"+d+":"+u).join(";")+"}";if(!a.isConnected)a.textContent=j+D,r.append(a);else{let d=a.sheet?.cssRules[0]?.style;if(d)for(let[u,C]of Object.entries(p))d.setProperty("--aura-"+u,C)}r.dataset.aura=c.motion&&!b.still?"on":"still",n.bg.mode==="theme"&&!n.bg.dim?(t?.destroy(),t=void 0):(t??=new y).update(n),b.night&&(e=window.setTimeout(()=>i(n),60020-Date.now()%6e4))}function l(n,s){return n+Math.round(s*2.55).toString(16).padStart(2,"0")}chrome.storage.onChanged.addListener((n,s)=>{s==="local"&&n.aura&&i(v(n.aura.newValue))}),chrome.runtime.onMessage.addListener(n=>{n?.preview&&i(n.preview)}),document.addEventListener("visibilitychange",()=>{!document.hidden&&o?.comfort.night&&i(o)}),L().then(n=>{o||i(n)})}if(document.documentElement)M();else{let r=new MutationObserver(()=>{document.documentElement&&(r.disconnect(),M())});r.observe(document,{childList:!0})}})();
