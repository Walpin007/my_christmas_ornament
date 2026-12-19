// A pinhole camera looking into a radial fir. Coordinates are in tree heights.
const tau=2*Math.PI, {sin,cos,abs,min,max}=Math
const limit=(x,l,h)=>max(l,min(h,x))
import {position,growth} from './placement.js?v=130'
// The scene budget is independent of the saved slot model and material art.
export const sceneProfile=Object.freeze({layers:19,lamps:410,pixelRatio:2,iconSize:108,fullDetailAt:80})
function randomSource(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function branch(seed){
 const c=canvas(360,160),g=c.getContext('2d'),rnd=randomSource(seed)
 const colors=['#071d1b','#0e332b','#154332','#25573b','#387049','#618053','#a2aa67']
 function line(x,y,a,b,color,w){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 g.lineCap='round'
 const pine=(x,y,angle,length,shade)=>{
  const dx=cos(angle),dy=sin(angle)
  line(x,y,x+dx*length,y+dy*length,'#453526',2.6)
  for(let j=0;j<90;j++){
   const t=j/90,L=(7+12*rnd())*(1-.42*t),a=angle+(j%2?1:-1)*(.32+rnd()*.94)
   const u=x+t*length*dx,v=y+t*length*dy
   line(u,v,u+cos(a)*L,v+sin(a)*L,colors[min(6,shade+Math.floor(rnd()*3))],.9+rnd()*1.4)
  }
 }
 for(let i=0;i<58;i++){
  const t=i/58,x=12+t*300,y=78+sin(t*3)*11-8*t,sign=i%2?1:-1
  pine(x,y,sign*(.25+rnd()*.78),min(34+60*(1-t*.5)*rnd(),338-x),sign>0?0:1)
 }
 for(let i=0;i<19;i++)pine(16+i*16,72+rnd()*18,-.38+rnd()*.5,31+rnd()*25,1+Math.floor(rnd()*3))
 // Snow rests along the upper surfaces, broken up by exposed needle tips.
 for(let i=0;i<13;i++){
  const x=40+rnd()*260,y=36+rnd()*22+sin(x/90)*5
  if(rnd()<.43)continue
  for(let j=0;j<40;j++){
   const u=rnd()*40-20,v=rnd()*8+u*u*.018
   g.fillStyle=v<5?'#fff8ebec':v<9?'#d6e1e6ed':'#93a9b4cb'
   g.beginPath();g.arc(x+u,y+v,1+rnd()*4,0,tau);g.fill()
  }
 }
 const small=canvas(128,58)
 const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,128,58)
 return {small,full:c}
}
function flare(){
 const c=canvas(96,96),g=c.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48)
 for(const [s,color] of [[0,'#fff'],[.083,'#fffce6'],[.13,'#ffdd8b'],[.23,'#ffab38b3'],[.55,'#ff8b1738'],[1,'#ff800000']])grad.addColorStop(s,color)
 g.fillStyle=grad;g.fillRect(0,0,96,96);return c
}
let boughs,glow
export function mountFir({el,state,list,makeArt,open,isMine,count,onZoom}){
 boughs??=Array.from({length:9},(_,i)=>branch(i+20));glow??=flare()
 const g=el.getContext('2d'),rnd=randomSource(4198),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 const nodes=[],images=new Map(),lights=[],hits=[],touches=new Map()
 let frame,last=-100,spin=0,moved=false,down,dist,W,H,base,S,foot,goal=growth(count)
 if(!state.scale||quiet)state.scale=goal
 const radius=t=>.016+.336*Math.pow(t,.9)
 function point(kind,t,a,r,extra={}){
  const p={kind,x:sin(a)*r,z:cos(a)*r,y:t,...extra}
  nodes.push(p);return p
 }
 // Each branch has a separate root, endpoint and snow-covered needle cluster.
 for(let i=0;i<sceneProfile.layers;i++){
  const t=.025+i*.936/(sceneProfile.layers-1),N=8+Math.floor(t*25)
  for(let j=0;j<N;j++){
   const a=tau*(j+rnd()*.4)/N+i*2.3,r=radius(t)*(.88+rnd()*.17),y=t+(rnd()-.5)*.036
   const start=max(.001,r-(.06+.126*t))
   point('pine',y,a,r,{rx:sin(a)*start,rz:cos(a)*start,ry:y-.035-rnd()*.04,tip:rnd()*9|0,h:.054+.05*t})
  }
 }
 for(let i=0;i<sceneProfile.lamps;i++){
  const t=.045+.85*i/sceneProfile.lamps,a=tau*(7.8*t+.05),y=t+.018*sin(a*4)
  lights.push(point('light',y,a,radius(y)+.009,{index:i,phase:rnd()*tau,power:.019+rnd()*.025}))
 }
 const size=limit(.153/Math.sqrt(max(1,list.length/16)),.044,.153)
 for(const v of list){
  const {t,a,r}=position(v.slot)
  point('orn',t,a,r,{v,a})
 }
 function resize(){
  W=el.clientWidth;H=el.clientHeight
  const d=min(sceneProfile.pixelRatio,devicePixelRatio||1)
  el.width=Math.round(W*d);el.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0)
  base=min(W*1.12,H*.69);foot=H*.91
  last=-100
 }
 const observer=new ResizeObserver(resize);observer.observe(el);resize()
 // A folded gold shell with two raised centres and a continuous rim.
 const vertices=[[0,0,.37],[0,0,-.37]],faces=[]
 for(const z of [.085,-.085]){
  for(let i=0;i<10;i++){
   const a=tau*i/10,r=i%2?.46:1
   vertices.push([r*sin(a),-r*cos(a),z])
  }
 }
 for(let i=0;i<10;i++){
  const a=i+2,b=(i+1)%10+2
  faces.push([0,a,b],[1,b+10,a+10],[a,a+10,b+10,b])
 }
 function star(project){
  const [x,y]=project(0,-.04,0),r=.081*S
  const pts=vertices.map(([u,v,w])=>project(.081*u,-.04+.081*v,.081*w))
  const visible=[]
  for(const face of faces){
   const [a,b,c]=face.map(i=>pts[i])
   const ux=(b[0]-a[0])/r,uy=(b[1]-a[1])/r,uz=(b[2]-a[2])/.081
   const vx=(c[0]-a[0])/r,vy=(c[1]-a[1])/r,vz=(c[2]-a[2])/.081
   const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
   if(nz<=1e-7)continue
   const length=Math.hypot(nx,ny,nz)
   const diffuse=max(0,(-.52*nx-.65*ny+.55*nz)/length)
   const flash=max(0,(-.31*nx-.39*ny+.867*nz)/length)**22
   const depth=face.reduce((sum,i)=>sum+pts[i][2],0)/face.length
   visible.push({face,depth,diffuse,flash})
  }
  g.save()
  g.drawImage(glow,x-r*2,y-r*2,4*r,4*r)
  g.lineJoin='round'
  for(const {face,diffuse,flash} of visible.sort((a,b)=>a.depth-b.depth)){
   g.beginPath()
   face.forEach((i,j)=>{const [u,v]=pts[i];if(j)g.lineTo(u,v);else g.moveTo(u,v)})
   g.closePath()
   const l=39+40*diffuse+18*flash,h=34+12*diffuse
   const gold=g.createLinearGradient(x-r*.25,y-r*.8,x+r*.25,y+r*.8)
   gold.addColorStop(0,'hsl('+h+' 100% '+min(99,l+15)+'%)')
   gold.addColorStop(.54,'hsl('+h+' 99% '+l+'%)')
   gold.addColorStop(1,'hsl('+h+' 98% '+(l-10)+'%)')
   g.fillStyle=gold;g.fill()
   g.lineWidth=limit(r*.016,.45,1.4);g.strokeStyle='#fff3b5bd';g.stroke()
  }
  g.restore()
 }
 function render(now){
  const dt=min(60,now-last);last=now
  state.scale+=(goal-state.scale)*(1-Math.exp(-dt/235))
  if(!touches.size){state.yaw+=spin*dt;spin*=Math.exp(-dt/240)}
  const {yaw,zoom}=state,cs=cos(yaw),sn=sin(yaw)
  S=base*state.scale*zoom
  const cx=W/2,cy=foot-base*state.scale*.53+state.pan*base*state.scale*(zoom-1)
  g.clearRect(0,0,W,H);hits.length=0
  const floor=cy+S*.53
  g.save();g.translate(cx,floor);g.scale(1,.18)
  const shadow=g.createRadialGradient(0,0,0,0,0,S*.51)
  shadow.addColorStop(0,'#061420e6');shadow.addColorStop(1,'#06142000');g.fillStyle=shadow;g.fillRect(-S,-S,2*S,2*S);g.restore()
  function project(x,y,z){
   const depth=z*cs-x*sn,k=S*3.3/(3.3-depth)
   return [cx+(x*cs+z*sn)*k,cy+(y-.56+depth*.074)*k,depth,k]
  }
  for(const p of nodes){[p.u,p.vy,p.d,p.k]=project(p.x,p.y,p.z)}
  // Draw pendants above the needles on their own branch.
  const zIndex=p=>p.d+(p.kind==='orn'? .13:p.kind==='light'?.018:0)
  nodes.sort((a,b)=>zIndex(a)-zIndex(b))
  const wood=g.createLinearGradient(cx-S*.035,0,cx+S*.035,0)
  wood.addColorStop(0,'#20110b');wood.addColorStop(.34,'#764330');wood.addColorStop(1,'#281912')
  g.fillStyle=wood;g.fillRect(cx-S*.035,cy-S*.38,S*.07,S*.91)
  for(const p of nodes){
   const {u:x,vy:y,d,k}=p
   if(y<-.25*S||y>H+.25*S)continue
   if(p.kind==='pine'){
    const [a,b]=project(p.rx,p.ry,p.rz),dx=x-a,dy=y-b,L=Math.hypot(dx,dy)
    g.save();g.translate(a,b);g.rotate(Math.atan2(dy,dx))
    if(dx<0)g.scale(1,-1)
    g.globalAlpha=1
    g.drawImage(L>115?boughs[p.tip].full:boughs[p.tip].small,-k*.018,-p.h*k*.49,L+k*.036,p.h*k);g.restore()
   }else if(p.kind==='light'){
    if(d<-.01)continue
    const w=k*p.power*(1+.18*sin(now*.002+p.phase))
    const prev=lights[p.index-1]
    if(prev&&prev.d>0){g.beginPath();g.moveTo(prev.u,prev.vy);g.lineTo(x,y);g.strokeStyle='#bc874b';g.lineWidth=.75;g.stroke()}
    g.drawImage(glow,x-w/2,y-w/2,w,w)
   }else{
    if(d<.01||x<-.1*S||x>W+.1*S)continue
    const width=k*size*(.75+.25*min(1,d*12)),offset=.014*k,code=p.v.code
    if(!images.has(code)){
     const src=makeArt(code),icon=canvas(sceneProfile.iconSize,sceneProfile.iconSize)
     icon.getContext('2d').drawImage(src,0,0,icon.width,icon.height)
     images.set(code,{src,icon})
    }
    g.save();g.translate(x,y-offset)
    g.strokeStyle='#f6d58c';g.lineWidth=.85;g.beginPath();g.moveTo(0,0);g.lineTo(0,offset+1);g.stroke()
    g.translate(0,offset);g.rotate(quiet?0:sin(now*.0014+p.a)*.03)
    if(isMine(p.v)){g.shadowBlur=13;g.shadowColor='#ffcf5a'}
    g.drawImage(width>sceneProfile.fullDetailAt?images.get(code).src:images.get(code).icon,-width*.5,0,width,width);g.restore()
    hits.push({x,y:y+width*.52,r:max(16,width*.46),v:p.v})
   }
  }
  star(project)
 }
 function loop(t){
  if(t-last>(touches.size||abs(spin)>.0001||abs(state.scale-goal)>.002?16:80))render(t)
  frame=requestAnimationFrame(loop)
 }
 function zoom(z){state.zoom=limit(z,1,3.5);if(state.zoom===1)state.pan=0;onZoom(state.zoom);last=-100}
 function pinch(){let [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId);const p={x:e.clientX,y:e.clientY}
  touches.set(e.pointerId,p);spin=0
  if(touches.size===1){down=p;moved=false}else{dist=pinch();moved=true}
 }
 el.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return
  const x=e.clientX,y=e.clientY
  touches.set(e.pointerId,{x,y})
  if(touches.size>1){const next=pinch();if(dist>0)zoom(state.zoom*next/dist);dist=next;return}
  if(Math.hypot(x-down.x,y-down.y)>5)moved=true
  if(!moved)return
  const a=(x-p.x)*5/min(W,H);state.yaw+=a;spin=limit(a/24,-.004,.004)
  if(state.zoom>1)state.pan=limit(state.pan+(y-p.y)/(base*state.scale*(state.zoom-1)),-.62,.62)
 }
 el.onpointercancel=e=>{touches.delete(e.pointerId);moved=true;spin=0}
 el.onpointerup=e=>{
  touches.delete(e.pointerId);if(moved||touches.size)return
  const rect=el.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  const hit=hits.map(h=>({...h,d:Math.hypot(x-h.x,y-h.y)})).filter(h=>h.d<h.r).sort((a,b)=>a.d-b.d)[0]
  if(hit)open(hit.v)
 }
 el.onwheel=e=>{e.preventDefault();zoom(state.zoom*Math.exp(-e.deltaY*.001))};
 el.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();if(e.key==='ArrowRight'||e.key==='ArrowLeft')state.yaw+=e.key==='ArrowLeft'?-.25:.25;else zoom(state.zoom+(e.key==='ArrowUp'?.25:-.25))}}
 zoom(state.zoom);frame=requestAnimationFrame(loop)
 return {zoom,busy:()=>touches.size>0||abs(spin)>.0001,stop(){observer.disconnect();cancelAnimationFrame(frame);images.clear()}}
}
