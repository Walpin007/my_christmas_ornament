// A pinhole camera looking into a radial fir. Coordinates are in tree heights.
const tau=2*Math.PI, {sin,cos,abs,min,max}=Math
const limit=(x,l,h)=>max(l,min(h,x))
import {position,growth} from './placement.js?v=130'
// The scene budget is independent of the saved slot model and material art.
export const sceneProfile=Object.freeze({layers:21,lamps:360,pixelRatio:2,iconSize:144,fullDetailAt:80})
function randomSource(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Bake layered sprays once. The two sides have different light and snow coverage.
function branch(seed){
 const c=canvas(420,202),g=c.getContext('2d'),rnd=randomSource(seed)
 const inks=['#031514','#062720','#0a372c','#12503c','#246345','#467b56','#779365','#b9b87d']
 function line(x,y,a,b,color,w){
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
 }
 g.lineCap='round'
 const spine=t=>94+31*sin(t*2.8)-17*t
 function spray(x,y,a,len,shade,snow){
  const dx=cos(a)*len,dy=sin(a)*len,bow=6+rnd()*9
  const tint=rnd()>.52
  for(let j=0;j<100;j++){
   const t=j/100,u=x+t*dx,v=y+t*dy-bow*t*t
   if(j%10===0)line(u,v,u+dx*.1,v+dy*.1-bow*(.2*t+.01),'#49321c',2.2-1.3*t)
   const side=j%2?1:-1,ang=a-.25*t+side*(.36+rnd()*.97)
   const s=(10+14*rnd())*(1-.35*t),b=cos(ang)*s,h=sin(ang)*s
   const l=shade+Math.floor(rnd()*2.9+.85*t)+(side<0?1:0)
   line(u,v,u+b,v+h,inks[Math.min(7,l)],1+rnd()*1.45)
   if(snow&&side<0&&t>.11&&t<.83){
    const f=.3+.7*sin((t-.11)*4.3)
    const q=u+b*.45,k=v+h*.46
    line(q-2,k+4,q+3,k+4,'#6d879580',10*f)
    line(q-1,k+1,q+5,k,'#c3d5e0d9',9*f)
    line(q,k-2,q+5,k-3,tint?'#fff9ed':'#eef7fc',6*f)
    if(rnd()<.5)line(u+b*.62,v+h*.62,u+b*.94,v+h*.94,'#f6fcffca',2.2)
   }
  }
 }
 for(let plane=0;plane<3;plane++){
  for(let j=0;j<28;j++){
   const t=(j+rnd()*.72)/28,x=4+320*t,y=spine(t)+(1-plane)*12
   const a=(plane===0?.55:plane===1?-.65:-.18)+rnd()*.66-.35-.35*t
   const len=Math.min(384-x,(56+rnd()*44)*(1.15-.44*t))
   spray(x,y,a,len,plane===0?0:plane===1?1:2,plane!==0&&rnd()<(plane===1?.46:.21))
  }
 }
 spray(308,spine(.96),-.36,81,2,rnd()>.4)
 g.globalCompositeOperation='source-atop'
 const grad=g.createLinearGradient(0,0,400,0)
 grad.addColorStop(0,'#001310dc');grad.addColorStop(.45,'#011c1975');grad.addColorStop(.86,'#0c232300');grad.addColorStop(1,'#b4deff22')
 g.fillStyle=grad;g.fillRect(0,0,c.width,c.height)
 const small=canvas(182,88),ctx=small.getContext('2d')
 ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,182,88)
 return {small,full:c}
}
function shimmer(g,x,y,r,alpha){
 g.save();g.translate(x,y);g.globalAlpha=alpha;g.fillStyle='#fffae3'
 for(let j=0;j<4;j++){
  g.beginPath();g.moveTo(-r*.14,0);g.quadraticCurveTo(0,r*.14,0,r);g.quadraticCurveTo(0,r*.14,r*.14,0);g.fill()
  g.rotate(Math.PI/2)
 }
 g.restore()
}
function bloom(){
 const c=canvas(96,96),g=c.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48)
 for(const [t,color] of [[0,'#ffe7a9'],[.16,'#ffb341b5'],[.5,'#ff8d1c45'],[1,'#ff840000']])grad.addColorStop(t,color)
 g.fillStyle=grad;g.fillRect(0,0,96,96);return c
}
// Wrapped parcels stand on the snow. Project their corners in the same camera as the fir.
function parcels(g,project){
 const wraps=[['#80101d','#cc2838','#ef5460'],['#0c3431','#116051','#378777'],['#bc966a','#ffebc8','#fff6dc']]
 const pairs=[[-.174,.106,.088,.072,1],[-.088,.165,.104,.099,0],[.055,.115,.09,.082,1],[.158,.113,.084,.064,0],[.009,.224,.092,.055,2],[.116,.191,.067,.048,1],[-.202,.209,.051,.042,2]]
 function poly(pts,fill){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()
  g.fillStyle=fill;g.fill()
 }
 const packages=[]
 for(let i=0;i<2;i++)for(const [x,z,w,h,m] of pairs){
  const s=i?-1:1,center=project(s*x,1.088,s*z)
  if(center[2]<-.04)continue
  packages.push({x:x*s,z:z*s,w,h,m,center})
 }
 for(const {x,z,w,h,m,center:[cx,cy,d,k]} of packages.sort((a,b)=>a.center[2]-b.center[2])){
  const a=x*7,c=cos(a),s=sin(a),P=(u,v,y)=>project(x+w*(u*c-v*s),1.088-y*h,z+w*(v*c+u*s))
  const colors=wraps[m],r=w*k,ribbon=m===2?'#b42632':'#edbb61'
  g.save();g.translate(cx,cy);g.scale(1,.21)
  const sh=g.createRadialGradient(0,0,0,0,0,r*1.07)
  sh.addColorStop(0,'#140f1ded');sh.addColorStop(1,'#10182900');g.fillStyle=sh;g.fillRect(-r*1.1,-r*1.1,r*2.2,r*2.2);g.restore()
  const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
  for(let j=0;j<4;j++){
   const [u,v]=corners[j],[b,e]=corners[(j+1)%4]
   const Q=(t,y,q=1)=>P((u+t*(b-u))*q,(v+t*(e-v))*q,y)
   const A=Q(0,0),B=Q(1,0)
   if(A[0]<=B[0])continue
   const rect=(l,t,h0,h1,f,q)=>poly([Q(l,h0,q),Q(t,h0,q),Q(t,h1,q),Q(l,h1,q)],f)
   const paint=g.createLinearGradient(0,cy-r,0,cy)
   paint.addColorStop(0,colors[1]);paint.addColorStop(.55,colors[1]);paint.addColorStop(1,colors[0])
   rect(0,1,0,1,paint)
   for(let n=0;n<3;n++)for(const b of [.19,.79]){
    const [px,py]=Q(b,.17+n*.26)
    shimmer(g,px,py,r*.061,.72)
   }
   rect(0,1,.8,.89,'#16040a88')
   rect(0,1,.85,1,colors[1],1.06)
   rect(.43,.57,0,1,ribbon)
   rect(.44,.46,0,1,'#ffedb394')
   if(A[2]>B[2])rect(0,1,0,1,'#16040952')
  }
  poly(corners.map(([u,v])=>P(u*1.06,v*1.06,1)),colors[2])
  for(const i of [0,1])poly(corners.map(([u,v])=>P(u*(i?.14:1),v*(i?1:.14),1)),ribbon)
  const [px,py]=P(0,0,1)
  g.save();g.translate(px,py);g.scale(r,r)
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1)
   const sheen=g.createLinearGradient(0,-.23,0,0)
   sheen.addColorStop(0,'#fff0b1');sheen.addColorStop(.42,ribbon);sheen.addColorStop(.74,m===2?'#610311':'#985012');sheen.addColorStop(1,ribbon)
   g.fillStyle=sheen;g.fill(new Path2D('M0 0C.17-.37 .43-.24 .31-.11Q.26-.02 0 0M.06-.04Q.26-.07 .27-.15Q.27-.24 .06-.04'))
   g.restore()
  }
  g.fillStyle=ribbon;g.fillRect(-.061,-.08,.12,.094);g.restore()
 }
}

