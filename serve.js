(()=>{
 const el=document.querySelector('#serve'),all=s=>[...el.querySelectorAll(s)],one=s=>el.querySelector(s)
 const modes=all('.sv-modes button'), videos=all('video'), panels=all('.sv-stage > *'), v=videos[2], range=one('input'), play=one('#sv-play'), layers=all('.sv-layers button')
 function show(i){
 videos.forEach(v=>v.pause())
 panels.forEach((p,j)=>{p.hidden=i!==j;modes[j].setAttribute('aria-pressed',i===j)})
 if(i===2&&v.preload==='none'){v.preload='auto';v.load()}
 }
 modes.forEach((b,i)=>b.onclick=()=>show(i))
 function draw(f){
 range.value=f
 const marks=all("[data-f]");marks.forEach((b,i)=>b.setAttribute("aria-current",f>=+b.dataset.f&&(!marks[i+1]||f<+marks[i+1].dataset.f)))
 one('output').textContent=String(f).padStart(3,'0')
 one('.sv-screen b').hidden=f<327
 }
 function seek(f){v.pause();draw(f);const move=()=>{v.currentTime=(f+.25)/24};if(v.readyState)move();else v.onloadedmetadata=()=>{v.onloadedmetadata=null;move()}}
 range.oninput=()=>seek(+range.value)
 all('[data-f]').forEach(b=>b.onclick=()=>{show(2);seek(+b.dataset.f)})
 function tick(){draw(Math.min(359,Math.floor(v.currentTime*24)));if(!v.paused)requestAnimationFrame(tick)}
 v.onplay=()=>{play.textContent='Pause';tick()}
 v.onpause=()=>play.textContent='Play'
 play.onclick=()=>v.paused?v.play():v.pause()
 function update(){
 const on=layers.map(b=>b.getAttribute('aria-pressed')==='true')
 v.style.filter=on[0]?'saturate(1.08) contrast(1.06)':'none'
 one('.sv-screen>div').hidden=!on[1]
 v.muted=!on[2]
 }
 layers.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');update()})
 document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO'&&!e.target.muted) videos.forEach(x=>{if(x!==e.target)x.pause()})},true)
 draw(0);update()
})()
