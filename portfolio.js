'use strict';

// Draw the signature only once the portrait is ready for display.
const photo = document.querySelector('.print img');
function revealSignature() {
  requestAnimationFrame(() => document.documentElement.classList.remove('waiting-for-photo'));
}
if (photo.decode) photo.decode().then(revealSignature, revealSignature);
else if (photo.complete) revealSignature();
else {
  photo.addEventListener('load', revealSignature, {once:true});
  photo.addEventListener('error', revealSignature, {once:true});
}


// All project descriptions and repository names can be edited here.
const projects = {
  shield: {
    title: 'SHIELD',
    category: 'Backend development · Clinical data privacy',
    summary: 'Mehnaaz Parveen M and I built a Spring Boot API that removes personal details from synthetic clinical records while preserving information like diagnoses. It uses a trained CRF model to detect identifiers and assigns a shared pseudonym to records linked to the same patient.',
    insight: 'The API checks each batch before download. On the practice set, none of the 3,230 annotated identifiers remained visible, and all 4,855 clinical details checked were preserved.',
    stack: ['Java 21', 'Spring Boot', 'Spring Security', 'Spring Data JPA', 'H2', 'CRF', 'REST API'],
    repo: 'SHIELD'
  },
  road: {
    title: 'AI-Based Civic Issue Reporting Platform',
    category: 'Computer vision · Civic technology',
    summary: 'Residents submit a photo and GPS location to report potholes or garbage. I built a Flask API that uses YOLOv8 to detect issues and estimate severity from bounding boxes. Municipal staff can review reports and update their status, while residents track progress through resolution.',
    insight: 'The original detector achieved 92% detection accuracy on 826 images. The project earned second runner-up at BITM’s internal SIH hackathon and in its domain at IGNITRON CodeRush in 2025.',
    stack: ['Python', 'YOLOv8', 'OpenCV', 'Flask', 'React', 'TypeScript'],
    repo: 'AI-BASED-CIVIC-ISSUE-REPORTING-PLATFORM'
  },
  cells: {
    title: 'Malaria cell detection',
    category: 'Deep learning · May 2026',
    summary: 'I built a Flask web app that passes a blood cell image to a convolutional neural network. The model classifies the cell as infected or uninfected.',
    insight: 'For positive predictions, Grad-CAM highlights the parts of the image that contributed most to the result. This is a student project for exploring model behavior.',
    stack: ['Python', 'CNN', 'Grad-CAM', 'Flask'],
    repo: 'Malaria-Cell-Detection-using-CNN'
  },
  ev: {
    title: 'EV charging scheduler',
    category: 'Algorithms · June 2026',
    summary: 'I built a menu-driven Python simulation to explore how a charging station can allocate a limited number of slots. A greedy algorithm prioritizes the vehicle with the lowest remaining charge.',
    insight: 'If all slots are occupied, cars enter a waiting queue. The simulator prevents duplicate bookings. I also analyzed the time complexity of the main operations.',
    stack: ['Python', 'Greedy algorithm', 'Queue'],
    repo: 'EV-Charging-Slot-Management-using-Greedy-Algorithm'
  },
  pass: {
    title: 'VeriPass',
    category: 'Backend · May 2025',
    summary: 'I built VeriPass to check student bus passes. A QR scanner reads the pass, then a Flask backend checks its validity.',
    insight: 'The application combines authentication with a database log so that each verification leaves a record.',
    stack: ['Flask', 'HTML5-QRCode', 'Python'],
    repo: 'VERIPASS'
  },
  hospital: {
    title: 'Hospital bed allocation',
    category: 'Data structures · January 2026',
    summary: 'I used linked lists in C to model hospital beds and patient records. The console application handles emergency and routine admissions and checks occupancy before assigning a bed.',
    insight: 'A discharge removes the corresponding record and frees memory, allowing the list of active patients to grow or shrink as needed.',
    stack: ['C', 'Linked lists', 'Dynamic memory'],
    repo: 'Hospital_Bed_Allocation_System_Using_Linked_List_with_C'
  },
  student: {
    title: 'Student registration',
    category: 'Desktop application · January 2026',
    summary: 'I built a registration form in Java Swing to practice event-driven programming. Students enter their details in a desktop interface and submit the form.',
    insight: 'An ActionListener handles submission. The form checks each input and organizes the validated details into a student record.',
    stack: ['Java', 'Swing', 'ActionListener']
  }
};

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const theme = $('#theme');
function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  theme.title = theme.getAttribute('aria-label');
  $('meta[name="theme-color"]').content = dark ? '#111110' : '#f7f4ee';
}
updateTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('afaaz-theme', root.dataset.theme); } catch (_) {}
  updateTheme();
});

