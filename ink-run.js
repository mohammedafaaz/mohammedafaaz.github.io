// Ink Run: the five hand-drawn strokes of the hero are the five tracks.
(() => {
  const modal=document.querySelector('#ink');
  const el=id=>modal.querySelector('#ink-'+id);
  const pad=el('pad'), ring=modal.querySelector('.ink-ring'), dot=modal.querySelector('.ink-dot');
  const tracks=Array.from(document.querySelectorAll('.autograph path'),path=>{
    const copy=path.cloneNode();
    modal.querySelector('.ink-paths').append(copy);
    return copy;
  });
  let phase,round,score,best,key,goal,frame,timer,last,elapsed,length,position,day;
  const place=(node,p)=>node.setAttribute('transform','translate('+p.x+' '+p.y+')');
  const stats=()=>{
    el('step').textContent='Stroke '+(round+1)+' / '+tracks.length;
    el('score').textContent=score+' / 500';
    el('best').textContent='Best today: '+best;
  };
  function prepare(){
    const path=tracks[round];
    path.setAttribute('class','current');
    length=path.getTotalLength();
    // All visitors have the same targets for a given UTC day.
    const seed=Math.sin(day*19+round*37)*43758.5453;
    goal=path.getPointAtLength(length*(.34+.45*(seed-Math.floor(seed))));
    position=path.getPointAtLength(0);
    place(ring,goal);place(dot,position);
    ring.style.display=dot.style.display='';
    stats();
  }
  const endpoint='https://afaaz-ink-run-scores.md-afaaz-5646.chatgpt.site/scores';
  const form=el('form'), board=el('board'), submit=form.querySelector('button');
  let hits=[], revision=0;
  async function scores(name){
    const id=++revision;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),10000);
    el('state').textContent=name?'Posting…':'Loading…';
    if(name)submit.disabled=true;
    try{
      const res=await fetch(endpoint,{signal:controller.signal,...(name?{method:'POST',body:JSON.stringify({name,hits})}:{})});
      const data=await res.json();
      if(id!==revision)return;
      if(!res.ok||!Array.isArray(data))throw new Error();
      el('list').replaceChildren(...data.slice(0,10).map(row=>{
        const li=document.createElement('li'),label=document.createElement('bdi'),points=document.createElement('strong');
        label.textContent=row.label;
        points.textContent=row.score;
        li.append(label,points);
        return li;
      }));
      el('state').textContent=data.length?'':'Be the first to post a score.';
      if(name){
        const rank=data.findIndex(r=>r.label.toLowerCase()===name.toLowerCase());
        form.hidden=true;
        el('notice').textContent=rank<0?'Outside the top 10 this time.':data[rank].score>score?'Your higher score stays at #'+(rank+1)+'.':'You ranked #'+(rank+1)+' all time!';
      }
    }catch{
      if(id!==revision)return;
      el('state').textContent=name?'Couldn’t post your score. Try again.':'Leaderboard unavailable. Reopen to retry.';
    }finally{
      clearTimeout(timeout);
      if(id===revision)submit.disabled=false;
    }
  }
  board.addEventListener('toggle',()=>{if(board.open&&!submit.disabled)scores()});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(phase!=='done'||submit.disabled||form.hidden)return;
    const name=el('name').value.normalize('NFC').trim();
    if(!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.-]{0,17}$/u.test(name)){
      el('notice').textContent='Start with a letter or number. Use letters, numbers, spaces, dots, underscores or hyphens.';
      return;
    }
    el('notice').textContent='';
    board.open=true;
    scores(name);
  });
  function reset(){
    revision++;
    hits=[];
    form.hidden=true;
    submit.disabled=false;
    board.open=false;
    el('notice').textContent='';
    modal.scrollTop=0;
    day=Math.floor(Date.now()/86400000);
    key='ink-run-'+day;
    best=0;
    try{best=Number(localStorage.getItem(key))||0}catch{}
    tracks.forEach(p=>p.removeAttribute('class'));
    round=score=0;
    prepare();
    phase='ready';
    el('msg').textContent='New targets daily';
    el('action').textContent='Start round';
  }
  function tick(now){
    if(phase!=='play')return;
    elapsed+=Math.min(50,now-last);
    last=now;
    const duration=Math.max(1250,length/(.145+round*.019));
    const fraction=1-Math.abs(1-(elapsed/duration)%2);
    position=tracks[round].getPointAtLength(length*fraction);
    place(dot,position);
    frame=requestAnimationFrame(tick);
  }
  function start(){
    phase='play';elapsed=0;last=performance.now();
    el('action').textContent='Tap to stop';
    frame=requestAnimationFrame(tick);
  }
  function tap(){
    if(phase==='done')reset();
    if(phase==='ready'){el('msg').textContent='Aim for the center';start();return}
    if(phase!=='play')return;
    cancelAnimationFrame(frame);
    phase='feedback';
    const d=Math.hypot(goal.x-position.x,goal.y-position.y);
    const pts=d<=16?Math.round(100-Math.max(0,d-3)*5):0;
    tracks[round].setAttribute('class',pts?'hit':'miss');
    hits.push(pts);score+=pts;
    stats();
    el('msg').textContent=pts===100?'Perfect! +100':pts?'Hit! +'+pts:'Miss';
    el('action').textContent=pts?'+'+pts:'Just missed';
    timer=setTimeout(()=>{
      if(round===tracks.length-1){
        phase='done';
        ring.style.display=dot.style.display='none';
        el('action').textContent='Play again';
        el('msg').textContent=score>best?'New best!':'Round over';
        best=Math.max(best,score);
        try{localStorage.setItem(key,String(best))}catch{}
        stats();
        el('step').textContent='Final score';
        form.hidden=false;
        board.open=true;
        board.querySelector('summary').scrollIntoView({block:'nearest'});
      }else{
        round++; prepare(); start();
      }
    },620);
  }
  const launch=document.querySelector('#play-ink');
  launch.hidden=false;
  launch.addEventListener('click',()=>{
    modal.showModal();reset();pad.focus({preventScroll:true});
  });
  if(location.hash==='#ink')launch.click();
  pad.addEventListener('click',tap);
  pad.addEventListener('keydown',e=>{if(e.repeat)e.preventDefault()});
  modal.querySelector('.ink-close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  modal.addEventListener('close',()=>{phase='closed';cancelAnimationFrame(frame);clearTimeout(timer)});
})();
