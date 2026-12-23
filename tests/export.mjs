import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const js=readFileSync('public/winter.js','utf8')
const bind=new Function('navigator',js.slice(js.indexOf('function bindExport('),js.indexOf('function reveal('))+';return bindExport')
const file=new File(['example'],'ornament.png',{type:'image/png'})
function setup(navigator){
 const save={},share={},hint={parentElement:{hidden:true}},link={clicks:0,click(){this.clicks++}}
 const controls={'[data-id="save"]':save,'[data-id="share"]':share,'a':link,'[role="status"]':hint}
 bind(navigator)({querySelector:k=>controls[k]},file,'data:image/png;base64,example','title')
 assert.equal(link.download,file.name)
 assert.ok(link.href.startsWith('data:image/png;'))
 return {save,share,hint,link}
}
let payload
for(const device of [{userAgent:'iPhone'},{userAgent:'iPad'},{platform:'MacIntel',maxTouchPoints:5}]){
 const {save,share,hint,link}=setup({...device,share:p=>payload=p})
 payload=null
 const pending=save.onclick()
 assert.equal(payload.files[0],file)
 await pending
 assert.equal(link.clicks,0)
 assert.match(hint.textContent,/이미지 저장/)
 await share.onclick()
 assert.equal(payload.title,'title')
}
for(const device of [{},{canShare:()=>false,share:assert.fail},{share:async()=>{throw Error('blocked')}}]){
 const {save,hint}=setup({userAgent:'iPhone',...device})
 await save.onclick()
 assert.equal(hint.parentElement.hidden,false)
 assert.match(hint.textContent,/길게/)
}
for(const userAgent of ['Chrome','Android','KAKAOTALK']){
 const {save,hint,link}=setup({userAgent})
 save.onclick()
 assert.equal(link.clicks,1)
 assert.equal(hint.parentElement.hidden,false)
}
console.log('PNG download, iOS photo sharing and unsupported browser fallback passed')
