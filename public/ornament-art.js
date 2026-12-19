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
function body(m,f){
 const key=m*16+f
 if(cache.has(key))return cache.get(key)
 const [x,y,right,bottom,hx,hy]=moulds[f],w=right-x,h=bottom-y
 const el=document.createElement('canvas');el.width=w;el.height=h
 const g=el.getContext('2d',{willReadFrequently:true})
 const tw=img.width/4,th=img.height/3
 const repeat=m===0?3:1
 for(let row=0;row<repeat;row++)for(let col=0;col<repeat;col++){
  g.save();g.translate((col+col%2)*w/repeat,(row+row%2)*h/repeat)
  g.scale(col%2?-1:1,row%2?-1:1)
  g.drawImage(img,m%4*tw+7,(m>>2)*th+7,tw-14,th-14,0,0,w/repeat+1,h/repeat+1)
  g.restore()
 }
 const tex=g.getImageData(0,0,w,h).data
 g.drawImage(relief,x,y,w,h,0,0,w,h)
 const surface=g.getImageData(0,0,w,h),d=surface.data
 // Keep the studio lighting, coloured enamel and metal fittings. Shade only neutral surfaces.
 const mix=[.89,.70,.72,.32,.64,.78,.90,.55,.89,.83,.66,.68][m]
 const gloss=[.09,.07,.14,.46,.65,.65,.52,.58,.49,.16,.09,.12][m]
 for(let i=0;i<d.length;i+=4){
  const r=d[i],green=d[i+1],b=d[i+2],peak=Math.max(r,green,b)
  d[i+3]=255*clamp((peak-14)/48)
  if(!d[i+3])continue
  const shade=green/218
  const neutral=clamp((.41-(peak-Math.min(r,green,b))/peak)/.16)*clamp((green-24)/40)
  const u=i/4%w/w,v=Math.floor(i/4/w)/h
  const muzzle=f===12?clamp((1-Math.hypot((u-.535)/.165,(v-.34)/.098))*12):0
  const shine=gloss*clamp((green-223)/30)**2
  for(let k=0;k<3;k++){
   let tint=tex[i+k]
   if(m===0)tint=(f===12?[232,168,98]:[232,56,51])[k]*(.49+tex[i]/300)
   if(m===1)tint=[65,140,112][k]*(.54+tex[i+1]/210)
   if(m===9)tint=[174,31,63][k]*(.65+tex[i]/340)
   if(m===7)tint=tex[i+k]*.72+59
   const pigment=tint*shade**1.28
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
 const size=branch?228:560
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