const nav = $('#navigation');
const menu = $('#menu');
function toggleMenu(show) {
  if (!show && menu.getAttribute("aria-expanded")==="true") stopFlow();
  nav.classList.toggle('open', show);
  menu.setAttribute('aria-expanded', String(show));
  menu.setAttribute('aria-label', show ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !(nav.contains(event.target) && flowFrame)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!$('.mast').contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 790px)').addEventListener('change', () => toggleMenu(false));

const links = [...nav.querySelectorAll('a')];
// The highlighted glass segment follows the active section.
let flowFrame = 0, destination = -1;
const lens = nav.querySelector('.lens');
function setLens(link) {
  if (flowFrame || !link || !nav.offsetWidth) return;
  lens.style.width = link.offsetWidth + 'px';
  lens.style.transform = 'translateX(' + link.offsetLeft + 'px)';
}
const sections = links.map(link => $(link.hash));
let active = -1;
let scheduled = false;
function markSection() {
  scheduled = false;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top < innerHeight * .35) current = index;
  });
  if (innerHeight + scrollY >= root.scrollHeight - 4) current = sections.length - 1;
  if (active === current) return;
  links[active]?.removeAttribute('aria-current');
  links[current].setAttribute('aria-current', 'location');
  active = current;
  setLens(links[active]);
}
function requestUpdate() {
  if (!scheduled) requestAnimationFrame(markSection);
  scheduled = true;
}
addEventListener('scroll', requestUpdate, {passive:true});
addEventListener('resize', requestUpdate);
addEventListener('load', requestUpdate);
$('.archive').addEventListener('toggle', requestUpdate);
markSection();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -12px'});
  const items = '.tools li,.section-header,.file,.paired h2,.skills > div,.records li,.contact .wrap';
  document.querySelectorAll(items).forEach(el => {
    const order = Array.from(el.parentElement.children).indexOf(el);
    el.style.setProperty('--delay', Math.min(order, 4) * 55 + 'ms');
    reveal.observe(el);
  });
}
const dialog = $('#project-dialog');
const panel = selector => dialog.querySelector(selector);
document.querySelectorAll('[data-project]').forEach(button => {
  const key = button.dataset.project;
  const project = projects[key];
  button.setAttribute('aria-haspopup','dialog');

  button.addEventListener('click', () => {
    panel('.art').className = 'art ' + key;
    panel('.art').hidden = !['shield','road','cells','ev'].includes(key);
    panel('.technology').hidden = key !== 'shield';
    panel('.insight').hidden = !project.insight;
    dialog.setAttribute('data-current',key);
    panel('.sample').hidden = key !== 'shield';
    panel('.category').textContent = project.category;
    panel('h2').textContent = project.title;
    panel('.summary').textContent = project.summary;
    panel('.insight').textContent = project.insight;
    panel('.tags').replaceChildren(...project.stack.map(tag => {
      const span = document.createElement('span');
      span.textContent = tag;
      return span;
    }));
    const repo = panel('a');
    repo.hidden = !project.repo;
    if (project.repo) repo.href = 'https://github.com/mohammedafaaz/' + project.repo;
    else repo.removeAttribute('href');
    dialog.showModal();
    dialog.scrollTop = 0;
    panel(".dialog-inner").scrollTop = 0;
  });
});
panel('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if(event.target === dialog) dialog.close(); });

const copy = $('#copy');
const statusText = $('#copy-status');
let reset;
copy.addEventListener('click', async () => {
  clearTimeout(reset);
  const profile = $('#profile');
  try {
    await navigator.clipboard.writeText(profile.href);
    statusText.textContent = 'Profile link copied';
    copy.querySelector('use').setAttribute('href','#i-check');
  } catch (_) {
    const range = document.createRange();
    range.selectNodeContents(profile);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent = 'Profile link selected. Use Copy to save it.';
  }
  reset = setTimeout(() => {
    statusText.textContent = '';
    copy.querySelector('use').setAttribute('href','#i-copy');
  }, 3000);
});


// Update the glass segment after layout or font changes, without polling.
function alignLens() { setLens(links[active]); }
addEventListener('resize', alignLens);
document.fonts.ready.then(alignLens);
if ('ResizeObserver' in window) new ResizeObserver(alignLens).observe(nav);
nav.addEventListener('pointerleave', alignLens);
nav.addEventListener('focusout', alignLens);
links.forEach(link => {
  link.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') setLens(link);
  });
  link.addEventListener('focus', () => setLens(link));
});

