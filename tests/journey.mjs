import {readFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('public/winter.js','utf8')
const audio={src:'',plays:[],play(){this.plays.push(this.src)},pause(){this.paused=true}}
const start=new Function('Audio','header','set','toast',src.slice(src.indexOf('const tracks='),src.indexOf('function show('))+'; return sound')(function(){return audio},()=>{},()=>{},assert.fail)
start()
audio.onended()
audio.onended()
assert.deepEqual(audio.plays,['/magic.m4a','/new-york.m4a','/magic.m4a'])
for(const path of audio.plays)assert.ok(statSync('public'+path).size>1000000)
start()
assert.equal(audio.paused,true)
audio.onended()
assert.equal(audio.plays.length,3)
start()
assert.equal(audio.plays[3],'/magic.m4a')
console.log('Playlist rotation, pause and resume passed')
