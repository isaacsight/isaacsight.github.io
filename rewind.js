(()=>{
 const root=document.querySelector('.rewind'),pin=root.querySelector('.pin')
 const stages=[...root.querySelectorAll('.stage')],last=stages.length-1
 const says=stages.map(s=>s.querySelector('.say')),films=stages.map(s=>s.querySelector('video'))
 const marks=[...root.querySelectorAll('.rail button')],[pause,sound]=root.querySelectorAll('.play button')
 // phones scroll normally: the stylesheet does the moving, this only runs the films and the markers
 const phone=matchMedia('(max-width: 760px)')
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 // one ground colour per stage, from the picture itself, ending on the site's own paper
 const grounds=[[28,33,112],[248,142,152],[250,196,104],[186,189,192],[250,249,246]]
 let now=-1,stopped=still.matches,loud=false,shown=true
 root.style.setProperty('--n',last)
 root.classList.add('on')
 const ease=x=>x*x*(3-2*x),clamp=x=>Math.min(1,Math.max(0,x))
 function mark(n){
  if(n===now)return
  now=n
  stages.forEach((s,i)=>s.classList.toggle('now',i===n))
  marks.forEach((m,i)=>i===n?m.setAttribute('aria-current','step'):m.removeAttribute('aria-current'))
 }
 function run(film,i,on){
  if(on&&film.paused)film.play().catch(()=>{})
  if(!on&&!film.paused){film.pause();if(i)cue(film)}
 }
 function controls(){
  films[0].muted=!(loud&&now===0&&shown)
  root.querySelector('.play').hidden=!films[now]
  sound.hidden=now>0
  root.querySelector('.exits').hidden=now<1
 }
 function drawPhone(){
  const boxes=stages.map(s=>s.getBoundingClientRect()),h=innerHeight
  shown=boxes[last].bottom>0
  // the floating buttons only show while a picture is behind them, never over words
  root.classList.toggle('past',!stages.some((s,i)=>boxes[i].top<=(i?24:0)&&says[i].getBoundingClientRect().top>(i?80:-h*.05)))
  stages.forEach(s=>{s.style.removeProperty('--c');s.style.visibility=''})
  mark(Math.max(0,boxes.findLastIndex(b=>b.top<h*.4)))
  films.forEach((film,i)=>{
   if(!film)return
   if(boxes[i].top<h*2&&film.preload==='none')film.preload='auto'
   run(film,i,!stopped&&boxes[i].top<h&&boxes[i].bottom>0)
  })
  controls()
 }
 function draw(){
  if(phone.matches)return drawPhone()
  root.classList.remove('past')
  const box=root.getBoundingClientRect()
  shown=box.bottom>0
  const p=clamp(-box.top/(box.height-pin.offsetHeight))*last
  // each stage wipes down over the one before it, then rests
  const t=stages.map((_,i)=>i?(still.matches?+(p>i-.5):ease(clamp((p-i+.8)/.6))):1)
  t.forEach((v,i)=>{
   const e=v*114
   stages[i].style.setProperty('--c',v===1?'none':`polygon(0 0,100% 0,100% ${e-14}%,0 ${e}%)`)
   stages[i].style.visibility=v>0&&!(t[i+1]===1)?'visible':'hidden'
  })
  const n=t.findLastIndex(v=>v>.5),k=t.findLastIndex(v=>v>0),a=grounds[Math.max(0,k-1)],b=grounds[k]
  root.style.setProperty('--g',`rgb(${b.map((c,i)=>Math.round(a[i]+(c-a[i])*clamp((t[k]-.3)/.4)))})`)
  root.style.setProperty('--t',n<1?'#faf9f6':'#20201e')
  mark(n)
  films.forEach((film,i)=>{
   if(!film)return
   if(p>i-1.6&&film.preload==='none')film.preload='auto'
   run(film,i,shown&&!stopped&&t[i]>0&&!(t[i+1]===1))
  })
  controls()
 }
 // the draft opens on the seconds its caption describes: hands on hips, nothing happening
 const cue=film=>{if(film.readyState)film.currentTime=11}
 films[1].addEventListener('loadedmetadata',()=>cue(films[1]))
 let queued=false
 const later=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}}
 addEventListener('scroll',later,{passive:true})
 addEventListener('resize',later)
 const go=i=>scrollTo({top:phone.matches?stages[i].getBoundingClientRect().top+scrollY:root.offsetTop+(root.offsetHeight-pin.offsetHeight)*i/last,behavior:still.matches?'auto':'smooth'})
 marks.forEach((m,i)=>m.onclick=()=>go(i))
 root.querySelector('.back').onclick=()=>go(1)
 pause.onclick=()=>{stopped=!stopped;pause.textContent=stopped?'Play':'Pause';pause.classList.toggle('stopped',stopped);draw()}
 sound.onclick=()=>{loud=!loud;sound.textContent=loud?'Sound off':'Sound on';sound.classList.toggle('loud',loud);draw()}
 if(stopped){pause.textContent='Play';pause.classList.add('stopped')}
 draw()
})()
