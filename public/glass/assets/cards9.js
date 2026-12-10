/* home-style product cards on product pages (see cards9.css): one hop when the mouse enters a card; arrows move one card and hide when every card fits */
(function(){var ps=document.querySelector(".ps.hp9");if(!ps)return;
[].forEach.call(ps.querySelectorAll(".p9"),function(c){c.addEventListener("animationend",function(e){if(e.animationName==="pj9")c.classList.remove("jp")});
 c.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){c.classList.remove("jp");void c.offsetWidth;c.classList.add("jp")}})});
var pa=document.querySelector(".pa");if(!pa)return;
[].forEach.call(pa.querySelectorAll("button"),function(b){b.onclick=function(){ps.scrollBy({left:+b.dataset.d*297,behavior:"smooth"})}});
function fit(){pa.classList.toggle("nx9",ps.scrollWidth<=ps.clientWidth+2)}fit();addEventListener("resize",fit)})();
