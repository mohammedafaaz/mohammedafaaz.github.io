// A two-ink portrait study inspired by React Bits Dither Veil.
// Sample the cutout just once. Only the print layers move.
(() => {
  const hero = document.querySelector('.cover');
  const photo = hero.querySelector('.print img');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  async function expose() {
    try { await photo.decode(); } catch { return; }
    const sample = document.createElement('canvas');
    const n = 156;
    sample.width = sample.height = n;
    const source = sample.getContext('2d');
    if (!source) return;
    source.drawImage(photo,0,0,n,n);
    const pixels = source.getImageData(0,0,n,n).data;
    const plates = document.createElement('div');
    plates.className = 'plates';
    plates.setAttribute('aria-hidden','true');
    for (const color of ['#f8713e','#f6c98b']) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = n*6;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i=0;i<n*n;i++) {
        const k=i*4;
        if (pixels[k+3]<125) continue;
        const tone=(pixels[k]*.3+pixels[k+1]*.6+pixels[k+2]*.1)/255;
        const r=.72+2.8*Math.sqrt(tone);
        const x=i%n*6+3, y=Math.floor(i/n)*6+3;
        ctx.moveTo(x+r,y);
        ctx.arc(x,y,r,0,Math.PI*2);
      }
      ctx.fill();
      plates.append(canvas);
    }
    photo.before(plates);
    let frame=0;
    const reset=()=>{
      cancelAnimationFrame(frame);
      plates.style.removeProperty('--pull');
      plates.style.removeProperty('--lift');
    };
    hero.addEventListener('pointermove', e=>{
      if (motion.matches) return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const box=hero.getBoundingClientRect();
        plates.style.setProperty('--pull', ((e.clientX-box.left)/box.width-.5)*20+'%');
        plates.style.setProperty('--lift', ((e.clientY-box.top)/box.height-.5)*10+'%');
      });
    },{passive:true});
    for(const name of ['pointerleave','pointercancel']) hero.addEventListener(name,reset);
    motion.addEventListener('change',reset);
  }
  expose();

  const mark=document.querySelector('.contact h2 mark');
  mark.insertAdjacentHTML('beforeend','<svg class="ink-loop" aria-hidden="true" viewBox="0 0 320 125" preserveAspectRatio="none"><path pathLength="1" d="M260 16C190 -1 23 11 9 64S193 124 275 95C350 68 304 5 191 12Q121 14 65 35"/></svg>');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      for(const e of entries) mark.classList.toggle('signed',e.isIntersecting);
    }).observe(mark);
  } else mark.classList.add('signed');
})();
