// Behaviour of the static home page, moved over as is (intro, header, card arrival, phone carousel, menu).
// Runs once in the browser after the page has hydrated. To be split into React components section by section.
/* eslint-disable */
export function initHome(){
try{
(function(){var r=document.documentElement,el=document.getElementById('intro');
function done(){if(el.style.display==='none')return;el.style.display='none';r.classList.remove('introing');if(window.roluLenis)roluLenis.start()}
/* the opening is 800ms of CSS that starts with the first paint; the boot script in intro.tsx noted when. Close it at that mark, however late this script arrives. */
if(r.classList.contains('no-intro')||!window.__introT){done();return}
if(window.roluLenis)roluLenis.stop();setTimeout(done,Math.max(0,820-(performance.now()-window.__introT)))})()
}catch(e){console.error(e)}
try{
(function(){var b=document.body,nv=document.getElementById('nv'),last=null;nv.setAttribute('data-lenis-prevent','');
function open(e){if(e)e.preventDefault();last=document.activeElement;b.classList.add('nav-open');if(window.roluLenis)roluLenis.stop();nv.querySelector('.nv-x').focus({preventScroll:true})}
function close(){b.classList.remove('nav-open');if(window.roluLenis)roluLenis.start();if(last&&last.focus)last.focus({preventScroll:true})}
[].forEach.call(document.querySelectorAll('.menu .mn'),function(a){a.setAttribute('role','button');a.setAttribute('aria-haspopup','dialog');a.addEventListener('click',function(e){b.classList.contains('nav-open')?(e.preventDefault(),close()):open(e)})});
[].forEach.call(nv.querySelectorAll('[data-close]'),function(x){x.addEventListener('click',close)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&b.classList.contains('nav-open'))close()});
[].forEach.call(nv.querySelectorAll('a'),function(a){a.addEventListener('click',function(){b.classList.remove('nav-open');if(window.roluLenis)roluLenis.start()})});
})();
}catch(e){console.error(e)}
try{
/* The cards are hidden below the first screen. As soon as scrolling starts the first one rises, the rest follow one after another like dominoes.
   Four ways to arrive, switched with data-d on body (temporary choice). */
(function(){var b=document.body,row=document.getElementById('rowc');if(!row)return;var cards=[].slice.call(row.children);
var qmh=new URLSearchParams(location.search).get('mh');if(qmh)document.body.dataset.mh=qmh;var phone=matchMedia('(max-width:760px)'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,t=false;
function ease(x){return 1-Math.pow(1-x,3)}
var cur=-1;function draw(){t=false;var d=b.dataset.d||'1',vh=innerHeight,tg=(phone.matches||still)?1:Math.min(1,Math.max(0,(window.scrollY||0)/Math.max(1,Math.min(vh*.62,(document.documentElement.scrollHeight-vh)*.8)))),p=(cur=(phone.matches||still||cur<0||window.roluLenis)?tg:cur+(tg-cur)*.14,Math.abs(tg-cur)<.0008?(cur=tg):cur),n=cards.length,st=.11,span=1-st*(n-1);
cards.forEach(function(c,i){var q=ease(Math.min(1,Math.max(0,(p-i*st)/span))),r=1-q,dy=0,dx=0,rot=0,sc=1,bl=0,op=Math.min(1,q*2.5+(p>0&&i===0?.4:0));
if(d==='1'){dy=(16+i*12)*r}
else if(d==='2'){dy=(12+i*9)*r;rot=-12*r}
else if(d==='3'){var g=ease(p);dy=18*(1-g);dx=-(i*19.4)*r;op=i===0?Math.min(1,g*3):Math.min(1,q*3)}
else{dy=(18+i*8)*r;sc=.78+.22*q;bl=16*r}
c.style.setProperty('--dy',dy.toFixed(2)+'vh');c.style.setProperty('--dx',dx.toFixed(2)+'vw');c.style.setProperty('--rot',rot.toFixed(2)+'deg');c.style.setProperty('--sc',sc.toFixed(3));c.style.setProperty('--bl',bl.toFixed(1)+'px');c.style.setProperty('--op',(p>=1?1:op).toFixed(3));c.style.zIndex=d==='3'?String(n-i):''});if(cur!==tg)ask()}
function ask(){if(!t){t=true;requestAnimationFrame(draw)}}addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
b.dataset.k='a';b.dataset.p='1';draw();
/* the see-through vial film only plays in Chrome/Firefox on computers; Safari and every iPhone show it black, so they (and all phones) get the still cut-out */
(function(){var ua=navigator.userAgent,ok=/(Chrome|Chromium|Firefox)\//.test(ua)&&!/iP(hone|ad|od)|Android|Mobile/.test(ua)&&!phone.matches;if(!ok&&b.dataset.sv==='2'){b.dataset.sv='1';var v=document.querySelector('.k-sema video');if(v){try{v.pause()}catch(e){}v.removeAttribute('autoplay')}}})();
var row=document.getElementById('rowc'),touch=matchMedia('(hover:none)');
var last=-1,pidx=0;function act(){if(!row)return;var on=touch.matches||phone.matches,step=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:1,k=on?(phone.matches?pidx:Math.max(0,Math.min(cards.length-1,Math.round(row.scrollLeft/step)))):-2;if(k===last)return;last=k;cards.forEach(function(c,i){c.classList.toggle('on',i===k)})}
if(row){row.addEventListener('scroll',function(){requestAnimationFrame(act)},{passive:true});addEventListener('resize',act);act()}
/* phones: finger-driven carousel */
(function(){if(!row)return;var sx=0,sy=0,st=0,ax=0,dx=0,base=0,moved=false,n=cards.length;
function step(){return n>1?cards[1].offsetLeft-cards[0].offsetLeft:row.clientWidth}
function set(x){row.style.setProperty('--tx',x.toFixed(1)+'px')}
function maxT(){var l=cards[n-1];return Math.max(0,l.offsetLeft+l.offsetWidth+cards[0].offsetLeft-row.clientWidth)}
function go(i){var cap=b.dataset.mc?Math.ceil(maxT()/step()):n-1;pidx=Math.max(0,Math.min(cap,i));row.classList.remove('drag');set(-(b.dataset.mc?Math.min(pidx*step(),maxT()):pidx*step()));act()}
function reset(){if(phone.matches){row.scrollLeft=0;go(pidx)}else{row.classList.remove('drag');row.style.removeProperty('--tx')}}
row.addEventListener('touchstart',function(e){if(!phone.matches||e.touches.length>1)return;var t=e.touches[0];sx=t.clientX;sy=t.clientY;st=e.timeStamp;ax=0;dx=0;moved=false;base=-(b.dataset.mc?Math.min(pidx*step(),maxT()):pidx*step())},{passive:true});
row.addEventListener('touchmove',function(e){if(!phone.matches)return;var t=e.touches[0],x=t.clientX-sx,y=t.clientY-sy;if(!ax){if(Math.abs(x)<7&&Math.abs(y)<7)return;ax=Math.abs(x)>Math.abs(y)?1:2}if(ax!==1)return;moved=true;dx=x;if((pidx===0&&dx>0)||((b.dataset.mc?base<=-maxT()+1:pidx===n-1)&&dx<0))x=dx*.3;row.classList.add('drag');set(base+x)},{passive:true});
function end(e){if(!phone.matches||ax!==1){ax=0;return}var v=dx/Math.max(1,e.timeStamp-st),far=Math.abs(dx)>row.clientWidth*.16||Math.abs(v)>.25;go(pidx+(far?(dx<0?1:-1):0));ax=0}
row.addEventListener('touchend',end,{passive:true});row.addEventListener('touchcancel',end,{passive:true});
row.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
addEventListener('resize',reset);(phone.addEventListener?phone.addEventListener('change',reset):phone.addListener(reset));reset()})();

})();
}catch(e){console.error(e)}
try{
/* body.scrolled (the frosted top bar) is now set in components/home/site-behaviour.tsx headerOnScrollUp(): only when the bar comes back on the way up */
}catch(e){console.error(e)}
}
