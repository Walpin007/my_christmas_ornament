import assert from 'node:assert/strict'
import {generate,normalize,format} from '../public/recovery.js'
import {matrix,decode} from '../public/qr.js'
assert.equal(normalize('not a key'),'')
for(const size of [3,7,14]){
 const code=generate()
 assert.equal(code.length,25)
 assert.equal(normalize(format(code).toLowerCase()),code)
 const grid=matrix(code),width=grid.length*size
 const data=new Uint8ClampedArray(width*width*4).fill(255)
 for(let i=0;i<width*width;i++){
  if(grid[Math.floor(i/width/size)][Math.floor(i%width/size)])data.fill(0,i*4,i*4+3)
 }
 assert.equal(decode({data,width,height:width}),code)
}
console.log('Private recovery QR round trips passed')
