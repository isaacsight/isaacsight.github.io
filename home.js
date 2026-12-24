(()=>{
 const $=s=>document.querySelector(s)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const view=$('#view')
 view.dataset.mini=''
 function loadCan(){
  if(!document.createElement('canvas').getContext('webgl2'))return
  import('/projects/ghia.js?v=7').catch(()=>{
   view.hidden=true
   $('.fallback').hidden=false
   $('.swatches').hidden=$('.turn').hidden=true
  })
 }
 const video=$('.screen video'),pause=$('#pause')
 let stopped=reduce.matches
 function updateVideo(on){
  if(on&&!stopped)video.play().catch(()=>{})
  else video.pause()
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){observer.disconnect();loadCan()}
  },{rootMargin:'300px'})
  observer.observe($('.set'))
  new IntersectionObserver(([entry])=>updateVideo(entry.isIntersecting)).observe(video)
 }else{loadCan();updateVideo(true)}
 pause.hidden=false
 function caption(){pause.textContent=video.paused?'Play preview':'Pause preview'}
 video.onplay=video.onpause=caption
 caption()
 pause.onclick=()=>{stopped=!video.paused;updateVideo(true)}
 const picture=$('#service-image'),title=$('#service-title')
 for(const item of document.querySelectorAll('.service-list a')){
  function preview(){
   picture.src=item.dataset.src
   title.textContent=item.dataset.title
  }
  item.addEventListener('pointerenter',preview)
  item.addEventListener('focus',preview)
 }
 // Hero: swap the still for the live piece when the browser can draw it
 const stage=$('.live-stage')
 if(!reduce.matches&&document.createElement('canvas').getContext('webgl2')){
  const live=document.createElement('iframe')
  live.src='/interactive/fibs/?play=1'
  live.title='FIBS running live. Drag across it to move the line between the ad and its wireframe.'
  // The piece titles itself "ready" once it is drawing; until then (or if it never loads) the still stays
  const wait=setInterval(()=>{
   if(live.contentDocument?.title!=='ready')return
   clearInterval(wait)
   live.classList.add('ready')
   $('#live-hint').textContent='Drag the line. Tap to make them jump.'
  },200)
  setTimeout(()=>clearInterval(wait),20000)
  stage.append(live)
 }
 // How it works: one project at a time; making-of films play in view and light up their current step
 const jobs=[...document.querySelectorAll('.job')],picks=document.querySelectorAll('#how .jobs button')
 let current=0,inView=false
 const films=jobs.map(job=>job.querySelector('video'))
 function run(){
  films.forEach((film,i)=>{
   if(!film)return
   if(i===current&&inView&&!reduce.matches&&!film.dataset.stopped)film.play().catch(()=>{})
   else film.pause()
  })
 }
 function pick(n){
  current=n
  jobs.forEach((job,i)=>job.hidden=i!==n)
  picks.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)))
  run()
 }
 jobs.forEach((job,i)=>{
  const film=films[i],steps=[...job.querySelectorAll('li[data-at]')]
  if(!film)return
  steps.forEach(li=>{
   const btn=document.createElement('button')
   btn.type='button'
   btn.append(...li.childNodes)
   li.append(btn)
   btn.onclick=()=>{film.currentTime=Number(li.dataset.at)+.05;delete film.dataset.stopped;film.play().catch(()=>{})}
  })
  film.ontimeupdate=()=>{
   const now=steps.filter(li=>Number(li.dataset.at)<=film.currentTime).pop()
   steps.forEach(li=>li===now?li.setAttribute('aria-current','step'):li.removeAttribute('aria-current'))
   job.classList.add('playing')
  }
  // remember a pause the visitor made, so scrolling back doesn't restart it
  film.onpause=()=>{if(i===current&&inView&&!film.ended)film.dataset.stopped='1'}
  film.onplay=()=>{delete film.dataset.stopped}
 })
 picks.forEach((btn,i)=>btn.onclick=()=>pick(i))
 $('#how .jobs').hidden=false
 pick(0)
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;run()},{threshold:.2}).observe($('#how'))
 if('IntersectionObserver' in window&&!reduce.matches){
  const clips=new IntersectionObserver(list=>list.forEach(({target,isIntersecting})=>isIntersecting?target.play().catch(()=>{}):target.pause()),{threshold:.3})
  document.querySelectorAll('.model-row video').forEach(clip=>clips.observe(clip))
 }
 for(const box of document.querySelectorAll('.compare')){
  const range=box.querySelector('input')
  range.oninput=()=>{
   box.style.setProperty('--x',range.value+'%')
   box.dataset.side=range.value<18?'on':range.value>82?'free':''
  }
 }
 // One room: each model shows its own pair, without the line and with it
 const models=document.querySelectorAll('#rooms .jobs button'),free=document.querySelectorAll('#rooms img:not(.on)'),directed=document.querySelectorAll('#rooms img.on')
 models.forEach((btn,n)=>btn.onclick=()=>{
  models.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));free[i].hidden=directed[i].hidden=i!==n})
  $('#rooms-line').textContent=btn.dataset.line
  // start where that model's directed room can be seen
  const range=$('#rooms input')
  range.value=btn.dataset.x||50
  range.oninput()
 })
 $('#rooms .jobs').hidden=false
 const buttons=document.querySelectorAll('.switch button')
 function show(interactive){
  $('#analog').hidden=interactive
  $('#digital').hidden=!interactive
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===Number(interactive))))
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>show(!!i))
 $('.switch').hidden=false
 if(location.hash==='#press')show(true)
 window.addEventListener('hashchange',()=>{if(location.hash==='#press')show(true)})
})()
