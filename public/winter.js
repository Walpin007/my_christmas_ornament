import {normalize,generate,format,makeCard as makePrivateCard,readCard} from './recovery.js'
import {mountFir} from './fir.js?v=151'
import {position,growth,capacity} from './placement.js?v=130'
import {art,loaded} from './ornament-art.js?v=151'
let fir=null,spatial=true
const camera={yaw:0,zoom:1,pan:0}
const questions=[
['기차가 출발했어요.','창밖은 눈 덮인 숲. 마을까지 두 시간, 어떻게 보낼까요?','창밖을 바라보며 이런저런 생각에 잠긴다','도착하면 어디부터 둘러볼지 계획을 세운다','옆자리 사람과 자연스럽게 이야기를 나눈다','따뜻한 음료를 주문하고 편안하게 눈을 감는다'],
['낯선 마을에 도착했어요.','역 앞에 네 갈래 길이 보입니다. 어디로 향할까요?','사람들의 웃음소리가 들리는 크리스마스 마켓','오래된 책과 소품이 가득한 골동품 가게','마을 전체가 내려다보이는 높은 언덕','벽난로가 피어 있는 조용한 카페'],
['눈길에 장갑 한 짝이 떨어져 있어요.','이미 많은 사람들이 지나가고 있습니다. 나는 어떻게 할까요?','주인이 아직 근처에 있을지 주변을 살펴본다','눈에 잘 띄도록 가까운 난간에 올려둔다','마을 안내소에 가져다준다','같은 길로 돌아올 수도 있으니 그대로 둔다'],
['폭설로 마켓이 문을 닫았어요.','오늘 일정의 절반을 이곳에서 보낼 예정이었는데 말이죠.','아쉽지만 다른 갈 만한 곳을 바로 찾아본다','오히려 잘됐다. 계획에 없던 골목을 탐험한다','다시 열릴지도 모르니 근처에서 기다린다','아쉬운 마음을 달래며 따뜻한 곳에서 쉰다'],
['친구에게 줄 선물을 고르고 있어요.','작은 공방에서 눈에 들어온 네 가지 선물. 가격이 비슷하다면?','친구가 지나가듯 갖고 싶다고 말했던 물건','매일 유용하게 쓸 수 있는 실용적인 물건','세상에 하나뿐인 독특한 수공예품','함께한 추억을 떠올릴 수 있는 물건'],
['옆 사람이 내 작품을 망가뜨렸어요.','실수한 상대는 무척 당황하며 미안해하고 있어요.','우선 괜찮다고 말하며 상대를 안심시킨다','속상하지만 어떻게 고칠지 먼저 살펴본다','속상하다고 솔직히 말하고 함께 다시 만든다','잠시 혼자 마음을 정리한 뒤 다시 작업한다'],
['작품에 작은 흠집이 보여요.','다른 사람은 거의 알아보지 못할 정도예요.','신경 쓰이니 시간이 걸려도 다시 만든다','이 정도면 충분하다. 그대로 가져간다','흠집 덕분에 오히려 특별해진 것 같다','작은 장식을 더해 흠집을 자연스럽게 가린다'],
['“아무도 알아주지 않는 것 같아요.”','열심히 준비했다는 공방 손님이 고민을 털어놓습니다. 나의 첫마디는?','많이 속상하셨겠어요. 정말 고생하셨네요.','무슨 일이 있었는지 더 이야기해 주실래요?','준비한 걸 보여줄 다른 방법을 같이 찾아볼까요?','남들이 몰라줘도 해내신 일은 그대로 남잖아요.'],
['뜻밖의 선물을 받았어요.','공방을 나서는 길, 작은 상자 안에는 손편지도 들어 있어요.','기쁜 마음을 숨기지 않고 크게 표현한다','차분히 인사하고 편지는 혼자 있을 때 읽는다','나도 무언가 해주고 싶어 답례를 생각한다','편지를 몇 번이고 읽으며 오래 간직한다'],
['광장에서 파티 준비가 한창이에요.','일손을 보태기로 했어요. 자연스레 맡게 될 역할은?','일정을 확인하고 사람들에게 역할을 나눠준다','장식과 조명을 배치하며 공간을 꾸민다','음식과 음료를 준비하고 부족한 걸 살핀다','재미있는 게임과 이벤트를 준비한다'],
['파티 분위기가 어딘가 어색해요.','서로 처음 보는 사람이 많아서인지 다들 조용합니다.','먼저 재미있는 이야기를 꺼낸다','가까이 있는 한두 사람에게 말을 건넨다','음악을 바꾸거나 함께 할 활동을 제안한다','자연스레 분위기가 풀리기를 기다린다'],
['두 사람이 다투기 시작했어요.','파티를 준비하다 의견이 갈렸어요. 둘 다 일리가 있어 보입니다.','양쪽이 받아들일 수 있는 절충안을 찾는다','지금 가장 합리적인 의견이 무엇인지 판단한다','우선 두 사람의 감정이 가라앉도록 돕는다','두 의견을 모두 살릴 새로운 방법을 제안한다'],
['한 사람이 혼자 정리하고 있어요.','파티가 끝나가는 밤, 나도 꽤 지쳤습니다.','옆으로 다가가 말없이 함께 정리한다','남은 사람들을 불러 다 같이 빠르게 끝낸다','가장 힘들어 보이는 일부터 대신 해준다','어디까지 도와드리면 좋을지 먼저 물어본다'],
['“오늘 네가 했던 말이 조금 서운했어.”','숙소로 돌아오는 길에 친한 사람에게서 메시지가 왔어요.','무슨 말을 했는지 떠올리며 한동안 마음이 쓰인다','어떤 부분이 서운했는지 바로 물어본다','우선 미안한 마음을 전하고 내 의도도 설명한다','당시 상황을 차분히 정리한 뒤 답장을 보낸다'],
['잠들기 전 올해를 돌아봅니다.','올해 있었던 일 중 가장 오래 마음에 남은 것은?','누군가 내게 건넸던 뜻밖의 따뜻한 말','포기하지 않고 끝내 이루어낸 일','예상하지 못했던 새로운 경험','소중한 사람들과 함께 보낸 평범한 하루'],
['마지막 소원 하나를 남겨주세요.','마을을 떠나기 전, 지금 나에게 가장 필요한 선물은 무엇인가요?','아무것도 걱정하지 않아도 되는 평온한 시간','망설이던 일을 시작할 수 있는 용기','내 마음을 있는 그대로 이해해 주는 사람','반복되는 일상에 찾아올 작은 설렘']]
const scoring=[
'221240222 112202340 324224212 222211120',
'323224213 222240224 212231344 322231110',
'423223302 232312122 102213340 212222110',
'132403343 243433234 202112120 321131110',
'422232110 122202230 232242234 322242010',
'431232102 131402342 334222212 220121122',
'102122340 242402121 242242123 132232334',
'423232002 321222112 132312343 012412332',
'324234212 220220121 332222312 321141110',
'112212440 222231133 322222010 233234314',
'324224313 323222102 133323434 211120110',
'232323210 002402440 422122102 142332344',
'321220010 123314340 332321312 223212131',
'321041112 114322332 434222212 100312330',
'322142112 112412340 242232234 322232010',
'212221120 122322334 323231112 232233224'].map(x=>x.split(' '))
const profiles=['55425','53344','42353','21124','32435','32515','32253','11151','25341','44225','35415','54114']
function score(a){
let v=Array.from({length:9},(_,i)=>a.reduce((t,k,j)=>t+Number(scoring[j][k][i])-scoring[j].reduce((s,x)=>s+Number(x[i]),0)/4,0))
// Normalize correlated indicators using the option covariance matrix.
v=[[0.9737, -0.1007, -0.1133, 0.1459, -0.0432, -0.0036, 0.083, 0.4097, 0.0095], [-0.1007, 0.6766, 0.0106, -0.1692, -0.008, -0.0154, 0.0863, 0.0379, -0.2232], [-0.1133, 0.0106, 0.6148, -0.0583, 0.0077, -0.1898, -0.0323, 0.0068, -0.0434], [0.1459, -0.1692, -0.0583, 0.7213, 0.1266, -0.0112, -0.0737, -0.0194, 0.0184], [-0.0432, -0.008, 0.0077, 0.1266, 0.5722, 0.0621, 0.0469, 0.0853, -0.1419], [-0.0036, -0.0154, -0.1898, -0.0112, 0.0621, 0.581, -0.108, 0.0497, -0.0318], [0.083, 0.0863, -0.0323, -0.0737, 0.0469, -0.108, 0.6409, -0.1463, -0.1117], [0.4097, 0.0379, 0.0068, -0.0194, 0.0853, 0.0497, -0.1463, 0.7078, -0.0607], [0.0095, -0.2232, -0.0434, 0.0184, -0.1419, -0.0318, -0.1117, -0.0607, 0.463]].map(row=>row.reduce((t,n,i)=>t+n*v[i],0))
let dist=profiles.map(p=>[...p].reduce((t,x,i)=>t+(+x-3-v[i])**2,0))
let [e,l,g,b]=v.slice(5).map(x=>x>=0)
return dist.indexOf(Math.min(...dist))*64+((e?0:8)+(l?0:4)+(g===l?0:2)+Number(b))*4+a[15]
}
const materials='털실 펠트 원목 도자기 크리스털 유리 황동 스테인리스 플라스틱 벨벳 종이 밀랍'.split(' '),forms='별 순록 종 진저브레드 선물상자 캔디케인 리본 비둘기 랜턴 초승달 오두막 양초 곰인형 스노우볼 솔방울 눈꽃'.split(' ')
const traits=['한 올씩 실을 엮듯 사소한 말까지 기억해 두었다가 꼭 필요한 순간에 온기를 건네요. 엉킨 마음은 천천히 풀어도 괜찮아요.','보드라운 겉면 안에 촘촘한 결이 있어요. 다정하게 귀 기울이면서도 지켜야 할 선을 잘 알아요.','나이테를 쌓듯 작은 약속을 지켜 신뢰를 만들어요. 낯선 변화에는 충분히 적응할 시간이 필요해요.','매끄러운 유약 아래 섬세한 마음을 품고 있어요. 결정은 단호해도 작은 흠집 하나를 오래 기억하곤 해요.','한 줄기 빛에서 여러 색을 발견해요. 같은 이야기도 여러 각도에서 바라보는 섬세한 감각이 있어요.','빛을 그대로 통과시키는 유리처럼 마음이 표정에 비쳐요. 그 솔직함 덕분에 곁에 있는 사람도 가면을 벗어요.','손때가 묻을수록 깊은 빛을 내요. 함께한 시간이 길어질수록 묵묵한 책임감이 더 돋보여요.','분명한 기준으로 복잡한 일을 정리해요. 감정이 격해지는 순간에도 차분하게 중심을 잡아요.','상황에 맞춰 단숨에 모양을 바꿀 줄 알아요. 필요 없는 절차를 걷어내고 바로 쓸 수 있는 답을 찾아요.','빛의 방향에 따라 결이 달라져요. 말투에 담긴 작은 변화도 금세 알아차리니 혼자 쉴 틈을 챙겨주세요.','한 장의 종이를 접어 새로운 세상을 만들어요. 계획이 틀어져도 그 틈에서 재미있는 가능성을 발견해요.','가까운 사람의 온도에 마음이 사르르 녹아요. 남을 밝히다가 내 몫의 온기까지 다 써버리지는 마세요.']
const roles=['모두가 길을 잃었을 때 북극성처럼 방향을 짚어줘요.','새하얀 눈밭에 첫 발자국을 남겨 일행을 이끌어요.','먼저 인사를 건네 어색한 자리를 편안하게 만들어요.','장난스러운 한마디로 모임에 활기를 불어넣어요.','누구에게 무슨 일이 있었는지 기억하고 챙겨요.','늘 걷던 길에서도 친구와 나눌 재미를 찾아내요.','각자의 노력을 하나로 묶어 일을 마무리해요.','새로운 소식을 물어와 막혔던 일에 실마리를 줘요.','앞에 나서지 않고도 모두의 다음 발걸음을 비춰요.','남들이 잠든 사이 새로운 길을 그려보는 개척자예요.','사람들이 마음 놓고 돌아올 자리를 만들어 둬요.','망설이는 친구가 첫발을 뗄 수 있게 곁을 밝혀요.','곁에 가만히 있어 주는 것만으로 큰 위안을 줘요.','소중한 사람과 추억으로 남을 작은 모험을 즐겨요.','눈에 띄지 않는 준비까지 꼼꼼히 챙겨요.','남들이 지나친 무늬를 발견해 일에 개성을 더해요.']
const charm=['작은 달','황금별','붉은 하트','작은 방울'],notes=['아무 일도 해내지 않아도 좋은 저녁이 찾아오기를.','오랫동안 미뤄온 첫걸음에 용기가 깃들기를.','긴 설명 없이도 마음이 통하는 사람을 만나기를.','늘 걷던 골목에서 뜻밖의 설렘을 마주하기를.']
const info=x=>({m:x>>6,f:x>>2&15,c:x&3,title:materials[x>>6]+' '+forms[x>>2&15]})
const $=s=>document.querySelector(s),root=$('#rootWinter')
const icons={home:'M3 10L12 2L21 10V21H15V14H9V21H3Z',music:'M9 18V5L21 2V15M9 18a3.5 3 0 1 1 0-.1M21 15a3.5 3 0 1 1 0-.1',off:'M3 3L21 21M9 18V10M9 6V5L21 2V15M9 18a3.5 3 0 1 1 0-.1',tree:'M12 2L5 11H8L3 18H21L16 11H19ZM12 18V22',arrow:'M4 12H20M14 6L20 12L14 18',gift:'M3 9H21V13H3ZM5 13V21H19V13M12 21V9C0 7 8 -3 12 9C16 -3 24 7 12 9',back:'M14 5L7 12L14 19',save:'M12 3V16M7 11L12 16L17 11M4 16V21H20V16',share:'M5 10V21H19V10M12 15V2M7 7L12 2L17 7'}
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'
const btn=(id,label,cls='primary')=>'<button '+(id==='back'?'aria-label="이전 질문" ':'')+'data-id="'+id+'" class="'+cls+'">'+label+'</button>'
const mem={},get=k=>{try{return localStorage.getItem(k)??mem[k]}catch{return mem[k]}},set=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,v)}catch{}}
let key=get('token')||crypto.randomUUID();set('token',key)
let mine=get('mine'),result=!get('result')?null:+get('result'),answers=JSON.parse(get('answers')||'[]'),mode='',timer,items=[],page=0,selected,epoch=0,weather
root.innerHTML='<div id="scene"></div><div id="veil"></div><canvas id="flakes"></canvas><header></header><div id="view"></div><div id="toast" hidden role="status"></div>'
function toast(t){let b=$('#toast');b.textContent=t;b.hidden=false;clearTimeout(timer);timer=setTimeout(()=>b.hidden=true,3100)}
function sky(){
 let d=new Date(Date.now()+32400000),h=d.getUTCHours(),a=Math.floor(Date.now()/1800000)%4,day=h>=7&&h<16,sunset=h>=16&&h<19
 weather=(day?'낮':sunset?'노을':h<6?'새벽':'밤')+' · '+['잔눈','맑음','함박눈','안개'][a]
 $('#scene').style.filter=(day?'brightness(1.34) saturate(.85)':sunset?'sepia(.45) brightness(1.15)':h<6?'brightness(1.04)':'brightness(1)')+(a===3?' contrast(.76)':'')
 root.dataset.time=day?'day':sunset?'dusk':h<6?'dawn':'night'
 root.dataset.sky=['snow','clear','flurry','fog'][a]
 let t=$('.tree');if(t)t.style.filter=$('#scene').style.filter
 if($('#weather'))$('#weather').textContent=weather
 return [55,0,155,22][a]
}
let n=sky();setInterval(()=>n=sky(),30000)
let lastSnow=-100,snow=$('#flakes'),ctx=snow.getContext('2d'),dots=Array.from({length:155},()=>[Math.random(),Math.random(),Math.random()*2+.6])
function flake(time){
 if(time-lastSnow<32){requestAnimationFrame(flake);return}
 lastSnow=time
 if(snow.width!==innerWidth||snow.height!==innerHeight){snow.width=innerWidth;snow.height=innerHeight}
ctx.clearRect(0,0,innerWidth,innerHeight)
for(let i=0;i<n;i++){
 const [x,y,r]=dots[i],near=i%13===0
 const px=(x*innerWidth+Math.sin(time/2600+x*50)*12+time*.0027*r)%(innerWidth+16)-8
 const py=(y*innerHeight+time*r*.018)%(innerHeight+16)-8
 ctx.fillStyle=near?'#f2fcff44':'rgba(237,250,255,'+r*.23+')'
 ctx.beginPath();ctx.arc(px,py,near?r*1.68:r*.68,0,7);ctx.fill()
}
requestAnimationFrame(flake)}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(flake)
function header(){
$('header').innerHTML=(mode==='home'?'':'<button data-id="home" aria-label="처음으로">'+icon('home')+'</button>')+'<button data-id="sound" aria-label="음악 켜기 또는 끄기" aria-pressed="'+!!music+'">'+icon(music?'music':'off')+'</button>'
}
const tracks=['/magic.m4a','/new-york.m4a']
const audio=new Audio()
audio.preload='none'
let track=0,playId=0,music=false
async function playTrack(change=false){
 const id=++playId
 if(change||!audio.src)audio.src=tracks[track]
 music=true;header()
 try{await audio.play()}
 catch{
  if(id!==playId)return
  music=false;header()
  toast('음악 버튼을 눌러 다시 재생해 주세요.')
 }
}
audio.onended=()=>{
 if(!music)return
 track=(track+1)%tracks.length
 playTrack(true)
}
function sound(){
 set('sound',music?'off':'on')
 if(!music)return playTrack()
 playId++;music=false;audio.pause();header()
}
function show(name,html){
 const previous=$('#exports a[download]')
 if(previous)setTimeout(()=>URL.revokeObjectURL(previous.href),60000)
 clearTimeout(pollHandle)
 fir?.stop();fir=null
 mode=name;epoch++;header();$('#veil').className=mode==='home'?'':'shade'
 $('#view').innerHTML='<main class="'+name+'">'+(['home','forest','grove'].includes(name)?html:['intro','result'].includes(name)?'<div class="folio">'+html+'</div>':'<section class="panel">'+html+'</section>')+'</main>'
 scrollTo(0,0)
}
function home(){show('home','<section class="hero"><div class="kicker">The Wishing Tree</div><h1>나는 어떤<br><em>오너먼트</em>일까?</h1><p>열여섯 번의 선택으로 만나는 나만의 크리스마스 장식</p>'+btn(answers.length?'quiz':result!==null?'result':'intro',icon('gift')+(answers.length?'이어서 만들기':result!==null?'내 오너먼트 보기':'나의 오너먼트 찾기')+icon('arrow'))+btn('tree',icon('tree')+(visiting()?' 초대받은 트리 보기':' 내 트리 구경하기'),'link')+'<div class="keyLinks">'+(own?btn('openKey','내 트리 열쇠','link'):'')+btn('recover','내 트리 복구하기','link')+'</div></section>')}
function intro(){
 show('intro',`<article class="ticket">
 <div class="railHead"><span>✦</span> THE WISHING TREE <span>✦</span></div>
 <h2>크리스마스 특급열차</h2>
 <img class="express" src="/express.svg" alt="눈 덮인 산과 달빛 아래 달리는 붉은 증기 기관차">
 <div class="route"><div><small>FROM</small>겨울역</div><span>✧ ─── ➤</span><div><small>TO</small>소원 마을</div></div>
 <p>붉은 밀랍을 떼어 내자 기차표 한 장이 나왔어요.<br>“당신의 이야기로 마을의 트리를 완성해 주세요.”</p>
 <div class="stub"><div><small>DATE</small>DEC 24</div><div><small>SEAT</small>12 A</div><div class="barcode" aria-hidden="true"></div></div>
 </article><small>16문항　·　약 2~3분</small>`+btn('quiz','기차에 올라타기 '+icon('arrow'))+(result!==null?btn('result','이전 결과 보기','link'):''))
}
function quiz(old){
 const i=answers.length,q=questions[i],ch=i<4?0:i<9?1:i<13?2:3
 const chapter=['낯선 겨울 마을','크리스마스 공방','크리스마스 파티','눈 내리는 밤'][ch]
 show('quiz',`<div class="row">${btn('back',icon('back'),'circle')}<div><small>CHAPTER 0${ch+1}</small>${chapter}</div><em>${String(i+1).padStart(2,'0')} / 16</em></div>
 <div class="progress"><div style="width:${(i+1)*6.25}%"></div></div>
 <h2>${q[0]}</h2><p>${q[1]}</p><div class="perforation"></div>`+q.slice(2).map((x,k)=>btn('a'+k,'<b>'+('ABCD'[k])+'</b><span>'+x+'</span>','choice '+(old===k?'chosen':''))).join(''))
}
function answer(k){answers.push(k)
if(answers.length===16){result=score(answers);set('result',result);answers=[];show('gift','<div class="kicker">For You</div><h2>당신의 이야기를 모아<br>장식을 완성했어요.</h2><div class="box"><i></i></div>'+btn('result','나의 오너먼트 열어보기 '+icon('gift')))}
else quiz();set('answers',JSON.stringify(answers))}
function paint(q,x){
 const parent=$(q),branch=parent.classList.contains('bauble'),canvas=art(x,branch)
 canvas.className='art';canvas.setAttribute('aria-label',info(x).title)
 if(branch){
  const weight=[3,3.5,5,5.6,4.6,4,6,6.2,3.3,3.8,2.8,4.5][info(x).m]
  canvas.style.animationDuration=weight+'s'
  canvas.style.animationDelay=-(x%29)/7+'s'
  canvas.style.setProperty('--sway',7/weight+'deg')
 }
 parent.append(canvas)
}
const village=new Image()
village.src='/square.webp'
function pngSource(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(reader.error)
  reader.readAsDataURL(file)
 })
}
function bindExport(box,file,title){
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const mobile=apple||/Android|KAKAOTALK|Instagram|FBAN|FBAV/i.test(navigator.userAgent)
 const save=box.querySelector('[data-id="save"]'),share=box.querySelector('[data-id="share"]')
 const download=box.querySelector('a'),hint=box.querySelector('[role="status"]')
 download.href=URL.createObjectURL(file);download.download=file.name
 const fallback=mobile?'위 카드를 길게 눌러 사진에 저장해 주세요. 메뉴가 없으면 아래 PNG 파일을 다운로드해 주세요.':'다운로드 폴더를 확인해 주세요. 저장되지 않으면 카드를 우클릭해 이미지를 저장해 주세요.'
 function explain(text){
  hint.textContent=text
  hint.parentElement.hidden=false
 }
 async function shareFile(forPhotos){
  const payload={files:[file]}
  if(!forPhotos)payload.title=title
  try{
   if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
    if(forPhotos)explain('공유 메뉴에서 ‘이미지 저장’을 선택해 주세요. 위 카드를 길게 눌러 저장할 수도 있어요.')
    await navigator.share(payload)
    return
   }
  }catch(err){if(err.name==='AbortError'&&!forPhotos)return}
  explain(fallback)
 }
 save.onclick=()=>{
  if(apple)return shareFile(true)
  explain(fallback)
  download.click()
 }
 share.onclick=()=>shareFile(false)
 save.disabled=share.disabled=false
}
function reveal(){
 const x=result,{m,f,c,title}=info(x)
 show('result','<div id="portrait" aria-live="polite">카드를 인화하고 있어요…</div><section id="exports" hidden><div class="row">'+btn('save',icon('save')+' 이미지 저장','alt')+btn('share',icon('share')+' 공유하기','alt')+'</div><div class="saveHelp" hidden><div role="status"></div><a class="link">PNG 파일 다운로드</a></div></section>'+btn('hang',icon('tree')+' 트리에 걸기')+btn('again','다시 만들기','link')+btn('tree','트리 구경하기','link'))
 const slot=$('#portrait'),box=$('#exports')
 makeCard(x).then(async file=>{
  if(!slot.isConnected)return
  const img=new Image(),src=await pngSource(file)
  img.alt='나는 '+title+'입니다. '+traits[m]+' '+roles[f]+' '+charm[c]+'에 담긴 소원. '+notes[c]
  img.src=src
  await img.decode()
  if(!slot.isConnected)return
  slot.replaceChildren(img)
  bindExport(box,file,title)
  box.hidden=false
 }).catch(()=>{slot.textContent='카드를 만들지 못했어요. 다시 시도해 주세요.';slot.append(btn('result','다시 시도','link'))})
}
async function makeCard(x){
 await Promise.all([loaded,village.decode().catch(()=>{}),document.fonts.ready])
 const {m,f,c,title}=info(x),el=document.createElement('canvas')
 el.width=1080;el.height=1620
 const g=el.getContext('2d')
 const ink='#103a35',red='#912d27',gold='#ffdf9e'
 const sky=g.createLinearGradient(0,0,0,860)
 sky.addColorStop(0,'#001e23');sky.addColorStop(.5,'#135048');sky.addColorStop(1,'#032320')
 g.fillStyle=sky;g.fillRect(0,0,1080,1620)
 if(village.naturalWidth){
  const w=Math.max(1080,870*village.naturalWidth/village.naturalHeight)
  g.save();g.globalAlpha=.57;g.drawImage(village,(1080-w)/2,0,w,w*village.naturalHeight/village.naturalWidth);g.restore()
  const veil=g.createLinearGradient(0,0,0,860)
  veil.addColorStop(0,'#001e23');veil.addColorStop(.53,'#01282666');veil.addColorStop(1,'#032320')
  g.fillStyle=veil;g.fillRect(0,0,1080,900)
 }
 for(let i=1;i<=116;i++){
  const X=54+i*173%972,Y=145+(i*i*37)%585
  g.fillStyle=i%6?'#fff9':gold
  g.beginPath();g.arc(X,Y,1+i%4,0,7);g.fill()
  if(i%6===0){g.fillRect(X-10,Y-1,20,2);g.fillRect(X-1,Y-15,2,30)}
 }
 const paper=g.createLinearGradient(0,820,0,1620)
 paper.addColorStop(0,'#fff6de');paper.addColorStop(1,'#f5e3bc')
 g.fillStyle=paper;g.fillRect(0,820,1080,800)
 g.lineWidth=3;g.strokeStyle='#ba9157'
 for(const q of [23,37]){g.beginPath();g.roundRect(q,q,1080-2*q,1620-2*q,24);g.stroke()}
 g.fillStyle=gold;g.fillRect(0,814,1080,6)
 const sans='"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif',serif='"AppleMyungjo","Noto Serif CJK KR",serif'
 function txt(text,y,size,color=ink,font=sans,weight=400){
  g.fillStyle=color;g.textAlign='center';g.font=weight+' '+size+'px '+font;g.fillText(text,540,y,950)
 }
 txt('✦    THE  WISHING  TREE    ✦',123,40,gold,'Georgia,serif')
 g.save();g.shadowColor='#001712ce';g.shadowOffsetY=24;g.shadowBlur=40;g.drawImage(art(x),222,154,636,636);g.restore()
 txt('나는 '+title+'입니다.',953,68,ink,serif,700)
 const lines=[]
 let size=43
 do{
  lines.length=0
  g.font=size+'px '+sans
  let line=''
  for(const word of (traits[m]+' '+roles[f]).split(' ')){
   const next=line?line+' '+word:word
   if(g.measureText(next).width>888){lines.push(line);line=word}else line=next
  }
  lines.push(line)
  if(lines.length<=5)break
  size--
 }while(size>=32)
 lines.forEach((line,i)=>txt(line,1167+(i-(lines.length-1)/2)*62,size))
 g.setLineDash([9,10]);g.strokeStyle='#ad804d';g.beginPath();g.moveTo(90,1344);g.lineTo(990,1344);g.stroke()
 txt('✦  '+charm[c]+'에 담긴 소원  ✦',1433,41,red,serif,700)
 txt(notes[c],1516,40,ink)
 const blob=await new Promise(resolve=>el.toBlob(resolve,'image/png'))
 if(!blob)throw Error('PNG')
 return new File([blob],'ornament.png',{type:'image/png'})
}
const inviteParam=new URL(location.href).searchParams.get('tree')||''
let own=get('treeId')||'',parentTree=get('parentTree')||'',target=inviteParam,treeTitle='',consent=get('guestConsent')==='yes',visitors=0,celebrate=false
function updateIdentity(data){
 own=data.own||'';mine=data.mine||data.id||'';parentTree=data.parent||'';consent=!!data.consent
 set('treeId',own);set('mine',mine);set('parentTree',parentTree);set('guestConsent',consent?'yes':'no')
}
function visiting(){return !!target&&target!==own}
function switchTree(id=''){
 const url=new URL(location.href)
 if(id)url.searchParams.set('tree',id);else url.searchParams.delete('tree')
 history.replaceState(null,'',url)
 target=id;revision=null;items=[];blocks=[];block=0;totalCount=0;visitors=0;page=0
 treeTitle='';failed=false;spatial=true
 Object.assign(camera,{yaw:0,zoom:1,pan:0,scale:0})
 return tree()
}
function invitation(){
 if(!own)return
 const url=new URL('/',location.origin)
 url.searchParams.set('tree',own)
 show('invitation','<div class="kicker">The Wishing Tree</div><h2>내 트리로 초대하기</h2><p>이 링크로 처음 장식을 걸면 친구의 장식이 내 트리에도 걸려요. 친구가 초대한 사람의 장식은 내 트리에 올라오지 않아요.</p><label>내 초대 링크<input readonly id="shareUrl"></label>'+btn('shareLink',icon('share')+' 초대 링크 공유')+btn('copyLink','링크 복사','alt')+btn('return','트리로 돌아가기','link'))
 $('#shareUrl').value=url.href
}
async function copyLink(){
 const field=$('#shareUrl')
 try{await navigator.clipboard.writeText(field.value);toast('내 트리 초대 링크를 복사했어요.')}
 catch{field.focus();field.select();toast('선택한 링크를 복사해 주세요.')}
}
async function shareLink(){
 if(!navigator.share)return copyLink()
 try{await navigator.share({title:'나의 크리스마스트리',text:'내 트리에 너의 오너먼트를 걸어 줘!',url:$('#shareUrl').value})}
 catch(err){if(err.name!=='AbortError')await copyLink()}
}
function treeLabel(){
 const title=$('#treeTitle')
 if(title)title.textContent=visiting()?treeTitle+' 님의 트리':'나의 트리'
}
function inviteLine(){
 if(failed)return ''
 if(celebrate&&visiting())return '<div class="joinLine">초대받은 트리에 내 장식을 걸었어요.</div>'
 if(visiting()&&!own)return '<div class="joinLine">초대받았어요! 첫 장식은 이곳과 내 트리에 걸려요.</div>'
 if(visiting())return '<div class="joinLine">구경 중 · 처음 연결한 트리는 그대로 유지돼요.</div>'
 return own?btn('openKey','✦  기록을 지우기 전에 트리 열쇠 저장하기','joinLine'):''
}
function hang(){
 const joined=!!target&&!own
 show('hang','<div class="kicker">Make a Wish</div><h2>트리에 소원 걸기</h2><div id="art"></div><aside id="joining"></aside><label>닉네임<input id="nickname" maxlength="12" placeholder="겨울 여행자"></label><label>나의 소원<textarea maxlength="70" placeholder="올겨울에는… (선택, 70자까지)"></textarea></label><label class="consent"><input type="checkbox" id="guestOK">다른 트리에도 내 장식, 닉네임과 소원을 무작위로 보여주기 (선택)</label><p><small>연결된 트리의 링크를 가진 방문자가 닉네임과 소원을 볼 수 있어요. 개인정보는 적지 마세요. 이 브라우저에서 다시 걸면 기존 장식을 교체합니다.</small></p>'+btn('post','트리에 걸기')+btn('result','돌아가기','link'))
 $('#joining').textContent=joined?treeTitle+' 님과 처음 연결됩니다. 내 장식은 이 트리와 내 트리에 걸리고 연결은 유지돼요.':'내 트리에 장식을 걸어요. 초대 관계는 바뀌지 않아요.'
 $('#guestOK').checked=consent
 const previous=currentEntry()
 if(previous){$('#nickname').value=previous.name;$('textarea').value=previous.wish}
 paint('#art',result)
}
const recoverySlot=()=> 'recovery:'+key
function localCode(){
 let code=normalize(get(recoverySlot())||'')
 if(!code){code=generate();set(recoverySlot(),code)}
 return code
}
async function keyRequest(op,recovery,device=key){
 const r=await fetch('/api/tree',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:device,op,recovery}),signal:AbortSignal.timeout(15000)})
 if(r.status===429)throw Error((r.headers.get('Retry-After')||60)+'초 후에 다시 시도해 주세요.')
 const data=await r.json()
 if(data.error==='stale')return data
 if(data.error==='invalid_key')throw Error('코드가 맞지 않거나 재발급된 열쇠예요.')
 if(!r.ok||!data.own)throw Error('열쇠를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
 return data
}
async function openKey(rotate=false){
 if(rotate&&!confirm('이전 카드와 코드는 더 이상 사용할 수 없어요. 이미 연결된 기기는 유지됩니다. 새 열쇠를 발급할까요?'))return
 show('pending','트리 열쇠를 준비하고 있어요…')
 const e=epoch,device=key,code=rotate?generate():localCode()
 try{
  const data=await keyRequest(rotate?'rotate':'issue',code)
  if(data.error==='stale'){
   if(epoch===e)show('stale','<h2>열쇠가 변경됐어요</h2><p>최근 저장한 카드를 사용하거나 새로 발급받아 주세요.</p>'+btn('rotate','열쇠 재발급')+btn('home','처음으로','link'))
   return
  }
  set('recovery:'+device,code)
  if(epoch!==e)return
  show('keycard','<h2>나만의 트리 열쇠</h2><p>이 카드로 누구나 내 트리를 관리할 수 있어요.<br>친구에게는 초대 링크만 보내 주세요.</p><div id="privateArt"></div><code id="privateCode"></code>'+btn('copyKey','복구 코드 복사','alt')+'<br>'+btn('rotate','열쇠 재발급','link')+btn('myTree','내 트리로','link'))
  $('#privateCode').textContent=format(code)
  $('[data-id="copyKey"]').onclick=async()=>{try{await navigator.clipboard.writeText(format(code));toast('복구 코드를 복사했어요.')}catch{toast('코드를 길게 눌러 복사해 주세요.')}}
  const box=$('#privateArt')
  box.textContent='카드를 그리고 있어요…'
  try{
   await loaded
   const src=await makePrivateCard(code,data.code==null?null:art(data.code))
   if(!box.isConnected)return
   box.innerHTML='<img alt="비공개 복구 카드"><a download="wishing-tree-private.png" class="primary">열쇠 이미지 저장</a><small>아이폰에서는 이미지를 길게 눌러 사진에 저장할 수 있어요.</small>'
   box.querySelector('img').src=box.querySelector('a').href=src
  }catch{box.textContent='카드를 만들지 못했어요. 아래 코드를 따로 보관해 주세요.'}
 }catch(err){if(e===epoch){home();toast(err.message)}}
}
function recoveryForm(){
 show('recover','<h2>내 트리 복구하기</h2><p>저장한 열쇠 이미지를 선택하거나<br>카드에 적힌 코드를 입력해 주세요.</p>'+btn('pick','열쇠 이미지 불러오기','alt')+'<input id="photo" type="file" accept="image/*" hidden><p><small>이미지는 이 기기에서만 읽어요.</small></p><input aria-label="복구 코드" id="secret" placeholder="복구 코드 25자리" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="50">'+btn('restore','트리 복구하기')+btn('home','취소','link'))
 const input=$('#secret'),file=$('#photo')
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return
  file.value='';input.value=''
  try{input.value=format(await readCard(f));if(input.isConnected)toast('열쇠를 읽었어요. 복구 버튼을 눌러 주세요.')}
  catch(err){if(input.isConnected)toast(err.message)}
 }
}
async function restore(){
 const code=normalize($('#secret').value)
 if(!code)return toast('복구 코드 25자리를 확인해 주세요.')
 if((own||answers.length||result!==null)&&!confirm('이 기기의 트리와 설문 결과가 전환됩니다. 기존 트리 열쇠를 별도로 저장하셨나요?'))return
 const device=crypto.randomUUID(),e=epoch,b=$('[data-id="restore"]')
 b.disabled=true
 try{
  await loaded
  const data=await keyRequest('restore',code,device)
  if(e!==epoch)return
  key=device;set('token',key);set(recoverySlot(),code);updateIdentity(data)
  answers=[];set('answers','[]');result=data.code??null;set('result',result??'')
  celebrate=false
  await switchTree()
  toast('내 트리를 복구했어요.')
 }catch(err){b.disabled=false;if(e===epoch)toast(err.message)}
}
async function post(remove){
 const body=remove?{key,remove}:{key,recovery:localCode(),invite:own?'':target,consent:$('#guestOK').checked,name:$('#nickname').value.trim()||'겨울 여행자',wish:$('textarea').value.trim(),code:result},e=epoch
 let b=$('[data-id="'+(remove?'remove':'post')+'"]');b.disabled=true
 try{
 let r=await fetch('/api/tree',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(r.status===429)throw Error((r.headers.get('Retry-After')||10)+'초 후에 다시 시도해 주세요.')
 if(!r.ok)throw Error(r.status===400?'닉네임과 소원에서 연락처나 부적절한 표현을 확인해 주세요.':'저장하지 못했어요. 다시 시도해 주세요.')
 const saved=await r.json();updateIdentity(saved)
 if(e===epoch){
  celebrate=!!saved.joined
  await switchTree(celebrate?saved.parent:'')
  if(celebrate){
   const shown=epoch
   setTimeout(()=>{if(epoch===shown&&mode==='grove'){celebrate=false;switchTree('');toast('내 트리가 생겼어요. 친구를 초대해 보세요!')}},2800)
  }else toast(remove?'장식을 내렸어요.':'내 트리에 장식을 걸었어요!')
 }
 }catch(err){b.disabled=false;toast(err.message)}
}
let failed=false,delay=30000,revision=null,blocks=[],block=0,totalCount=0,pollHandle
function currentEntry(){return items.find(isMine)}
function focusSlot(v){
 if(!v)return
 page=Math.floor((v.slot%capacity)/12)
 camera.yaw=-position(v.slot).a;camera.zoom=1;camera.pan=0
}
function scheduleSync(){
 clearTimeout(pollHandle)
 if((mode==='forest'||mode==='grove')&&!document.hidden&&(failed||target||own))
  pollHandle=setTimeout(()=>sync(false),delay)
}
document.addEventListener('visibilitychange',()=>{
 clearTimeout(pollHandle)
 if(!document.hidden&&(mode==='forest'||mode==='grove'))sync(false)
})
let requestId=0
async function sync(force,anchor=''){
 if(!force&&fir?.busy()){scheduleSync();return}
 const ticket=++requestId,e=epoch
 const params=new URLSearchParams({view:'live',block:String(block)})
 if(target)params.set('tree',target)
 if(anchor)params.set('anchor',anchor)
 if(!force&&revision!==null)params.set('since',String(revision))
 const controller=new AbortController(),id=setTimeout(()=>controller.abort(),9000)
 try{
  const r=await fetch('/api/tree?'+params,{cache:'no-store',signal:controller.signal,headers:{'x-tree-key':key}})
  if((r.status===404||r.status===400)&&target&&ticket===requestId&&e===epoch){
   show('missing','<h2>초대 링크를 확인해 주세요</h2><p>트리를 찾을 수 없어요.</p>'+btn('myTree','내 트리로 가기'));return
  }
  if(!r.ok)throw Error()
  const data=r.status===204?null:await r.json()
  if(ticket!==requestId||e!==epoch)return
  if(!force&&fir?.busy()){scheduleSync();return}
  if(!data&&!failed){delay=Math.min(120000,delay*2);scheduleSync();return}
  if(data){
   if(!Array.isArray(data.items)||!Array.isArray(data.blocks))throw Error()
   const changed=revision!==null&&revision!==data.revision
   const same=!force&&!failed&&own===data.own&&mine===data.mine&&treeTitle===data.title&&visitors===data.visitors&&JSON.stringify(items)===JSON.stringify(data.items)&&JSON.stringify(blocks)===JSON.stringify(data.blocks)
   revision=data.revision;blocks=data.blocks;items=data.items
   updateIdentity(data);visitors=data.visitors;totalCount=data.count;treeTitle=data.title
   block=items.length?Math.floor(items[0].slot/capacity):0
   if(anchor){
    const v=items.find(x=>x.id===anchor)
    if(v)focusSlot(v)

   }
   if(same){delay=Math.min(120000,delay*2);scheduleSync();return}
   if(!force&&changed)toast('트리에 바뀐 장식을 반영했어요.')
  }
  failed=false;delay=30000
 }catch{
  if(ticket!==requestId||e!==epoch)return
  delay=failed?Math.min(120000,delay*2):30000
  if(failed&&!force){scheduleSync();return}
  failed=true;revision=null
  block=items.length?Math.floor(items[0].slot/capacity):0
 }finally{clearTimeout(id)}
 drawTree()
}
async function tree(){
 const fresh=mode!=='forest'&&mode!=='grove'
 if(fresh){
  spatial=true;page=0;block=0
  Object.assign(camera,{yaw:0,zoom:1,pan:0})
 }
 show('pending','트리에 불을 켜고 있어요…')
 await sync(true,fresh?mine:'')
}
function changeBlock(by){
 const index=blocks.findIndex(b=>b.block===block)
 block=blocks[(index+by+blocks.length)%blocks.length].block
 page=0;camera.yaw=0;camera.pan=0;camera.zoom=1
 show('pending','다른 가지로 이동 중…');sync(true)
}
function sections(){
 return blocks.length<2?'':'<div class="zones">'+btn('priorBlock','‹ 이전','')+'<small>구역 '+(block+1)+' · '+items.length+'개</small>'+btn('nextBlock','다음 ›','')+'</div>'
}
function statusText(){
 if(failed)return items.length?'동기화 지연 · 이전 장식 표시 중':'연결 지연 · 다시 시도 중'
 if(!totalCount)return '첫 번째 소원을 트리에 걸어 보세요.'
 return '연결 '+totalCount.toLocaleString('ko-KR')+'개'+(visitors?' · 깜짝 손님 '+visitors+'개':'')
}
function navigation(){
 const launch=answers.length?'quiz':result!==null?'result':'intro'
 let controls=''
 if(visiting()){
  controls=own?btn('myTree',celebrate?'내 트리 확인하기':'내 트리로','mainAct'):btn(launch,result!==null?'내 장식 걸기':'오너먼트 만들기','mainAct')
 }else if(own){
  controls=btn('invite',icon('share')+' 친구 초대','mainAct')+btn('openKey','내 열쇠','')+(parentTree?btn('parent','초대자 트리',''):'')
 }else controls=btn(launch,'첫 장식 만들기','mainAct')
 return controls+(items.length?btn('random','랜덤 방문',''):'')+(!visiting()&&mine?btn('find','내 장식',''):'')+(failed?btn('tree','재시도',''):'')+(!visiting()&&own?btn(launch,result!==null?'결과 보기':'만들기',''):'')
}
function visit(){
 const pool=items.filter(x=>x!==selected)
 const v=pool.length?pool[Math.floor(Math.random()*pool.length)]:items[0]
 if(v){focusSlot(v);detail(v)}
}
const spots=[[50,39],[34,51],[69,50],[54,68],[22,72],[80,71],[53,23],[39,32],[66,35],[51,54],[37,65],[68,64]]
function isMine(v){
 return typeof mine==='string' && mine.length>0 && v.id===mine
}
const lamps=[[52.1,7.9],[47,17],[56,22],[42,25],[59,29],[36,31],[63,34],[46,39],[32,42],[69,40],[56,45],[37,49],[66,48],[30,55],[46,58],[62,59],[37,60],[22,62],[72,66],[78,70],[36,75],[46,78],[65,77]].map(([x,y],i)=>'<i aria-hidden="true" class="bulb" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+(i*1.19%4)+'s"></i>').join('')
function drawTree(){
 if(spatial)drawGrove()
 else drawFlat()
 treeLabel();scheduleSync()
}
function drawFlat(){
 const pages=[...new Set(items.map(v=>Math.floor((v.slot%capacity)/12)))]
 if(!pages.includes(page))page=pages[0]??0
 const slice=items.filter(v=>Math.floor((v.slot%capacity)/12)===page)
 const buttons=slice.map(v=>{
  const [x,y]=spots[v.slot%12]
  return '<button class="bauble '+(isMine(v)?'mine':'')+'" id="orn'+v.slot+'" aria-label="'+info(v.code).title+'" data-id="o'+v.slot+'" style="left:'+x+'%;top:'+y+'%"></button>'
 }).join('')
 const pager=pages.length>1?btn('prev','‹','')+(pages.indexOf(page)+1)+'/'+pages.length+btn('next','›',''):''
 show('forest','<div class="caption"><b id="treeTitle"></b> <button class="switch3" data-id="three">3D로 보기 ↗</button><small id="weather"></small><small>'+statusText()+'</small>'+sections()+'</div><div class="tree">'+lamps+buttons+'</div><div class="tools">'+pager+navigation()+'</div>')
 slice.forEach(v=>paint('#orn'+v.slot,v.code));sky()
}
function flip(by){
 const pages=[...new Set(items.map(v=>Math.floor((v.slot%capacity)/12)))]
 page=pages[(pages.indexOf(page)+by+pages.length)%pages.length];drawTree()
}
function drawGrove(){
 const size=Math.round(100*growth(totalCount)/growth(0))
 show('grove','<div class="groveHead">'+btn('two','‹ 2D 트리','alt')+'<div><b id="treeTitle"></b><small id="weather"></small></div></div>'+
 '<div class="stage"><canvas id="orbit" tabindex="0" aria-label="3D 트리. 좌우로 돌리고 위아래 화살표로 확대하거나 축소하세요."></canvas><div class="zoom">'+btn('plus','＋','circle')+btn('resetView','100%','zoomText')+btn('minus','−','circle')+'</div></div>'+
 '<section class="growth">'+inviteLine()+'<small>'+statusText()+(totalCount?'　✦　처음보다 '+(size-100)+'% 성장':'')+'</small>'+sections()+
 '<div class="help">좌우로 돌리기 · 두 손가락으로 확대'+(items.length?' · 장식 누르기':'')+'</div>'+
 '<div class="bottom">'+navigation()+'</div></section>')
 sky()
 fir=mountFir({el:$('#orbit'),state:camera,list:items,count:totalCount,isMine,makeArt:x=>art(x,true),open:detail,onZoom:z=>$('.zoomText').textContent=Math.round(z*100)+'%'})
}
function detail(v){
 selected=v;const {m,f,c,title}=info(v.code)
 show('detail','<small>'+(v.visitor?'오늘의 깜짝 손님':isMine(v)?'내 장식':'함께 걸린 장식')+'</small><div id="art"></div><h2></h2><em>'+title+' · '+charm[c]+'</em><aside style="overflow-wrap:anywhere"></aside><p>'+traits[m]+' '+roles[f]+'</p>'+btn('return','트리로 돌아가기')+(items.length>1?btn('random','다른 장식 구경하기','link'):'')+(isMine(v)?btn('confirm','내 장식 내리기','link'):''))
 $('h2').textContent=v.name+' 님';$('aside').textContent=v.wish||notes[c];paint('#art',v.code)
}

const actions={
 openKey:()=>openKey(),rotate:()=>openKey(true),recover:recoveryForm,pick:()=>$('#photo').click(),restore,
 invite:invitation,shareLink,copyLink,myTree:()=>{celebrate=false;switchTree()},parent:()=>switchTree(parentTree),
 three:()=>{spatial=true;drawTree()},two:()=>{spatial=false;drawTree()},
 plus:()=>fir.zoom(camera.zoom+.35),minus:()=>fir.zoom(camera.zoom-.35),
 resetView:()=>{camera.yaw=0;fir.zoom(1)},home,intro,quiz:()=>quiz(),again:intro,back:()=>{if(!answers.length)return intro();let old=answers.pop();set('answers',JSON.stringify(answers));quiz(old)},result:reveal,sound,hang,tree,post:()=>post(false),confirm:()=>show('confirm','<h2>장식을 내릴까요?</h2><p>트리에서 닉네임과 소원이 삭제됩니다. 내 결과는 남아요.</p>'+btn('remove','내리기')+btn('return','취소','link')),remove:()=>post(true),return:drawTree,prev:()=>flip(-1),next:()=>flip(1),
 priorBlock:()=>changeBlock(-1),nextBlock:()=>changeBlock(1),
 find:async()=>{if(!currentEntry())await sync(true,mine);const v=currentEntry();if(v&&['forest','grove'].includes(mode)){focusSlot(v);detail(v)}else if(!v)toast('내 장식을 찾지 못했어요.')},
 random:visit}
root.onclick=async e=>{
 let b=e.target.closest('button');if(!b)return
 const id=b.dataset.id
 if(!audio.src&&get('sound')!=='off'&&['intro','quiz','tree','myTree','result','again','random','two','three','invite','find','plus','minus'].includes(id))playTrack()
 if(/^a\d$/.test(id))return answer(+id[1])
 if(['result','tree','myTree'].includes(id)){try{await loaded}catch{return toast('재질을 불러오지 못했습니다. 페이지를 새로고침해 주세요.')}}
 if(/^o\d+$/.test(id))return detail(items.find(v=>v.slot===Number(id.slice(1))))
 actions[id]?.()
}
if(inviteParam){
 show('pending','초대장을 열고 있어요…')
 loaded.then(()=>{if(mode==='pending')tree()}).catch(()=>{home();toast('장식 로딩에 실패했어요. 다시 열어 주세요.')})
}else home()
