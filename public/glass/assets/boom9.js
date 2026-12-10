/* Tablet explosion film in the "Meet ..." section (see boom9.css). The film is chosen on the script tag:
   <script src="/glass/assets/boom9.js" data-k="white" data-cx=".44" data-cy=".495" data-f=".385"></script> */
(function(){var sc=document.currentScript,meet=document.querySelector(".meet"),ms=document.querySelector(".ms");if(!sc||!meet||!ms)return;
var key=sc.dataset.k,N=97,pill=ms.querySelector(".pill"),h2e=ms.querySelector(".tx .h2");if(!key||!pill)return;
ms.style.setProperty("--cx",sc.dataset.cx);ms.style.setProperty("--cy",sc.dataset.cy);ms.style.setProperty("--f",sc.dataset.f);
if(h2e)h2e.innerHTML=h2e.innerHTML.replace("<br>"," <br>");
var cv=document.createElement("canvas");cv.className="bx";cv.setAttribute("aria-hidden","true");pill.after(cv);
var bv=document.createElement("video");bv.className="bxv";bv.muted=true;bv.playsInline=true;bv.setAttribute("playsinline","");bv.setAttribute("muted","");bv.loop=true;bv.preload="none";bv.src="/glass/assets/boom/"+key+".mp4";pill.after(bv);
var cos=[].slice.call(ms.querySelectorAll(".co")),n=cos.length,ul=document.createElement("ul");ul.className="fx";
/* where each fact sits: [side, top, line angle] by how many facts the page has */
var P={1:[["l","49vh","0deg"]],2:[["l","49vh","0deg"],["r","49vh","0deg"]],3:[["l","36vh","14deg"],["l","62vh","-14deg"],["r","49vh","0deg"]],4:[["l","36vh","14deg"],["l","62vh","-14deg"],["r","30vh","-18deg"],["r","68vh","18deg"]]}[Math.min(4,n)]||[];
ul.innerHTML=cos.slice(0,4).map(function(c,i){return '<li class="'+P[i][0]+'" style="top:'+P[i][1]+';--a:'+P[i][2]+'">'+c.innerHTML.replace("<br>"," <br>")+"</li>"}).join("");ms.appendChild(ul);var lis=[].slice.call(ul.children);
document.body.classList.add("bx9");
var cx=cv.getContext("2d"),im=null,cur=0,tg=0,dr=-1,raf=0;
function cl(v,a,b){return Math.max(0,Math.min(1,(v-a)/(b-a)))}
function load(){if(im)return;im=[];for(var i=0;i<N;i++){(function(i){var m=new Image();m.decoding="async";m.onload=function(){if(dr<0||i===Math.round(cur*(N-1))){dr=-1;draw(Math.round(cur*(N-1)))}};m.src="/glass/assets/boom/"+key+"/f"+("00"+i).slice(-3)+".webp";im[i]=m})(i)}}
function draw(k){var a=im||[],m=a[k];if(!m||!m.complete||!m.naturalWidth){for(var j=k-1;j>=0;j--){if(a[j]&&a[j].complete&&a[j].naturalWidth){m=a[j];break}}if(!m||!m.complete||!m.naturalWidth)return}if(cv.width!==m.naturalWidth){cv.width=m.naturalWidth;cv.height=m.naturalHeight}cx.drawImage(m,0,0);dr=k}
function tick(){raf=0;cur+=(tg-cur)*.16;if(Math.abs(tg-cur)<.0012)cur=tg;var k=Math.round(cur*(N-1));if(k!==dr)draw(k);if(cur!==tg)raf=requestAnimationFrame(tick)}
function on(){if(innerWidth<=760)return;var r=meet.getBoundingClientRect(),p=cl(-r.top,0,r.height-innerHeight);if(r.top<innerHeight*2.5&&r.bottom>-innerHeight)load();
 tg=cl(p,.56,.96);lis.forEach(function(l,i){l.classList.toggle("on",p>.58+i*.09)});if(!raf)raf=requestAnimationFrame(tick)}
addEventListener("scroll",on,{passive:true});addEventListener("resize",on);on();
if("IntersectionObserver" in window)new IntersectionObserver(function(e){if(innerWidth>760)return;if(e[0].isIntersecting){bv.currentTime=0;bv.play().catch(function(){})}else bv.pause()},{threshold:.5}).observe(bv);
})();