// A small moving highlight follows the pointer on glossy surfaces.
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  document.querySelectorAll('.glass, .file button').forEach(control => {
    const surface = control.querySelector('.front') || control;
    let frame = 0;
    control.addEventListener('pointermove', event => {
      if (reduce.matches || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = surface.getBoundingClientRect();
        const x = Math.min(1,Math.max(0,(event.clientX-r.left)/r.width));
        surface.style.setProperty('--glint', (100*x).toFixed(1)+'%');
      });
    });
    control.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      frame = 0;
      surface.style.removeProperty('--glint');
    });
  });
}

// Map the rounded edge normal to the red/green channels of a displacement texture.
// Regenerate only when a control changes size. Browsers without SVG backdrop
// support retain the CSS translucent material.
function edgeMap(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(w,h);
  const r=Math.min(w,h)/2, band=Math.min(11,r*.47);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const u=x+.5, v=y+.5;
    const dx=u-Math.max(r,Math.min(w-r,u)), dy=v-h/2;
    const d=Math.hypot(dx,dy);
    const t=Math.max(0,Math.min(1,(r-d)/band));
    const amount=d ? -118*(1-t)*(1-t)/d : 0;
    const i=4*(y*w+x);
    pixels.data[i]=128+amount*dx;
    pixels.data[i+1]=128+amount*dy;
    pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  return canvas.toDataURL();
}
if ('ResizeObserver' in window && 'SVGFEImageElement' in window &&
    CSS.supports('backdrop-filter','url("#refraction") blur(3px)')) {
  const ns='http://www.w3.org/2000/svg';
  const defs=document.createElementNS(ns,'svg');
  defs.setAttribute('width',0); defs.setAttribute('height',0);
  defs.style.position='absolute'; defs.setAttribute('aria-hidden','true');
  document.body.prepend(defs);
  document.querySelectorAll('.glass').forEach((surface,i)=>{
    const filter=document.createElementNS(ns,'filter');
    filter.id='refraction-'+i;
    filter.setAttribute('color-interpolation-filters','sRGB');
    filter.innerHTML='<feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale="22"/>';
    filter.setAttribute('x','0%'); filter.setAttribute('y','0%');
    filter.setAttribute('width','100%'); filter.setAttribute('height','100%');
    defs.append(filter);
    new ResizeObserver(()=>{
      const w=surface.offsetWidth,h=surface.offsetHeight;
      if(!w || h>75 || w<h){surface.classList.remove('refracting');return}
      filter.firstElementChild.setAttribute('href',edgeMap(w,h));
      surface.style.setProperty('--lens-filter','url("#'+filter.id+'")');
      surface.classList.add('refracting');
    }).observe(surface);
  });
}

