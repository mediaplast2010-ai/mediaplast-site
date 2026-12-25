document.addEventListener('DOMContentLoaded',function(){
  function f(el){el.addEventListener('pointermove',function(e){var b=el.getBoundingClientRect();var x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;var lg=el.classList.contains('logo3d');var rx=lg?9:12,ry=lg?14:14;el.style.transform='perspective(600px) rotateX('+(-y*rx)+'deg) rotateY('+(x*ry)+'deg) translateY(-2px)';});el.addEventListener('pointerleave',function(){el.style.transform='';});}
  document.querySelectorAll('.nav3d>a,.nav3d .nav-b,.logo3d').forEach(f);
});
