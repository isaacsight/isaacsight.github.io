const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'), pi=Math.PI
const flavor=document.querySelector('select'), place=document.querySelector('#place'), day=document.querySelector('#day'), hour=document.querySelector('#hour')
const inks=[
 ['#ffb6ae','#ee3d18','#61132c','#fff0c7'],
 ['#f3ef9c','#9bbd38','#073f35','#fff9db'],
 ['#ffc452','#fd7922','#562335','#fff2d1']
]
const friday=new Date()
friday.setDate(friday.getDate()+((5-friday.getDay()+7)%7||7))
day.value=friday.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
const dateDefault=day.value
const demo=document.querySelector('#demo'), personal=document.querySelector('#personal')
const terms=document.querySelector('#terms')
let pilot=false, custom
function mode(on){
 if(on===pilot)return
 if(on){
  custom=[place.value,day.value,hour.value]
  place.value='Café Pera · Sample'
  day.value=dateDefault
  hour.value='6'
 }else{
  [place.value,day.value,hour.value]=custom
 }
 pilot=on
 for(const opt of hour.options)opt.hidden=opt.disabled=on && (+opt.value<5||+opt.value>7)
 place.readOnly=day.readOnly=on
 demo.setAttribute('aria-pressed',String(on))
 personal.setAttribute('aria-pressed',String(!on))
 terms.hidden=!on
 feedback.textContent=''
 draw()
}
demo.onclick=()=>mode(true)
personal.onclick=()=>mode(false)
document.querySelector('#try-demo').onclick=()=>mode(true)
document.querySelector('.coaster').onclick=()=>mode(false)
function ready(){
 for(const input of [day,place]){
  if(!input.value.trim()){
   feedback.textContent=input===day?'Add a date first.':'Add a meeting place first.'
   input.focus()
   return false
  }
 }
 feedback.textContent=''
 render()
 return true
}
let pending
function draw(){
 cancelAnimationFrame(pending)
 pending=requestAnimationFrame(render)
}
function render(){
 const [paper,fruit,ink,cream]=inks[flavor.selectedIndex]
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=color;c.fill()}
 function type(str,y,size,color=ink,face='bold Georgia,serif'){
  c.font=face.replace('Georgia',size+'px Georgia').replace('Arial',size+'px Arial')
  c.fillStyle=color;c.textAlign='center';c.fillText(str,540,y,965)
 }
 rect(0,0,1080,1350,paper)
 for(let i=0;i<20;i++)for(let j=0;j<2;j++)rect(i*54,1242+j*54,54,54,(i+j)%2?ink:cream)
 type('G H I A     /     L E   S P R I T Z     •     '+flavor.value.toUpperCase(),76,29,ink,'bold Arial')
 type('Meet me at',232,162,ink,'italic Georgia,serif')
 const n=+hour.value
 type(['','','','','four.','five.','six.','seven.','eight.','nine.'][n],382,n===8?188:206)
 c.save();c.translate(540,744)
 dot(14,21,300,ink);dot(0,0,300,ink);dot(0,0,294,fruit);dot(0,0,270,cream)
 for(let i=0;i<12;i++){
  c.rotate(pi/6);c.beginPath();c.arc(0,0,251,-.235,.235);c.lineTo(27,3);c.lineTo(27,-3);c.closePath();c.fillStyle=fruit;c.fill()
  for(let j=0;j<5;j++){
   c.save();c.rotate((j-2)*.079);c.beginPath();c.ellipse(174+(j%2)*21,0,31+9*Math.cos(i+j),3,0,0,2*pi);c.fillStyle=cream;c.globalAlpha=.43;c.fill();c.restore()
  }
  dot(282,0,8,ink)
 }
 for(const [a,h,w] of [[0,231,17],[n*pi/6,162,24]]){
  c.save();c.rotate(a);rect(-w,-h,w*2,h+28,ink);dot(0,-h,w,ink);c.restore()
 }
 dot(0,0,38,ink);dot(0,0,14,cream)
 c.restore()
 type((day.value.trim()||'Friday')+'  /  '+n+' PM',1134,52,ink,'bold Arial')
 type(place.value.trim()||'Your meeting spot',pilot?1188:1209,pilot?48:60,ink,'italic Georgia,serif')
 if(pilot)type('DEMO ONLY  /  5–7 PM  /  Two Le Spritz + shared olives',1228,30,ink,'bold Arial')
 const img=c.getImageData(0,0,1080,1350),d=img.data
 for(let i=0;i<d.length;i+=4){let g=(Math.random()-.5)*19;for(let j=0;j<3;j++)d[i+j]+=g}
 c.putImageData(img,0,0)
 canvas.setAttribute('aria-label',flavor.value+' invitation, '+(day.value||'Friday')+' at '+n+' PM, '+(place.value||'Your meeting spot'))
}
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',()=>{feedback.textContent='';draw()}))
document.querySelector('#save').onclick=()=>{if(!ready())return;const a=document.createElement('a');a.download='meet-me-ghia.png';a.href=canvas.toDataURL();a.click()}
draw()

const share=document.querySelector('#share'), feedback=document.querySelector('#feedback')
const png=blob=>new File([blob],'meet-me-ghia.png',{type:'image/png'})
if(navigator.share && navigator.canShare?.({files:[png('')]})){
 share.hidden=false
 share.onclick=async()=>{
  if(!ready())return
  try{
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
   if(!blob) throw Error('PNG unavailable')
   await navigator.share({files:[png(blob)]})
  }catch(error){
   if(error.name!=='AbortError') feedback.textContent='Use Save invitation to attach the image to your message.'
  }
 }
}
