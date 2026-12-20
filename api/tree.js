import {createHash} from 'node:crypto'
const hash=s=>createHash('sha256').update(s).digest('hex')
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s)
function blocked(s){
 const compact=s.normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}\p{Cf}]/gu,"")
 return /[<>@]|[\p{Cc}\p{Cf}]/u.test(s.replace(/[\r\n\u200d]/g,"")) ||
 /(?:https?|www|카톡|오픈채팅|텔레그램|시발|씨발|개새끼|병신|죽어라|fuck|\d{7})/i.test(compact) ||
 /[a-z0-9-]+\s*\.\s*(?:com|net|org|io|kr|me|ly|co|xyz|app|site)\b/i.test(s) ||
 /(.)\1{9}/u.test(compact)
}
export default async function tree(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const fail=(status,error='invalid')=>res.status(status).json({error})
 const write=req.method==='POST'
 if(!write&&req.method!=='GET')return fail(405)
 if(req.headers['sec-fetch-site']==='cross-site')return fail(403)
 const params=new URL(req.url,'https://local').searchParams
 const input={}
 let key=req.headers['x-tree-key']
 if(write){
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return fail(415)
  if(+req.headers['content-length']>2048)return fail(413)
  let d
  try{d=req.body;if(!d||JSON.stringify(d).length>1500)return fail(400)}catch{return fail(400)}
  key=d.key
  input.op=d.remove===true?'remove':d.op??'put'
  if(!['remove','put','restore','issue','rotate'].includes(input.op))return fail(400)
  if(d.recovery!==undefined||['restore','issue','rotate'].includes(input.op)){
   if(typeof d.recovery!=='string'||!/^[0-9A-HJKMNP-TV-Z]{25}$/.test(d.recovery))return fail(400)
   input.recovery=hash('recovery:v1:'+d.recovery)
  }
  if(input.op==='put'){
   if(typeof d.name!=='string'||typeof d.wish!=='string')return fail(400)
   const name=d.name.normalize('NFKC').trim(),wish=d.wish.normalize('NFKC').trim()
   if(!name||name.length>12||wish.length>70||blocked(name)||blocked(wish)||blocked(name+wish)||
      !Number.isInteger(d.code)||d.code<0||d.code>=768||d.invite&&!uuid(d.invite))return fail(400)
   Object.assign(input,{name,wish,code:d.code,guest:d.consent===true,invite:d.invite||null})
  }
 }else{
  const id=params.get('tree'),anchor=params.get('anchor'),block=Number(params.get('block')||0)
  if(id&&!uuid(id)||anchor&&!uuid(anchor)||!Number.isSafeInteger(block)||block<0||block>1e6)return fail(400)
  Object.assign(input,{op:'read',id:id||null,anchor:anchor||null,block,since:params.get('since')?.slice(0,128)})
 }
 if(!uuid(key))return fail(400)
 input.owner=hash(key)
 if(write)input.network=hash((req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'shared').split(',')[0].trim())
 const {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,TREE_GATE}=process.env
 try{
  const r=await fetch(SUPABASE_URL+'/rest/v1/rpc/wishing_tree',{method:'POST',headers:{apikey:SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:JSON.stringify({gate:TREE_GATE,p:input}),signal:AbortSignal.timeout(12000)})
  if(!r.ok)return fail(503,'storage')
  const data=await r.json()
  if(data.unchanged)return res.status(204).end()
  if(data.error==='slow')res.setHeader('Retry-After',String(data.seconds))
  return res.status(data.error==='slow'?429:data.error==='missing'?404:data.error?409:200).json(data)
 }catch{return fail(503,'offline')}
}
