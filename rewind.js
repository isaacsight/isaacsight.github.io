(()=>{
 const root=document.querySelector('.rewind'),pin=root.querySelector('.pin')
 const stages=[...root.querySelectorAll('.stage')],last=stages.length-1
 const pics=stages.map(s=>s.querySelector('.pic')),films=stages.map(s=>s.querySelector('video'))
 const marks=[...root.querySelectorAll('.rail button')],[pause,sound]=root.querySelectorAll('.play button')
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 // one ground colour per stage, from the picture itself, ending on the site's own paper
 const grounds=[[28,33,112],[248,142,152],[250,196,104],[186,189,192],[250,249,246]]
 let now=-1,stopped=still.matches,loud=false,shown=true
 root.style.setProperty('--n',last)
 root.classList.add('on')
 const ease=x=>x*x*(3-2*x),clamp=x=>Math.min(1,Math.max(0,x))
 function draw(){
  const box=root.getBoundingClientRect()
  shown=box.bottom>0
  const p=clamp(-box.top/(box.height-innerHeight))*last
  // each stage wipes down over the one before it, then rests
  const t=stages.map((_,i)=>i?(still.matches?+(p>i-.5):ease(clamp((p-i+.8)/.6))):1)
  t.forEach((v,i)=>{
   const e=v*114
   pics[i].style.setProperty('--c',v===1?'none':`polygon(0 0,100% 0,100% ${e-14}%,0 ${e}%)`)
   pics[i].style.visibility=v>0&&!(t[i+1]===1)?'visible':'hidden'
  })
  const n=t.findLastIndex(v=>v>.5),k=t.findLastIndex(v=>v>0),a=grounds[Math.max(0,k-1)],b=grounds[k]
  root.style.setProperty('--g',`rgb(${b.map((c,i)=>Math.round(a[i]+(c-a[i])*clamp((t[k]-.3)/.4)))})`)
  root.style.setProperty('--t',n<1?'#faf9f6':'#20201e')
  if(n!==now){
   now=n
   stages.forEach((s,i)=>s.classList.toggle('now',i===n))
   marks.forEach((m,i)=>i===n?m.setAttribute('aria-current','step'):m.removeAttribute('aria-current'))
  }
  films.forEach((film,i)=>{
   if(!film)return
   if(p>i-1.6&&film.preload==='none')film.preload='auto'
   const on=shown&&!stopped&&t[i]>0&&!(t[i+1]===1)
   if(on&&film.paused)film.play().catch(()=>{})
   if(!on&&!film.paused){film.pause();if(i)cue(film)}
  })
  films[0].muted=!(loud&&n===0&&shown)
  root.querySelector('.play').hidden=!films[n]
  sound.hidden=n>0
  root.querySelector('.exits').hidden=n<1
 }
 // the draft opens on the seconds its caption describes: hands on hips, nothing happening
 const cue=film=>{if(film.readyState)film.currentTime=11}
 films[1].addEventListener('loadedmetadata',()=>cue(films[1]))
 let queued=false
 const later=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}}
 addEventListener('scroll',later,{passive:true})
 addEventListener('resize',later)
 const go=i=>scrollTo({top:root.offsetTop+(root.offsetHeight-innerHeight)*i/last,behavior:still.matches?'auto':'smooth'})
 marks.forEach((m,i)=>m.onclick=()=>go(i))
 root.querySelector('.back').onclick=()=>go(1)
 pause.onclick=()=>{stopped=!stopped;pause.textContent=stopped?'Play':'Pause';draw()}
 sound.onclick=()=>{loud=!loud;sound.textContent=loud?'Sound off':'Sound on';draw()}
 if(stopped)pause.textContent='Play'
 draw()
})()
