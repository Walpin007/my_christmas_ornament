import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {position,capacity,growth} from '../public/placement.js'
import {mountFir} from '../public/fir.js'
assert.equal(typeof mountFir,'function')
const slices=readFileSync('public/winter.js','utf8')
let data={revision:1,blocks:[],items:[]},scheduled,interacting=false,draws=0,failedOnce=false
const source=slices.slice(slices.indexOf('let failed=false'),slices.indexOf('const spots='))
const state=new Function('position','capacity','fetch','drawTree','setTimeout','fir',`
 const target='invited',key='test',updateIdentity=()=>{};let treeTitle='',own='',visitors=0;const camera={yaw:0,pan:0,zoom:1}, document={hidden:false,addEventListener(){}},clearTimeout=()=>{},toast=()=>{},set=()=>{}
 let spatial=true,page=0,items=[],mine='',epoch=1,mode='grove'
 const show=n=>{mode=n;epoch++}
 function isMine(v){return v.id===mine}
 ${source}
 return {sync,scheduleSync,items:()=>items,count:()=>totalCount,statusText,mode:n=>{epoch++;mode=n},fail:()=>failed}
`)(position,capacity,async url=>{
 if(failedOnce){failedOnce=false;throw Error('offline')}
 const since=new URL(url,'https://example.test').searchParams.get('since')
 return since===String(data.revision)?new Response(null,{status:204}):Response.json({...data,title:'',own:'',mine:'',count:data.items.length,visitors:0})
},()=>{draws++},(fn,ms)=>{scheduled={fn,ms}},{busy:()=>interacting})
await state.sync(true)
assert.match(state.statusText(),/첫 번째/)
state.scheduleSync()
assert.equal(scheduled.ms,30000)
await scheduled.fn()
assert.equal(scheduled.ms,60000)
await scheduled.fn()
assert.equal(scheduled.ms,120000)
assert.equal(draws,1)
data={revision:2,blocks:[{block:0,n:1}],items:[{slot:0,id:'x',code:7}]}
interacting=true;await state.sync(false);assert.equal(draws,1)
interacting=false;await state.sync(false);assert.equal(draws,2);assert.equal(state.count(),1)
failedOnce=true;await state.sync(false);assert(state.fail());assert.equal(state.items().length,1)
await state.sync(false);assert(!state.fail())
data={revision:3,blocks:[],items:[]}
const pending=state.sync(false);state.mode('detail');await pending
assert.equal(state.count(),1)
state.mode('grove');await state.sync(false);assert.equal(state.count(),0)
console.log('Sync passed. Growth:',[0,1,100,500,1000].map(n=>growth(n)))
