const img=new Image(),relief=new Image()
img.src='/mat.webp';relief.src='/relief.webp'
const cache=new Map()
// Tight bounds in the relief atlas plus the centre of each suspension loop.
const moulds=[
 [31,14,290,286,163,33],[337,18,607,296,475,74],[661,14,904,290,785,34],[987,8,1208,294,1098,28],
 [34,329,285,601,161,349],[398,319,558,611,474,339],[641,352,925,601,783,383],[984,330,1239,607,1110,384],
 [66,631,256,919,161,650],[347,633,584,909,467,651],[642,635,921,911,783,655],[1010,629,1185,916,1099,648],
 [47,943,280,1237,161,963],[352,943,584,1229,470,963],[674,942,888,1232,782,963],[971,944,1221,1228,1096,965]]
const clamp=x=>Math.min(1,Math.max(0,x))
// A pair of interlocking hand-knit stitches, with twisted strands and soft fibres.
function knit(g,w,h,bear){
 const pitch=19,step=15
 const wool=bear?['#53271b','#975127','#cb874b','#edb77c','#ffe0ac']:['#510814','#951724','#dc2e33','#ff6054','#ffac86']
 g.fillStyle=wool[0];g.fillRect(0,0,w,h)
 let seed=827
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 g.lineCap='round'
 for(let j=-1;j<h/step+1;j++)for(let i=-1;i<w/pitch+1;i++){
  const x=i*pitch+Math.sin(j*.43+i)*1.2,y=j*step+Math.cos(i*1.8)
  for(const dir of [-1,1]){
   const u=x+dir*7,v=y-4
   const line=(a,b,width,color)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(u+a,v+b)
    g.bezierCurveTo(u+dir*1.3+a,y+7+b,x+dir*4+a,y+10+b,x+a,y+14+b);g.stroke()
   }
   line(0,1,10,wool[0]);line(0,0,8,wool[1]);line(-.75,0,6,wool[2]);line(-1.65,0,2.6,wool[3])
   for(let l=0;l<12;l++){
    g.globalAlpha=.22+rand()*.39;line(rand()*8-4,rand()*4-2,.7,wool[rand()>.5?4:0])
   }
   g.globalAlpha=1
  }
 }
}
function body(m,f){
 const key=m*16+f
 if(cache.has(key))return cache.get(key)
 const [x,y,right,bottom,hx,hy]=moulds[f],w=right-x,h=bottom-y
 const el=document.createElement('canvas');el.width=w;el.height=h
 const g=el.getContext('2d',{willReadFrequently:true})
 const tw=img.width/4,th=img.height/3
 if(m===0)knit(g,w,h,f===12)
 else g.drawImage(img,m%4*tw+7,(m>>2)*th+7,tw-14,th-14,0,0,w,h)
 const tex=g.getImageData(0,0,w,h).data
 g.drawImage(relief,x,y,w,h,0,0,w,h)
 const surface=g.getImageData(0,0,w,h),d=surface.data
 // Keep the studio lighting, coloured enamel and metal fittings. Shade only neutral surfaces.
 const mix=[.95,.83,.88,.46,.83,.86,.92,.81,.91,.91,.80,.81][m]
 const gloss=[.09,.07,.14,.46,.65,.65,.52,.58,.49,.16,.09,.12][m]
 for(let i=0;i<d.length;i+=4){
  const r=d[i],green=d[i+1],b=d[i+2],peak=Math.max(r,green,b)
  d[i+3]=255*clamp((peak-14)/48)
  if(!d[i+3])continue
  const shade=green/218
  const neutral=clamp((.41-(peak-Math.min(r,green,b))/peak)/.16)*clamp((green-24)/40)
  const u=i/4%w/w,v=Math.floor(i/4/w)/h
  const muzzle=f===12?clamp((1-Math.hypot((u-.535)/.165,(v-.34)/.098))*12):0
  // A broad, cool window reflection on curved glass and a narrower one on metal.
  const curve=u+.51*(v-.37)**2+.12*(1-shade)
  const band=clamp(1-Math.abs(curve-.295)/(m===5?.075:.115))
  const rim=clamp(1-Math.abs(curve-.80)/.04)
  const bright=gloss*(.64*band**3+.42*rim**2)*clamp(shade-.23)
  const shine=clamp(gloss*clamp((green-218)/35)**2+bright)
  const occlusion=clamp((1-shade)*1.65)
  for(let k=0;k<3;k++){
   let tint=tex[i+k]
   if(m===1)tint=[65,140,112][k]*(.54+tex[i+1]/210)
   if(m===9)tint=[174,31,63][k]*(.65+tex[i]/340)
   if(m===7)tint=tex[i+k]*.72+59
   if(m===3)tint=tex[i+k]*(.80+.16*shade)
   if(m===1||m===9)tint*=.85+.30*tex[i]/255
   const pigment=tint*shade**1.26*(1-.16*occlusion)+[9,13,21][k]*occlusion
   const shaded=d[i+k]*(1-mix)+pigment*mix
   d[i+k]+=neutral*(1-muzzle)*(shaded+(255-shaded)*shine-d[i+k])
  }
 }
 g.putImageData(surface,0,0)
 const part={el,w,h,ax:hx-x,ay:hy-y}
 if(cache.size>=48)cache.delete(cache.keys().next().value)
 cache.set(key,part);return part
}
export function art(code,branch=false){
 const m=code>>6,f=code>>2&15,c=code&3,canvas=document.createElement('canvas')
 const size=branch?280:640
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d')
 g.scale(size/100,size/100);g.imageSmoothingQuality='high'
 const {el,w,h,ax,ay}=body(m,f)
 const scale=Math.min(46/Math.max(ax,w-ax),84/h),top=97-h*scale,loop=top+ay*scale
 function cord(path,width){
  g.strokeStyle='#53300b';g.lineWidth=width*1.55;g.stroke(path)
  g.strokeStyle='#ffcf73';g.lineWidth=width;g.stroke(path)
 }
 g.lineCap='round'
 cord(new Path2D('M50 0 L50 '+loop),branch?1.05:.57)
 g.shadowColor='#170800aa';g.shadowOffsetY=size*.013;g.shadowBlur=size*.014
 g.drawImage(el,50-ax*scale,top,w*scale,h*scale)
 if(!branch){
  // A miniature hanging wish charm on a fine twisted cord.
  const a=loop-1
  g.shadowBlur=2;g.shadowOffsetY=2
  cord(new Path2D('M50 '+a+' Q86 '+(a+1)+' 86 61'),.43)
  g.translate(86,67)
  const metal=g.createLinearGradient(-6,-6,5,7)
  ;(c===2?['#ffb389','#e33227','#840d12','#fa7650']:['#fffbe6','#fbd273','#af590b','#fff0a3']).forEach((color,i)=>metal.addColorStop(i/3,color))
  g.strokeStyle='#ffd78a';g.lineWidth=.7;g.beginPath();g.arc(0,-6.6,1.5,0,7);g.stroke()
  const pendant=new Path2D(['M1 -6A6.5 6.5 0 1 0 6 4A7 7 0 0 1 1 -6Z','M0 -7L2 -2L7 -2L3 1L4 6L0 3L-4 6L-3 1L-7 -2L-2 -2Z','M0 6C-14 -4 -4 -10 0 -5C4 -10 14 -4 0 6Z','M-6 4Q-4 2 -4 -1A4 4 0 0 1 4 -1Q4 2 6 4ZM-1 5A1.3 1.3 0 1 0 1 5Z'][c])
  g.fillStyle=metal;g.fill(pendant);g.lineWidth=.38;g.stroke(pendant)
 }
 return canvas
}
export const loaded=Promise.all([img.decode(),relief.decode()])
