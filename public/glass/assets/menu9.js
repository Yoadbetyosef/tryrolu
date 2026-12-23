/* Top bar + menu (see menu9.css). One script for the home page and the product pages. */
(function(){var top=document.querySelector(".top");if(!top)return;var prod=top.classList.contains("w"),A_="/glass/assets/",H=prod?"/":"",
ar='<svg viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><path d="M4 1.5l4.5 4.5L4 10.5"/></svg>',dn='<svg viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><path d="M1.5 4l4.5 4.5L10.5 4"/></svg>',bk='<svg viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><path d="M8 1.5L3.5 6 8 10.5"/></svg>';
var C=[{n:"Weight loss",id:"wl",cards:[["Get started","wl-her-mag-wide-1","w"]],cols:[["Treatments",["Semaglutide Tablets","Semaglutide Injection","Tirzepatide Tablets","Tirzepatide Injection"]]]},
{n:"Have better sex",id:"sex",cards:[["For her","sex-her-bath-orig-1",""],["For him","sex-him-bath-same-1",""]],cols:[["For him",["Rolu Ready™","Rolu Ready Energy™","Rolu Steady™","Rolu Daily Energy™","Sildenafil","Tadalafil","Viagra®","Cialis®"]],["For her",["Rolu Desire™"]]]},
{n:"Hair regrowth",id:"hair",cards:[["For her","hair-her-braids-1",""],["For him","hair-him-pill-1",""]],cols:[["For him",["Rolu Grow™","Finasteride","Oral Minoxidil"]],["For her",["Rolu Grow™","Oral Minoxidil"]]]/* until 11 Dec 2026: one column "Treatments" with all three */}];
/* how each photo sits in its card: [x %, y %, zoom] for computer (d) and phone (m) */
/* NEW9 - 22 Dec 2026: three new categories in the menu. Their product names lead to the category's section on the home page until product pages exist. */
/* 22 Dec 2026 (evening): the three cards show the photos of their sections (athlete, skin cream, hormones) instead of the stand-ins life-peptides, life-hormones, life-longevity; before: P pep0 [50,40,1], skin0 and hrt0 d [50,25,1] m [50,20,1] */
var N9={};
var NC=[{n:"Peptides",id:"pep",cards:[["Peptides","pep-athlete-menu-1",""]],cols:[["Longevity",["Sermorelin Injection","NAD+ Injection","NAD+ Tablets","Glutathione Injection"]],["Peptides",["BPC-157","MOTS-c","Epithalon","Semax","KPV","TB-500"]]]},
{n:"Skin",id:"skin",cards:[["Skin","skin-cream-menu-1",""]],cols:[["Anti-aging",["Estriol Face Cream","Anti-Aging Cream"]],["Skin concerns",["Melasma Cream","Rosacea Cream","Acne Cream","Nail Fungus Treatment"]]]},
{n:"Hormones",id:"hrt",cards:[["For her","hrt-joy-menu-1",""]],cols:[["Hormone balance",["Hormone Balance Cream","Estradiol Patch","Estradiol Tablets","Progesterone Capsules","Vaginal Estradiol Cream"]]]}];
NC.forEach(function(c){c.cols.forEach(function(k){k[1].forEach(function(x){N9[x]=c.id})})});C=C.concat(NC);
var P={pep0:{d:[76,50,1],m:[50,18,1]},skin0:{d:[50,30,1],m:[50,16,1]},hrt0:{d:[100,50,1],m:[50,30,1]},wl0:{d:[50,30,1],m:[50,22,1]},sex0:{d:[50,50,1],m:[50,14,1]},sex1:{d:[50,50,1],m:[50,14,1]},hair0:{d:[50,50,1],m:[50,30,1]},hair1:{d:[50,50,1],m:[50,25,1]}};
/* 22 Dec 2026 (night): the new categories' products have their own pages now, so their names open the page (before: if(N9[x])return H+"#"+N9[x], the home section) */function slug(x){return "/products/"+x.toLowerCase().replace(/[™®+]/g,"").trim().replace(/\s+/g,"-")}
function body(c){return'<div class="mv-cards">'+c.cards.map(function(k,j){return'<a class="mv-card '+k[2]+'" href="'+(k[0]==="Get started"?"/start?f="+c.id:H+"#"+c.id)+'"><img data-k="'+c.id+j+'" data-s="'+A_+k[1]+'-sm.webp" alt=""><span>'+k[0]+'</span><i>'+ar+'</i></a>'}).join("")+'</div><div class="mv-cols">'+c.cols.map(function(k){return'<div class="mv-col"><p>'+k[0]+'</p><div>'+k[1].map(function(x){return'<a href="'+slug(x)+'">'+x+'</a>'}).join("")+'</div></div>'}).join("")+'</div>'}
var trig;
if(prod){trig=[].slice.call(top.querySelectorAll("nav a"));trig.forEach(function(a,i){a.dataset.c=i;a.insertAdjacentHTML("beforeend",dn)});var si=top.querySelector(".si");if(si)si.textContent="Log in"}
else{var hl=top.querySelector(".hl9");if(!hl){hl=document.createElement("div");hl.className="hl9";top.querySelector(".logo").after(hl)}
 hl.innerHTML=C.map(function(c,i){return'<button data-c="'+i+'">'+c.n+dn+'</button>'}).join("");trig=[].slice.call(hl.querySelectorAll("button"))}
var TS=prod?".top nav a":".top .hl9 button",MS=prod?".top .mb":".top nav a:first-child";
document.body.insertAdjacentHTML("beforeend",'<div class="mvb"></div><div class="mvp">'+C.map(function(c,i){return'<div class="pn" data-c="'+i+'">'+body(c)+'</div>'}).join("")+'</div><div class="mvm"><div class="lv l1">'+C.map(function(c,i){return'<button class="rw" data-c="'+i+'">'+c.n+ar+'</button>'}).join("")+'<a class="btn" href="/start">Get started</a></div>'+C.map(function(c,i){return'<div class="lv l2" data-c="'+i+'"><div class="bkr"><button aria-label="Back">'+bk+'</button><span>'+c.n+'</span><i></i></div>'+body(c)+'</div>'}).join("")+'</div>');
var mvb=document.querySelector(".mvb"),mvp=document.querySelector(".mvp"),mvm=document.querySelector(".mvm"),cur=-1;
function ap(){var m=matchMedia("(max-width:760px)").matches?"m":"d";document.querySelectorAll(".mv-card img").forEach(function(g){var v=P[g.dataset.k][m];g.style.objectPosition=v[0]+"% "+v[1]+"%";g.style.transformOrigin=v[0]+"% "+v[1]+"%";g.style.transform="scale("+v[2]+")"})}
ap();addEventListener("resize",ap);
/* 10 Dec 2026: the menu photos are small copies (-sm) and are fetched only when the menu is first opened, not on every page load */
var LD=0;function ld(){if(LD)return;LD=1;document.querySelectorAll(".mv-card img").forEach(function(g){g.src=g.dataset.s})}
top.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")ld()});
function desk(i){cur=i;var o=i>=0;if(o)ld();mvp.classList.toggle("on",o);mvb.classList.toggle("on",o);top.classList.toggle("mvo",o);trig.forEach(function(b){b.classList.toggle("on",+b.dataset.c===i)});if(o)mvp.querySelectorAll(".pn").forEach(function(p){p.classList.toggle("on",+p.dataset.c===i)})}
function phone(o){if(o)ld();mvm.classList.toggle("on",o);top.classList.toggle("mvo",o);if(!o)mvm.classList.remove("sub");document.documentElement.style.overflow=o?"hidden":""}
document.addEventListener("click",function(e){
 var m=e.target.closest(MS);if(m){e.preventDefault();e.stopPropagation();phone(!mvm.classList.contains("on"));return}
 var b=e.target.closest(TS);if(b&&b.dataset.c!=null){e.preventDefault();e.stopPropagation();desk(cur===+b.dataset.c?-1:+b.dataset.c);return}
 if(e.target===mvb||e.target.closest(".mvp a")){desk(-1);return}
 var r=e.target.closest(".mvm .rw");if(r){mvm.querySelectorAll(".l2").forEach(function(l){l.classList.toggle("on",l.dataset.c===r.dataset.c)});mvm.classList.add("sub");return}
 if(e.target.closest(".mvm .bkr button")){mvm.classList.remove("sub");return}
 if(e.target.closest(".mvm a")){phone(false)}},true);
addEventListener("keydown",function(e){if(e.key==="Escape"){desk(-1);phone(false)}});
})();
