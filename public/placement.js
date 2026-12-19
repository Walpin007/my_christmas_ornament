// Slot numbers are permanent. Keep these ring definitions stable across art revisions.
const ringSizes=[7,9,11,13,16,19,21,24]
export const capacity=ringSizes.reduce((a,b)=>a+b,0)
const targets=ringSizes.flatMap((n,j)=>Array.from({length:n},(_,k)=>{
 const t=.19+.67*j/7,a=2*Math.PI*(k+(j%2?.5:0))/n,r=(.016+.336*t**.9)*.94
 return {t,a,r,x:r*Math.sin(a),z:r*Math.cos(a)}
}))
// A fixed farthest-first order keeps the early ornaments well separated.
const positions=[targets.splice(40,1)[0]]
while(targets.length){
 const p=positions.at(-1)
 let best=0
 targets.forEach((q,i)=>{
  q.dist=Math.min(q.dist??Infinity,(p.x-q.x)**2+(p.t-q.t)**2+(p.z-q.z)**2)
  if(q.dist>targets[best].dist)best=i
 })
 positions.push(targets.splice(best,1)[0])
}
export const position=slot=>positions[slot%capacity]
export const growth=n=>.64+.36*Math.sqrt(n/(n+45))
