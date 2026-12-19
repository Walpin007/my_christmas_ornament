import api from '../api/tree.js'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
let sent
global.fetch=async(url,options)=>{sent=JSON.parse(options.body).p;return Response.json({ok:true})}
const key=randomUUID()
async function call(body,method='POST'){
 const res={setHeader(){},status(n){this.code=n;return this},json(){return this.code}}
 return api({method,url:'/api/tree',headers:{'content-type':'application/json','x-tree-key':key},body},res)
}
const user={key,code:23,name:'하늘',wish:'행복'}
assert.equal(await call(user),200)
assert.notEqual(sent.owner,key)
assert.equal(sent.guest,false)
for(const diff of [{key:'no'},{code:768},{invite:'no'},{name:''},{wish:'www.example.com'},{wish:'01012345678'}])assert.equal(await call({...user,...diff}),400)
assert.equal(await call({key,remove:true}),200)
assert.equal(sent.op,'remove')
assert.equal(await call(null,'GET'),200)
assert.equal(sent.op,'read')
console.log('API input checks passed')
