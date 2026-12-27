// Canvas and DOM interpretations of React Bits Threads, DotGrid and SpotlightCard.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  for (const card of document.querySelectorAll('.file')) {
    card.addEventListener('pointermove', e => {
      if (reduce.matches || e.pointerType === 'touch') return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--sx', e.clientX - box.left + 6 + 'px');
      card.style.setProperty('--sy', e.clientY - box.top + 12 + 'px');
    });
  }

  if (!window.ResizeObserver || !window.IntersectionObserver) return;
  const {sin, cos, PI, exp, hypot} = Math;
  function field(selector, threads) {
    const host = document.querySelector(selector);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'motion-field';
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    let w=0, h=0, visible=false, frame=0, last=0, time=0;
    let x=0, y=0, aimX=0, aimY=0, strength=0, active=false, pulse=null;

    function strands(light) {
      const n = w < 700 ? 22 : 36;
      const t = time * .46;
      const middle = h * (w < 700 ? .62 : .55);
      const scale = Math.min(h * .17, w * .14);
      const ink = light ? ['#966432','#b27243','#4b4442'] : ['#e8bf88','#d48a58','#ffebc5'];
      const glow = ctx.createRadialGradient(w*.5,middle,0,w*.5,middle,w*.48);
      glow.addColorStop(0, light ? '#c98a422e' : '#de884032');
      glow.addColorStop(1,'transparent');
      ctx.fillStyle=glow;
      ctx.fillRect(0,0,w,h);
      for(let i=0;i<n;i++) {
        const f=i/(n-1)-.5;
        ctx.beginPath();
        for(let j=0;j<=160;j++) {
          const u=j/160, px=w*u;
          const phase=2*PI*u;
          const bend=.48*sin(phase*1.38+t+f*1.3)+.24*cos(phase*2.1-t*.7+f*2);
          const fan=f*(.82+.74*cos(phase*1.6-t*.55));
          let py=middle+scale*(bend+fan+.13*sin(phase*2.8+f*4+t));
          if(strength>.01) {
            const dx=(px-x)/155, dy=(py-y)/105;
            py+=strength*75*dy*exp(-dx*dx-dy*dy);
          }
          ctx.lineTo(px,py);
        }
        ctx.strokeStyle=ink[i%9===0?2:i<n/2?0:1];
        ctx.globalAlpha=.19+.37*(1-Math.abs(f*2));
        ctx.lineWidth=i%9===0?1.45:.82;
        ctx.stroke();
      }
      ctx.globalAlpha=1;
    }

    function dots(light) {
      const step=w<650?18:23;
      ctx.fillStyle=light?'#795223':'#f6cd94';
      for(let a=w%step/2;a<w;a+=step) for(let b=h%step/2;b<h;b+=step) {
        const dx=a-x, dy=b-y, r=hypot(dx,dy)||1;
        const near=strength*exp(-r*r/12500);
        const wave=pulse ? exp(-(((hypot(a-pulse.x,b-pulse.y)-pulse.age*540)/43)**2))*(1-pulse.age/2) : 0;
        const energy=Math.min(1,near+wave);
        const drift=reduce.matches?0:sin(a*.009+b*.012-time*1.4);
        ctx.globalAlpha=.33+.13*drift+.53*energy;
        ctx.beginPath();
        ctx.arc(a+dx/r*near*19,b+dy/r*near*19+drift*3,1.15+energy*2,0,2*PI);
        ctx.fill();
      }
      ctx.globalAlpha=1;
    }

    function paint(now) {
      frame=0;
      if(!visible || document.hidden || !w || !h) return;
      if(!reduce.matches) frame=requestAnimationFrame(paint);
      if(last && now-last<30 && frame) return;
      const dt=Math.min(.07,(now-last)/1000);
      last=now;
      if(!reduce.matches) time+=dt;
      x+=(aimX-x)*.24; y+=(aimY-y)*.24;
      strength+=((active?1:0)-strength)*.18;
      if(pulse && (pulse.age+=dt)>2) pulse=null;
      ctx.clearRect(0,0,w,h);
      (threads?strands:dots)(root.dataset.theme==='light');
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last=0;
      if(reduce.matches) {active=false;strength=0;pulse=null;time=0}
      paint(performance.now());
    }
    new ResizeObserver(() => {
      w=canvas.clientWidth; h=canvas.clientHeight;
      const dpr=Math.min(devicePixelRatio,1.5);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      refresh();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible=entry.isIntersecting;
      refresh();
    }).observe(canvas);
    new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-theme']});
    reduce.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
    function point(e) {
      if(reduce.matches) return;
      const box=canvas.getBoundingClientRect();
      aimX=e.clientX-box.left; aimY=e.clientY-box.top;
      if(!active){x=aimX;y=aimY}
      active=true;
      if(!threads && e.type==='pointerdown') pulse={x:aimX,y:aimY,age:0};
    }
    host.addEventListener('pointermove',point,{passive:true});
    host.addEventListener('pointerdown',point,{passive:true});
    for(const name of ['pointerleave','pointercancel','pointerup']) host.addEventListener(name,e=>{
      if(name!=='pointerup'||e.pointerType==='touch') active=false;
    });
  }
  field('.cover',true);
  field('.contact',false);
})();
