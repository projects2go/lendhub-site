/* LendHub hero: fee towers + hub network. No dependencies. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var viz = document.querySelector('.viz'); if(!viz) return;
  var towers = viz.querySelector('.towers');
  var MAX = 9750;

  function heights(){
    var h = towers.clientHeight - 80; // room for name + total
    viz.querySelectorAll('.blk').forEach(function(b){
      b.style.height = Math.max(30, (+b.dataset.h / MAX) * h) + 'px';
    });
  }

  function fmt(n){ return '$' + Math.round(n).toLocaleString('en-CA'); }

  function burst(block){
    var r = block.getBoundingClientRect(), vr = viz.getBoundingClientRect();
    var cx = r.left - vr.left + r.width/2, cy = r.top - vr.top + r.height/2;
    for(var i=0;i<18;i++){
      var p = document.createElement('i'); p.className='p';
      p.style.left = cx+'px'; p.style.top = cy+'px';
      p.style.background = i%3 ? '#FFFFFF' : '#9DB0DD';
      viz.appendChild(p);
      var a = Math.random()*Math.PI*2, d = 60 + Math.random()*110;
      p.animate([
        {transform:'translate(-50%,-50%) scale(1) rotate(0deg)', opacity:1},
        {transform:'translate('+(Math.cos(a)*d-3)+'px,'+(Math.sin(a)*d-3)+'px) scale(.4) rotate('+(Math.random()*360)+'deg)', opacity:0}
      ], {duration: 700 + Math.random()*400, easing:'cubic-bezier(.15,.7,.3,1)', fill:'forwards'})
      .onfinish = (function(el){ return function(){ el.remove(); }; })(p);
    }
    var tag = document.createElement('b'); tag.className='zero'; tag.textContent = block.querySelector('span').textContent + ': $0';
    block.animate([{height:block.style.height, opacity:1},{height:'0px', opacity:0, paddingTop:'0px', paddingBottom:'0px'}],
      {duration:420, delay:120, easing:'cubic-bezier(.6,0,.4,1)', fill:'forwards'});
  }

  function drop(block, delay){
    return block.animate([
      {transform:'translateY(-420px)', opacity:0},
      {transform:'translateY(0)', opacity:1, offset:.7},
      {transform:'translateY(-10px)', offset:.85},
      {transform:'translateY(0)', opacity:1}
    ], {duration:720, delay:delay, easing:'cubic-bezier(.3,.05,.4,1)', fill:'backwards'});
  }

  function count(el, from, to, dur){
    var t0 = null;
    function step(t){ if(!t0) t0=t; var k=Math.min(1,(t-t0)/dur); k=1-Math.pow(1-k,3);
      el.textContent = fmt(from + (to-from)*k); if(k<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  var running = [];
  function play(){
    running.forEach(function(a){ try{a.cancel()}catch(e){} }); running = [];
    viz.querySelectorAll('.p').forEach(function(p){p.remove()});
    heights();
    var typ = viz.querySelectorAll('.typ .blk'), lh = viz.querySelectorAll('.lh .blk');
    var tTotal = viz.querySelector('.typ .t-total'), lTotal = viz.querySelector('.lh .count');
    viz.querySelectorAll('.blk').forEach(function(b){ b.getAnimations().forEach(function(a){a.cancel()}); b.style.opacity=''; });
    if(reduce){
      lh.forEach(function(b){ if(b.classList.contains('burst')) b.style.display='none'; });
      return;
    }
    lh.forEach(function(b){ b.style.display=''; });
    var d = 200;
    typ.forEach(function(b){ running.push(drop(b, d)); d += 260; });
    tTotal.animate([{opacity:0},{opacity:1}],{duration:400, delay:d+200, fill:'backwards'});
    d += 650;
    // LendHub: legal + appraisal land, then burst away
    var order = [lh[0], lh[1], lh[2], lh[3]];
    var burstAt = [];
    order.forEach(function(b, i){
      running.push(drop(b, d));
      if(b.classList.contains('burst')) burstAt.push([b, d + 820]);
      d += 260;
    });
    burstAt.forEach(function(x){ setTimeout(function(){ burst(x[0]); }, x[1]); });
    lTotal.textContent = '\u00a0';
    var gap=viz.querySelector('.gap'); if(gap){gap.style.opacity=0;}
    setTimeout(function(){ count(lTotal, 9750, 5999, 1100); }, d + 900);
    if(gap) gap.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:500,delay:d+2100,fill:'forwards'});
  }

  var btn = viz.querySelector('.replay'); if(btn) btn.addEventListener('click', play);
  var started = false;
  function start(){ if(started) return; started = true; play(); }
  // wait for the broker confirmation to close before playing
  var pro = document.getElementById('pro');
  if(pro && pro.open){ pro.addEventListener('close', start); } else { setTimeout(start, 150); }
  window.addEventListener('resize', heights);

  /* video dialog */
  var vd = document.getElementById('vid'), open = document.getElementById('watch-open'), close = document.getElementById('watch-close');
  if(vd && open){
    open.addEventListener('click', function(){ vd.showModal(); var v=vd.querySelector('video'); try{v.play()}catch(e){} });
    close.addEventListener('click', function(){ vd.querySelector('video').pause(); vd.close(); });
    vd.addEventListener('close', function(){ vd.querySelector('video').pause(); });
  }

  /* hub network background */
  var cv = document.querySelector('.hero .net'); if(!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), W, H, dpr = Math.min(2, window.devicePixelRatio||1), pts = [];
  function size(){ W = cv.clientWidth; H = cv.clientHeight; cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    var n = Math.round(Math.min(70, W*H/18000)); pts = [];
    for(var i=0;i<n;i++) pts.push({x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.18, vy:(Math.random()-.5)*.18, r: i%9===0 ? 3.2 : 1.6});
  }
  function frame(){
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<pts.length;i++){ var p=pts[i];
      if(!reduce){ p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>W) p.vx*=-1; if(p.y<0||p.y>H) p.vy*=-1; }
      for(var j=i+1;j<pts.length;j++){ var q=pts[j], dx=p.x-q.x, dy=p.y-q.y, dd=dx*dx+dy*dy;
        if(dd<16000){ ctx.strokeStyle='rgba(157,176,221,'+(0.22*(1-dd/16000))+')'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); } }
      ctx.fillStyle = p.r>2 ? 'rgba(83,111,186,.95)' : 'rgba(200,216,240,.55)';
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    }
    if(!reduce) requestAnimationFrame(frame);
  }
  size(); frame(); window.addEventListener('resize', function(){ size(); if(reduce) frame(); });
})();
