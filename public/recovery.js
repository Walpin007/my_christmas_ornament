const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXYZ'
export const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(25)),x=>alphabet[x&31]).join('')
export const format=code=>code.match(/.{5}/g).join('-')
export function normalize(input){
 const code=input.toUpperCase().replace(/[\s-]/g,'').replace(/O/g,'0').replace(/[LI]/g,'1')
 return code.length===25&&[...code].every(c=>alphabet.includes(c))?code:''
}
export async function makeCard(code,ornament){
 const {matrix}=await import('./qr.js')
 const grid=matrix(code),canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=1240
 const g=canvas.getContext('2d')
 const bg=g.createLinearGradient(0,0,960,1240)
 bg.addColorStop(0,'#15524a');bg.addColorStop(1,'#001e23')
 g.fillStyle=bg;g.fillRect(0,0,960,1240)
 g.strokeStyle='#dbb573';g.lineWidth=3;g.strokeRect(26,26,908,1188);g.lineWidth=1;g.strokeRect(36,36,888,1168)
 g.textAlign='center'
 function label(text,y,font,color='#ffe3a6'){g.fillStyle=color;g.font=font;g.fillText(text,480,y,858)}
 label('✦   THE WISHING TREE   ✦',108,'bold 31px Georgia,serif')
 if(ornament)g.drawImage(ornament,366,125,228,228)
 else label('★',302,'156px serif')
 label('나만의 트리 열쇠',413,'bold 58px sans-serif','#fff9eb')
 const size=Math.min(12,Math.floor(524/grid.length)),w=grid.length*size,x=(960-w)/2
 g.fillStyle='#fff';g.fillRect(x,459,w,w)
 g.fillStyle='#001a19'
 grid.forEach((row,j)=>row.forEach((dark,i)=>{if(dark)g.fillRect(x+i*size,459+j*size,size,size)}))
 label(format(code),1040,'bold 44px monospace','#fff')
 label('비공개  ·  다른 사람에게 공유하지 마세요',1113,'bold 34px sans-serif')
 label(location.host+'  /  내 트리 복구하기',1170,'30px sans-serif','#d3e7dd')
 return canvas.toDataURL('image/png')
}
export async function readCard(file){
 if(file.size>12*1024*1024)throw Error('12MB 이하의 이미지를 선택해 주세요.')
 const url=URL.createObjectURL(file)
 try{
  const image=new Image()
  image.src=url
  await image.decode()
  const {decode}=await import('./qr.js')
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  for(const limit of [620,1280]){
   const scale=Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight))
   canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale)
   g.drawImage(image,0,0,canvas.width,canvas.height)
   const code=normalize(decode(g.getImageData(0,0,canvas.width,canvas.height)))
   if(code)return code
   if(scale===1)break
  }
  throw Error()
 }catch{throw Error('열쇠 QR을 읽을 수 없어요. 카드 아래 코드를 직접 입력해 주세요.')}
 finally{URL.revokeObjectURL(url)}
}
