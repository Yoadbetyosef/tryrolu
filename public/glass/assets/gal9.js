/* 10 Dec 2026 - product gallery: besides swiping, a tap moves it.
   On a phone: tap the right half of the picture for the next one, the left half for the previous one.
   On every screen: tap a dot to jump to that picture. Remove this script tag to go back to swipe only. */
(function(){var gt=document.querySelector(".gt");if(!gt)return;var dots=document.querySelectorAll(".dots i"),sx=0,sy=0;
function go(i){var n=gt.children.length;i=(i+n)%n;gt.scrollTo({left:i*gt.clientWidth,behavior:"smooth"})}
function cur(){return Math.round(gt.scrollLeft/gt.clientWidth)}
gt.addEventListener("pointerdown",function(e){sx=e.clientX;sy=e.clientY});
gt.addEventListener("click",function(e){if(!matchMedia("(max-width:760px)").matches)return;if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)return;
 var r=gt.getBoundingClientRect();go(cur()+((e.clientX-r.left)>r.width/2?1:-1))});
var dw=document.querySelector(".dots");if(dw)dw.addEventListener("click",function(e){var b=-1,m=1e9;[].forEach.call(dots,function(d,i){var r=d.getBoundingClientRect(),x=Math.abs(e.clientX-(r.left+r.width/2));if(x<m){m=x;b=i}});if(b>=0)go(b)});
})();
