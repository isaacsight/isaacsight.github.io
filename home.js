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
 const jobs=document.querySelectorAll('.job'),picks=document.querySelectorAll('.jobs button')
 function pick(n){
  jobs.forEach((job,i)=>job.hidden=i!==n)
  picks.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)))
 }
 picks.forEach((btn,i)=>btn.onclick=()=>pick(i))
 $('.jobs').hidden=false
 pick(0)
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
