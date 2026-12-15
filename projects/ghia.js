import * as T from '/assets/studio/three.js'
const $=s=>document.querySelector(s)
const stage=$('#view'), canvas=$('#can'), msg=$('#message')
const palettes=[
 ['Olive','#4f772e','#f9eb74'],['Vermilion','#c72e1d','#fff0d8'],['Cobalt','#214fbc','#ffb15e'],
 ['Plum','#59223d','#ffc4b4'],['Melon','#ff927a','#6b1927'],['Midnight','#102f36','#effadb']]
const papers=[['Lemon','#f1e99d'],['Peach','#ffc0a0'],['Sky','#b7d5f0'],['Petal','#f2bdda'],['Oat','#eddcc8'],['Mint','#abdec4']]
const flavors=['Lime & Salt','Ghia-Ginger','Blood Orange']
let state={flavor:0,ink:0,pattern:0,back:0}
const logo=await fetch('/assets/studio/ghia.svg').then(r=>r.text())
const paths=[...new DOMParser().parseFromString(logo,'image/svg+xml').querySelectorAll('path')].map(p=>new Path2D(p.getAttribute('d')))
const pi=Math.PI, map=document.createElement('canvas')
map.width=2048;map.height=1536
const ctx=map.getContext('2d'), texture=new T.CanvasTexture(map)
texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
function label(){
 const [,color,ink]=palettes[state.ink]
 ctx.fillStyle='#d5d6d4';ctx.fillRect(0,0,2048,1536)
 for(let center of [0,1024,2048]){
  ctx.save();ctx.translate(center,768);ctx.rotate(-.79)
  ctx.beginPath();ctx.roundRect(-890,-304,1780,608,304);ctx.clip()
  ctx.fillStyle=color;ctx.fillRect(-900,-310,1800,620)
  ctx.fillStyle=ink;ctx.globalAlpha=.26
  for(let x=-900;x<900;x+=68)for(let y=-340;y<340;y+=68){
   if(state.pattern===1)ctx.fillRect(x,y,24,68)
   if(state.pattern===2&&(x+900+y+340)%136===0)ctx.fillRect(x,y,68,68)
   if(state.pattern===3){ctx.beginPath();ctx.arc(x+30,y+30,17,0,pi*2);ctx.fill()}
  }
  ctx.globalAlpha=1;ctx.translate(0,-8);ctx.scale(2.42,2.42);ctx.translate(-95,-41)
  paths.forEach(p=>ctx.fill(p));ctx.restore()
 }
 function print(str,x,y,size,w,font='bold Arial',textColor='#102e2b'){
  ctx.fillStyle=textColor;ctx.textAlign='center'
  ctx.font=font.replace('Arial',size+'px Arial').replace('Georgia',size+'px Georgia');ctx.fillText(str,x,y,w)
 }
 for(const x of [1024,0,2048]){
  print('LE SPRITZ',x+195,1255,44,228)
  print(flavors[state.flavor].toUpperCase(),x+195,1312,38,248)
  print('NON-ALCOHOLIC',x+195,1358,23,198)
  print('8 FL OZ   /   237 ML',x+195,1397,21,198)
  ctx.save();ctx.translate(x-130,218);ctx.rotate(-.26)
  ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(-217,-63,434,126,63);ctx.fill()
  print(msg.value.trim()||'The usual?',0,19,60,390,'italic Georgia',state.ink===4?'#fff4de':'#102e2b');ctx.restore()
 }
 texture.needsUpdate=true
}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,60)
cam.position.set(0,0,14)
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
const renderer=gl && new T.WebGLRenderer({context:gl,canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
if(!gl){
 $('.motion').textContent='Flat label preview · 3D unavailable'
 stage.setAttribute('aria-label','Flat artwork preview')
 stage.style.touchAction='auto'
 stage.style.cursor='default'
} else {

renderer.setPixelRatio(Math.min(2,devicePixelRatio))
const env=new T.Scene();env.background=new T.Color('#a4a19a')
function panel(x,y,z,w,h,power){
 const card=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(power,power,power),side:T.DoubleSide}))
 card.position.set(x,y,z);card.lookAt(0,0,0);env.add(card)
}
panel(-4,2,3,2,12,5);panel(4,0,2,1,11,3);panel(2,0,4,1,10,.02);panel(0,5,0,6,4,5);panel(-3,0,-4,3,9,4)
const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(env).texture;pm.dispose()
}
const sun=new T.DirectionalLight(0xfff4de,2.3);sun.position.set(-4,6,4);scene.add(sun,new T.HemisphereLight(0xfffee9,0xdec8a9,.56))
const can=new T.Group();scene.add(can)
const metal=new T.MeshStandardMaterial({color:0xe5e5e5,metalness:.94,roughness:.24})
const shade=new T.MeshStandardMaterial({color:0x686862,metalness:.83,roughness:.38})
const mat=new T.MeshStandardMaterial({map:texture,metalness:.53,roughness:.33})
function mesh(geo,m,y=0,parent=can){
 const obj=new T.Mesh(geo,m);obj.position.y=y;parent.add(obj);return obj
}
function lathe(points,m){
 let o=mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),96),m);const {uv,position}=o.geometry.attributes
 for(let i=0;i<uv.count;i++)uv.setY(i,(position.getY(i)+2.38)/4.76)
 o.rotation.y=pi;return o
}
lathe([[.83,-2.38],[.88,-2.36],[.92,-2.31],[.982,-2.23],[1,-2.16],[1,2.05],[.992,2.11],[.97,2.17],[.91,2.26],[.89,2.32],[.89,2.38]],mat)
function ring(r,t,y,m=metal,parent=can){
 const o=mesh(new T.TorusGeometry(r,t,14,100),m,y,parent);o.rotation.x=pi/2;return o
}
ring(.875,.048,2.385);ring(.834,.042,-2.377);ring(.786,.018,2.36,shade);ring(.727,.014,2.353)
mesh(new T.CylinderGeometry(.88,.89,.08,96),metal,2.305)
mesh(new T.CylinderGeometry(.84,.84,.06,96),metal,-2.355)
const hole=mesh(new T.CylinderGeometry(.29,.29,.015,48),shade,2.349);hole.position.z=.392;hole.scale.x=.88
const tab=new T.Group();tab.position.y=2.38;can.add(tab)
const grip=ring(.183,.054,.011,metal,tab);grip.position.z=-.28;grip.scale.y=1.42
const tongue=mesh(new T.CylinderGeometry(.175,.175,.044,40),metal,.009,tab);tongue.position.z=.073
mesh(new T.CylinderGeometry(.058,.058,.075,32),shade,2.41)
const dropGeometry=new T.SphereGeometry(1,7,6)
const dew=new T.InstancedMesh(dropGeometry,new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.38,roughness:.06,metalness:.87}),540)
const dummy=new T.Object3D()
let seed=353
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<540;i++){
 const a=random()*pi*2,r=.004+.023*random()**3
 dummy.position.set(Math.sin(a),random()*4.14-2.1,Math.cos(a))
 dummy.scale.set(r,r*1.35,r);dummy.updateMatrix();dew.setMatrixAt(i,dummy.matrix)
}
can.add(dew)
let yaw=0,pitch=.19,spin=false,opened=false,opening=0,drag,frame=0,prev=0,roll=-.14
const bg=document.createElement('canvas');bg.width=bg.height=1024
const paper=new T.CanvasTexture(bg);paper.colorSpace=T.SRGBColorSpace;scene.background=paper
function backdrop(){
 let b=bg.getContext('2d'),color=papers[state.back][1];b.fillStyle=color;b.fillRect(0,0,1024,1024)
 const light=b.createLinearGradient(0,0,1024,1024);light.addColorStop(0,'#ffffff61');light.addColorStop(.52,'#ffffff00');light.addColorStop(1,'#6d392f32')
 b.fillStyle=light;b.fillRect(0,0,1024,1024)
 b.save();b.translate(536,860);b.scale(1,.15)
 const shadow=b.createRadialGradient(0,0,0,0,0,287);shadow.addColorStop(0,'#54331c66');shadow.addColorStop(1,'#54331c00')
 b.fillStyle=shadow;b.fillRect(-300,-300,600,600);b.restore();paper.needsUpdate=true
}
const bubbles=Array.from({length:40},(_,i)=>{
 const o=mesh(dropGeometry,new T.MeshBasicMaterial({color:0xffffff,transparent:true}),0,can)
 o.visible=false;return o
})
function paint(){
 if(!gl){
  const card=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  card.drawImage(bg,0,0,w,h)
  const scale=Math.min(h*.72/1536,w*.78/1024)
  card.save();card.translate(w/2,h/2);card.scale(scale,scale)
  card.shadowColor='#0004';card.shadowBlur=30;card.shadowOffsetY=20
  card.drawImage(map,512,0,1024,1536,-512,-768,1024,1536)
  card.restore()
  return
 }
 can.rotation.set(pitch+opening*.32,yaw,roll,'ZXY')
 tab.rotation.x=opening*1.1
 hole.material.color.set(opening>.52?0x161c18:0x686862)
 renderer.render(scene,cam)
}
let burst=0
function animate(now){
 frame=0;const dt=Math.min((now-prev)/1000,.05);prev=now
 if(spin&&!drag)yaw+=dt*.84
 opening+=Math.sign(+opened-opening)*Math.min(dt*3.8,Math.abs(+opened-opening))
 let age=(now-burst)/1000
 if(burst)bubbles.forEach((o,i)=>{
  const t=age-(i%9)*.026;o.visible=t>=0&&t<.64
  if(!o.visible)return
  o.position.set(Math.sin(i*34)*t*1.2,2.4+t*(2+i%4*.5)-3*t*t,.38+Math.cos(i*61)*t)
  o.scale.setScalar(.013+i%4*.009);o.material.opacity=.95-t*1.45
 })
 paint()
 if((spin&&!document.hidden)||opening!==+opened||(burst&&age<1))request()
}
function request(){if(!frame)frame=requestAnimationFrame(animate)}
function camera(w,h){
 const half=Math.max(3.66,1.99*h/w)
 cam.top=half;cam.bottom=-half;cam.left=-half*w/h;cam.right=-cam.left;cam.updateProjectionMatrix()
}
function size(){let w=stage.clientWidth,h=stage.clientHeight;if(gl){renderer.setSize(w,h,false);camera(w,h)}else{canvas.width=w*2;canvas.height=h*2}request()}
new ResizeObserver(size).observe(stage)
const keys=['flavor','ink','pattern','back']
function update(){
 keys.forEach(k=>[...$('#'+k).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state[k]))))
 $('#count').textContent=msg.value.length+' / 22'
 if(gl){$('#rotate').setAttribute('aria-pressed',String(spin));$('#rotate').textContent=spin?'Ⅱ  Pause':'↻  Spin'
 $('#open').textContent=opened?'Close tab':'Pop tab ↗'}
 $('#status').textContent=''
 canvas.setAttribute('aria-label',[flavors[state.flavor],palettes[state.ink][0],$('#pattern').children[state.pattern].textContent,msg.value||'The usual?',papers[state.back][0]+' background'].join(', '))
 label();backdrop();request()
}
for(const key of keys){
 const box=$('#'+key)
 if(key==='ink'||key==='back')for(const [name,col] of key==='ink'?palettes:papers){
  const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.style.setProperty('--swatch',col);box.append(b)
 }
 Array.from(box.children).forEach((b,i)=>b.onclick=()=>{
  state[key]=i
  if(key==='flavor'){state.ink=i;state.back=i;opened=false;yaw=0;pitch=.19}
  update()
 })
}
if(gl){
function move(x,y){yaw+=x;pitch=Math.max(-.6,Math.min(1.04,pitch+y));request()}
stage.onpointerdown=e=>{
 if(!e.isPrimary)return
 stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];spin=false;update()
}
stage.onpointermove=e=>{
 if(!drag||!stage.hasPointerCapture(e.pointerId))return
 move((e.clientX-drag[0])*.014,(e.clientY-drag[1])*.008);drag=[e.clientX,e.clientY]
}
stage.onlostpointercapture=()=>drag=null
stage.onkeydown=e=>{
 const d={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key]
 if(d){e.preventDefault();move(...d)}
}
$('#rotate').onclick=()=>{spin=!spin;update()}
$('#open').onclick=()=>{
 opened=!opened
 if(opened){yaw=0;pitch=.52;spin=false;burst=performance.now()}else pitch=.19
 update()
}
let tap
stage.addEventListener('pointerdown',e=>{tap=[e.clientX,e.clientY]})
stage.addEventListener('pointerup',e=>{
 if(!tap||Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>5)return
 const r=stage.getBoundingClientRect()
 if(Math.abs(e.clientX-r.left-r.width/2)<r.height*.17&&Math.abs(e.clientY-r.top-r.height/2)<r.height*.34)$('#open').click()
})
}
$('#reset').onclick=()=>{
 state={flavor:0,ink:0,pattern:0,back:0};msg.value='';yaw=0;pitch=.19;spin=opened=false;update()
}
msg.oninput=()=>{yaw=0;spin=false;update()}
$('#download').onclick=()=>{
 const ratio=renderer?.getPixelRatio()
 if(gl){
 renderer.setPixelRatio(1);renderer.setSize(1600,2000,false);camera(1600,2000)}else{canvas.width=1600;canvas.height=2000}
 paint()
 canvas.toBlob(blob=>{
  if(!blob){$('#status').textContent='Please try saving again.';return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ghia-studio.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  $('#status').textContent='Studio shot created.'
 })
 renderer?.setPixelRatio(ratio);size()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()})
update();size()