function flare(){
 const c=canvas(96,96),g=c.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48)
 for(const [s,color] of [[0,'#fff'],[.083,'#fffce6'],[.13,'#ffdd8b'],[.23,'#ffab38b3'],[.55,'#ff8b1738'],[1,'#ff800000']])grad.addColorStop(s,color)
 g.fillStyle=grad;g.fillRect(0,0,96,96);return c
}
let boughs,glow,haze
export function mountFir({el,state,list,makeArt,open,isMine,count,onZoom}){
 boughs??=Array.from({length:9},(_,i)=>branch(i+20));glow??=flare();haze??=bloom()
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
  const t=.025+i*.922/(sceneProfile.layers-1),N=8+Math.floor(t*20)
  for(let j=0;j<N;j++){
   const a=tau*(j+rnd()*.4)/N+i*2.3,r=radius(t)*(.86+rnd()*.18),y=t+(rnd()-.5)*.036
   const start=max(.001,r-(.08+.154*t))
   point('pine',y,a,r,{rx:sin(a)*start,rz:cos(a)*start,ry:y-.024-rnd()*.032,tip:rnd()*9|0,h:.073+.061*t})
  }
 }
 for(let i=0;i<sceneProfile.lamps;i++){
  const t=.056+.836*(i/sceneProfile.lamps)**.70,a=tau*(7.1*t+.05),y=t+.017*sin(a*4)+.003*sin(a*13)
  lights.push(point('light',y,a,radius(y)+.003,{index:i,phase:rnd()*tau,power:.016+rnd()*.023}))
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
  base=min(W*1.20,H*.729);foot=H*.91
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
  g.globalCompositeOperation='lighter'
  g.globalAlpha=.50;g.drawImage(haze,x-2.7*r,y-2.7*r,5.4*r,5.4*r)
  g.globalCompositeOperation='source-over';g.globalAlpha=1
  g.lineJoin='round'
  for(const {face,diffuse,flash} of visible.sort((a,b)=>a.depth-b.depth)){
   g.beginPath()
   face.forEach((i,j)=>{const [u,v]=pts[i];if(j)g.lineTo(u,v);else g.moveTo(u,v)})
   g.closePath()
   const l=33+45*diffuse+24*flash,h=29+17*diffuse
   const gold=g.createLinearGradient(x-r*.25,y-r*.8,x+r*.25,y+r*.8)
   gold.addColorStop(0,'hsl('+h+' 100% '+min(99,l+15)+'%)')
   gold.addColorStop(.54,'hsl('+h+' 99% '+l+'%)')
   gold.addColorStop(1,'hsl('+h+' 98% '+(l-10)+'%)')
   g.fillStyle=gold;g.fill()
   g.lineWidth=limit(r*.016,.45,1.4);g.strokeStyle='#fff3b5bd';g.stroke()
  }
  g.globalCompositeOperation='lighter'
  g.globalAlpha=.32;g.drawImage(haze,x-r*.64,y-r*.64,r*1.28,r*1.28)
  const tip=pts[2]
  shimmer(g,tip[0],tip[1],r*.42,quiet?.45:.56+.37*sin(last*.003))
  g.restore()
 }
 function render(now){
  const dt=min(60,now-last);last=now
  if(!W||!H)return
  state.scale+=(goal-state.scale)*(1-Math.exp(-dt/235))
  if(!touches.size){state.yaw+=spin*dt;spin*=Math.exp(-dt/240)}
  const {yaw,zoom}=state,cs=cos(yaw),sn=sin(yaw)
  S=base*state.scale*zoom
  const cx=W/2,cy=foot-base*(state.scale*.53+(1-state.scale)*.21)+state.pan*base*state.scale*(zoom-1)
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
  const zIndex=p=>p.d+(p.kind==='orn'? .13:p.kind==='light'?.039:0)
  nodes.sort((a,b)=>zIndex(a)-zIndex(b))
  // Soft central mass of interior needles behind the outer sprays.
  const core=g.createLinearGradient(cx-S*.26,0,cx+S*.26,0)
  core.addColorStop(0,'#14332e');core.addColorStop(.54,'#041612');core.addColorStop(1,'#0c2821')
  g.fillStyle=core;g.beginPath();g.moveTo(cx,cy-.55*S)
  for(const sign of [-1,1])for(let j=0;j<30;j++){
   const t=.04+.89*(sign<0?j:29-j)/29
   g.lineTo(cx+sign*radius(t)*S*(.67+.06*sin(j*4)),cy+(t-.56)*S)
  }
  g.closePath();g.fill()
  const wood=g.createLinearGradient(cx-S*.035,0,cx+S*.035,0)
  wood.addColorStop(0,'#20110b');wood.addColorStop(.34,'#764330');wood.addColorStop(1,'#281912')
  g.fillStyle=wood;g.fillRect(cx-S*.035,cy+S*.33,S*.07,S*.20)
  for(const p of nodes){
   const {u:x,vy:y,d,k}=p
   if(y<-.25*S||y>H+.25*S)continue
   if(p.kind==='pine'){
    const [a,b]=project(p.rx,p.ry,p.rz),dx=x-a,dy=y-b,L=Math.hypot(dx,dy)
    const facing=1-abs(dx)/(L+.001),len=L+k*.043,thick=p.h*k*(1+.32*facing)
    // Fan nearby twigs across the sightline so the central trunk stays covered.
    if(d>0&&facing>.21){
     const span=thick*1.18
     g.save();g.translate(x,y);g.rotate(.13*sin(p.tip*14))
     g.drawImage(boughs[(p.tip+3)%9].small,-span*.64,-thick*.63,span,thick*.68)
     g.scale(-1,1);g.drawImage(boughs[(p.tip+5)%9].small,-span*.48,-thick*.42,span*.83,thick*.62)
     g.restore()
    }
    g.save();g.translate(a,b);g.transform(dx/L,dy/L,-dy/L*Math.sign(dx||1),abs(dx)/L,0,0)
    g.drawImage(len>102?boughs[p.tip].full:boughs[p.tip].small,-k*.021,-thick*.51,len,thick);g.restore()
   }else if(p.kind==='light'){
    if(d<-.01)continue
    const pulse=quiet?.5:.5+.5*sin(now*.002+p.phase)
    const w=k*p.power*(1.01+.36*pulse)
    const prev=lights[p.index-1]
    if(prev&&prev.d>0){g.beginPath();g.moveTo(prev.u,prev.vy);g.lineTo(x,y);g.strokeStyle='#c392529c';g.lineWidth=limit(k*.0015,.5,1.8);g.stroke()}
    g.globalCompositeOperation='screen'
    g.globalAlpha=.105+.09*pulse;g.drawImage(haze,x-w*1.72,y-w*1.72,w*3.44,w*3.44)
    g.globalAlpha=.86;g.drawImage(glow,x-w/2,y-w/2,w,w)
    if(p.index%9===0)shimmer(g,x,y,w*(.24+.47*pulse),.32+.65*pulse)
    g.globalAlpha=1;g.globalCompositeOperation='source-over'
   }else{
    if(d<.01||x<-.1*S||x>W+.1*S)continue
    const width=k*size*(.75+.25*min(1,d*12)),offset=.014*k,code=p.v.code
    const anchor=y-max(0,p.y-.64)*width*1.09
    if(!images.has(code)){
     const src=makeArt(code),icon=canvas(sceneProfile.iconSize,sceneProfile.iconSize)
     icon.getContext('2d').drawImage(src,0,0,icon.width,icon.height)
     images.set(code,{src,icon})
    }
    g.save();g.translate(x,anchor-offset)
    g.strokeStyle='#f6d58c';g.lineWidth=.85;g.beginPath();g.moveTo(0,0);g.lineTo(0,offset+1);g.stroke()
    g.translate(0,offset);g.rotate(quiet?0:sin(now*.0014+p.a)*.03)
    g.shadowColor='#000e';g.shadowOffsetY=width*.055;g.shadowBlur=list.length>40?0:width*.08
    if(isMine(p.v)){g.shadowBlur=width*.14;g.shadowColor='#ffbd55aa';g.shadowOffsetY=0}
    g.drawImage(width>sceneProfile.fullDetailAt?images.get(code).src:images.get(code).icon,-width*.5,0,width,width);g.restore()
    hits.push({x,y:anchor+width*.52,r:max(16,width*.46),v:p.v})
   }
  }
  parcels(g,project)
  star(project)
 }
 function loop(t){
  if(!document.hidden&&t-last>(touches.size||abs(spin)>.0001||abs(state.scale-goal)>.002?16:quiet?500:80))render(t)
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