// Click-only adaptation of the supplied React Bits GooeyNav.
// SVG merges the travelling drops without adding a WebGL or React runtime.
let flowLayer;
function stopFlow() {
  cancelAnimationFrame(flowFrame);
  flowFrame = 0;
  destination = -1;
  flowLayer?.remove();
  flowLayer = null;
  alignLens();
  nav.classList.remove('flowing');
}
function playFlow(from, to) {
  const origin = nav.getBoundingClientRect();
  function measure(link) {
    const r = link.getBoundingClientRect();
    return {x:r.left-origin.left+r.width/2+nav.scrollLeft,
            y:r.top-origin.top+r.height/2+nav.scrollTop,
            w:Math.min(r.width,150),h:Math.min(r.height,41)};
  }
  const a=measure(links[from]), b=measure(links[to]);
  if (!a.h || !b.h) return;
  destination=to;
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  flowLayer=svg;
  svg.setAttribute('class','nav-flow');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<defs><filter id="drop-union" x="-60%" y="-160%" width="220%" height="420%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.2"/><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/></filter></defs><g fill="currentColor" filter="url(#drop-union)"></g>';
  const group=svg.lastElementChild;
  function shape(tag) {
    const node=document.createElementNS(ns,tag);
    group.append(node);
    return node;
  }
  const source=shape('rect'), target=shape('rect');
  function pill(node, p, scale) {
    const w=p.w*scale,h=p.h*scale;
    for(const [key,value] of Object.entries({x:p.x-w/2,y:p.y-h/2,width:w,height:h,rx:h/2}))
      node.setAttribute(key,value);
  }
  const mobile=nav.classList.contains('open');
  const base=mobile?400:600;
  const spread=56;
  const drops=Array.from({length:15},()=>{
    const angle=Math.random()*Math.PI*2;
    const swing=spread*(.55+Math.random()*.55);
    const dx=Math.cos(angle)*swing,dy=Math.sin(angle)*swing;
    return {node:shape('circle'), delay:Math.random()*base*.16,
      time:Math.max(150,base*(.62+Math.random()*.32)+(Math.random()-.5)*(mobile?150:300)*.6),
      x:a.x+(Math.random()-.5)*a.w*.6,y:a.y+(Math.random()-.5)*a.h*.3,
      dx,dy,r:a.h*.26*(.8+Math.random()*.4)};
  });
  const clamp=t=>Math.max(0,Math.min(1,t));
  const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
  const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
  const start=performance.now();
  nav.prepend(svg);
  nav.classList.add('flowing');
  function draw(now) {
    const elapsed=now-start, t=elapsed/base;
    pill(source,a,1-ease(clamp(t/.53)));
    const fill=clamp((t-.32)/.66);
    pill(target,b,ease(fill)+.09*Math.sin(fill*Math.PI*3)*fill);
    for(const d of drops){
      const u=clamp((elapsed-d.delay)/d.time);
      const x=curve(d.x,d.x+d.dx*1.45,b.x-d.dy,b.x,u);
      const y=curve(d.y,d.y+d.dy*1.45,b.y+d.dx,b.y,u);
      d.node.setAttribute('cx',x);
      d.node.setAttribute('cy',y);
      d.node.setAttribute('r',d.r*clamp(Math.min(u,1-u)*5));
    }
    svg.style.opacity=(.28+.22*Math.sin(Math.PI*clamp(t)))*(1-clamp((t-1)/.17));
    if(t<1.17) flowFrame=requestAnimationFrame(draw);
    else {
      stopFlow();
      if(mobile) toggleMenu(false);
    }
  }
  draw(start);
}
links.forEach((link,index)=>link.addEventListener('click',event=>{
  if(event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const from=destination<0?active:destination;
  if(flowFrame) stopFlow();
  if(from===index || from<0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  playFlow(from,index);
}));
addEventListener('resize',()=>{if(flowFrame) stopFlow()});

// React Bits FadeContent (mist), adapted to the native DOM and animation clock.
if ('IntersectionObserver' in window && 'SVGFEColorMatrixElement' in window) {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const LEVELS = Array.from({ length: 33 }, (_, i) => 1 / (1 + Math.exp(-10.8 * (i / 32 - 0.5))));

  let maskCount = 0;

  const clamp01 = value => Math.min(Math.max(value, 0), 1);

  const smoothstep = (from, to, value) => {
    const t = clamp01((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  };

  const createMist = target => {
    const box = target.getBoundingClientRect();
    const size = Math.sqrt(Math.max(box.width * box.height, 1));
    const frequency = Math.min(Math.max(4 / size, 0.004), 0.02);
    const edge = 0.35;
    const node = (name, attrs, parent) => {
      const child = document.createElementNS(SVG_NS, name);
      Object.entries(attrs).forEach(([key, value]) => child.setAttribute(key, String(value)));
      parent.appendChild(child);
      return child;
    };
    const svg = node('svg', { width: 0, height: 0, 'aria-hidden': 'true' }, document.body);
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    const id = `fade-content-mask-${(maskCount += 1)}`;
    const filter = node(
      'filter',
      { id, x: '-10%', y: '-10%', width: '120%', height: '120%', 'color-interpolation-filters': 'sRGB' },
      svg
    );
    node(
      'feTurbulence',
      {
        type: 'fractalNoise',
        baseFrequency: frequency,
        numOctaves: 3,
        seed: Math.floor(Math.random() * 1000),
        result: 'noise'
      },
      filter
    );
    node(
      'feColorMatrix',
      { in: 'noise', type: 'matrix', values: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.43 0 0 0 -0.21' },
      filter
    );
    const curve = node('feFuncA', { type: 'table' }, node('feComponentTransfer', { result: 'mask' }, filter));
    node('feComposite', { in: 'SourceGraphic', in2: 'mask', operator: 'in' }, filter);

    const url = `url(#${id})`;
    return {
      draw(progress) {
        const front = progress * (1 + 2 * edge) - edge;
        curve.setAttribute('tableValues', LEVELS.map(level =>
          (1 - smoothstep(front - edge, front + edge, level)).toFixed(3)
        ).join(' '));
        target.style.filter = `${url} blur(${(10 * (1 - progress)).toFixed(2)}px)`;
      },
      remove() {
        svg.remove();
        target.style.filter = '';
      }
    };
  };

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Map();
  function finish(target) {
    const effect = running.get(target);
    if (!effect) return;
    cancelAnimationFrame(effect.frame);
    effect.remove();
    running.delete(target);
  }

  // Stay subscribed after completion. Only a full exit resets the reveal.
  const watcher = new IntersectionObserver(entries => {
    if (motion.matches) return;
    let stagger = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) {
        finish(target);
        target.style.opacity = '0';
        continue;
      }
      target.style.opacity = '';
      // Composite a short soft reveal on phones without recomputing SVG noise.
      if (matchMedia('(pointer:coarse)').matches && target.animate) {
        const animation = target.animate([
          {opacity:0,filter:'blur(5px)',transform:'translateY(7px)'},
          {opacity:1,filter:'blur(0px)',transform:'translateY(0)'}
        ], {duration:720,delay:stagger++*75,easing:'cubic-bezier(.22,.7,.2,1)',fill:'backwards'});
        running.set(target,{remove:()=>animation.cancel()});
        animation.onfinish=()=>running.delete(target);
        continue;
      }
      const effect = createMist(target);
      running.set(target, effect);
      const start = performance.now() + stagger++ * 100;
      function tick(now) {
        const t = clamp01((now - start) / 1800);
        if (t >= 1) return finish(target);
        effect.draw(1 - (1 - t) ** 3); // power2.out
        effect.frame = requestAnimationFrame(tick);
      }
      tick(performance.now());
    }
  });

  const headings = document.querySelectorAll('.section-header h2,.paired h2 mark,.contact h2');
  function syncMist() {
    watcher.disconnect();
    headings.forEach(el => {
      finish(el);
      el.style.opacity = motion.matches ? '' : '0';
      if (!motion.matches) watcher.observe(el);
    });
  }
  motion.addEventListener('change', syncMist);
  syncMist();
}
