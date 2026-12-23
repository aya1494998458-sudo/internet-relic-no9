const $=s=>document.querySelector(s)
const pages={home:'首页',sea:'赛博漂流瓶',capsule:'时间胶囊',birthday:'生日档案',collection:'我的收藏馆',works:'作品陈列室',diary:'拾荒日记',history:'网站历史',guestbook:'访客留言'}
const symbols={capsule:'clock',birthday:'heart',collection:'star',works:'game',diary:'book',history:'pc'}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const dots=s=>s.replaceAll('-','.')
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const pick=a=>a[Math.floor(Math.random()*a.length)]
const link=(url,label,download=false)=>url && !/^\s*(javascript|data|vbscript):/i.test(url)?`<a class="btn" href="${esc(url)}" ${download?'download':'target="_blank" rel="noopener noreferrer"'}>${label}</a>`:''
let data,all,tracks
const modal=$('dialog'),audio=$('#audio')
function show(html){$('#detail').innerHTML=html;modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{if(e.target===modal)modal.close()}
function panel(title,sym,content,cls=''){
 return `<section class="panel ${cls}"><h2>${icon(sym)}${title}<span aria-hidden="true">─　□　×</span></h2><div class="inside">${content}</div></section>`
}
function age(){
 const el=$('#age')
 if(el)el.textContent=Math.max(0,(Date.parse(today())-Date.parse(data.profile.since))/86400000)
}
setInterval(age,30000)
function rows(list){
 return list.map(x=>`<button class="row" data-index="${all.indexOf(x)}"><time>${dots(x.date)}</time><small class="${x.kind}">${({collection:'收藏馆',history:'网站历史',works:'作品'}[x.kind]||pages[x.kind])}</small><span>${esc(x.title)}</span><b>›</b></button>`).join('')||'<p>还没有留下记录。</p>'
}
// 坐标以原画中 (1610,250) 右下方的二倍像素为基准。
// 沿曲线分段采样，再从发根向发梢依次转动，保留卷曲的弧度。
function breeze(hero){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=document.createElement('canvas')
 canvas.width=376;canvas.height=280
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;pointer-events:none;z-index:-1;image-rendering:pixelated'
 hero.append(canvas)
 const ctx=canvas.getContext('2d')
 const locks=[]
 function lock(width,phase,...points){
  const steps=[]
  let [x,y]=points
  for(let i=2;i<points.length;i+=6){
   const [a,b,c,d,e,f]=points.slice(i,i+6),x0=x,y0=y
   for(let j=1;j<=36;j++){
    const t=j/36,q=1-t
    const nx=x0*q**3+3*a*q*q*t+3*c*q*t*t+e*t**3
    const ny=y0*q**3+3*b*q*q*t+3*d*q*t*t+f*t**3
    steps.push([nx-x,ny-y]);x=nx;y=ny
   }
  }
  locks.push({width,phase,points,steps})
 }
 // 上层细发、中部发束和下层卷发，迎风的一侧有淡紫色反光。
 lock(5,.8,241,153,357,240,458,101,569,190,593,209,610,198,616,188)
 lock(16,.1,212,191,356,243,444,136,549,221,602,264,565,320,536,308)
 lock(4,.45,286,204,405,232,526,134,590,250,604,280,588,300,577,303)
 lock(24,1.3,215,238,364,283,448,209,531,311,559,346,532,392,508,390)
 lock(6,1.55,305,260,472,269,462,348,556,345,592,344,597,323,597,314)
 lock(30,2,182,277,305,307,401,239,479,351,520,410,463,446,441,438)
 lock(12,2.5,222,290,352,317,421,324,416,412,415,461,372,484,353,467)
 lock(4,2.85,212,302,326,322,402,394,345,464,325,490,298,493,293,481)
 let frame=0,last=-100,visible=false
 function draw(ms){
  frame=requestAnimationFrame(draw)
  if(ms-last<40)return
  last=ms
  const t=ms*.001
  const gust=.55+.24*Math.sin(t*1.17)+.17*Math.sin(t*.68+.5)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const {width,phase,points,steps} of locks){
   let [x,y]=points
   const top=[],bottom=[]
   for(let i=0;i<steps.length;i++){
    const u=i/steps.length,[dx,dy]=steps[i]
    const bend=u*(gust*(.47*Math.sin(t*2.26-4*u-phase)+.12*Math.sin(t*4.1-6*u-phase))-.14)
    const vx=dx*Math.cos(bend)-dy*Math.sin(bend),vy=dy*Math.cos(bend)+dx*Math.sin(bend)
    x+=vx;y+=vy
    const w=.62*width*Math.sin(Math.PI*u)**.68*(1-.65*u)/Math.hypot(vx,vy)
    top.push([(x+vy*w)/2,(y-vx*w)/2])
    bottom.push([(x-vy*w)/2,(y+vx*w)/2])
   }
   ctx.beginPath()
   for(const p of top)ctx.lineTo(...p)
   for(const p of bottom.reverse())ctx.lineTo(...p)
   ctx.closePath();ctx.fillStyle='#100838';ctx.fill()
   ctx.beginPath()
   for(let i=3;i<top.length-4;i++){
    const [a,b]=top[i],[c,d]=bottom[bottom.length-1-i]
    ctx.lineTo(.82*a+.18*c,.82*b+.18*d)
   }
   ctx.strokeStyle=width>8?'#30186a':'#241251';ctx.lineWidth=width>8?1:.5;ctx.stroke()
   if(width>8){
    ctx.beginPath()
    for(let i=10;i<top.length-10;i++){
     const [a,b]=top[i],[c,d]=bottom[bottom.length-1-i]
     ctx.lineTo(.42*a+.58*c,.42*b+.58*d)
    }
    ctx.strokeStyle='#221152';ctx.lineWidth=1;ctx.stroke()
   }
  }
 }
 function layout(){
  // 与背景 cover 和窄屏裁切共用同一套定位参数。
  const style=getComputedStyle(hero),w=hero.clientWidth,h=hero.clientHeight
  const pos=style.backgroundPosition.split(',').pop().trim().split(' ').map(parseFloat)
  const size=style.backgroundSize.split(',').pop().trim()
  const scale=size==='cover'?Math.max(w/2172,h/724):parseFloat(size.split(' ')[1])/724
  canvas.style.left=((w-2172*scale)*pos[0]/100+1610*scale)+'px'
  canvas.style.top=((h-724*scale)*pos[1]/100+250*scale)+'px'
  canvas.style.width=canvas.width*scale+'px'
  canvas.style.height=canvas.height*scale+'px'
 }
 function toggle(){
  cancelAnimationFrame(frame)
  canvas.hidden=reduced.matches
  if(visible&&!reduced.matches)frame=requestAnimationFrame(draw)
 }
 const resize=new ResizeObserver(layout)
 const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;toggle()})
 resize.observe(hero);viewport.observe(hero)
 reduced.addEventListener('change',toggle)
 return ()=>{resize.disconnect();viewport.disconnect();cancelAnimationFrame(frame);reduced.removeEventListener('change',toggle)}
}
let stopBreeze
function home(){
 const p=data.profile
 return `<div class="hero"><div class="wrap">
 <div class="eyebrow">✦　WELCOME TO MY WORLD　✦</div>
 <h1>互联网遗迹 <button id="nine">No.⑨</button></h1>
 <div class="welcome">${esc(p.welcome)} <span>♡</span></div>
 <div class="dates">${icon('calendar',18)} 建立于 ${dots(p.since)} <em></em> ${icon('heart',17)} 已存在 <strong id="age"></strong> 天</div>
 </div></div>
 <div class="wrap grid">
 ${p.greeting?.trim()?panel('致偶然路过的你','mail',`<p>${esc(p.greeting)}</p><div class="stamp" aria-hidden="true">${icon('star',34)}<br>No.⑨</div>`,'greeting'):''}
 ${panel('关于我','heart',`<button id="avatar" aria-label="摸摸头像">${p.avatar?`<img src="${esc(p.avatar)}" alt="头像">`:icon('cat',72)}</button><h3>${esc(p.name)} <i>✦</i></h3><p>${esc(p.bio)}</p>`,'about')}
 ${panel('最近更新','folder',rows(all.slice(0,5))+'<button id="more">查看全部更新 →</button>','updates')}
 ${panel('时光机','clock',`<button class="jump" id="random">${icon('dice',26)}随机一篇日记</button><button class="jump" id="onDay">${icon('calendar',25)}历史上的今天</button><button class="jump" id="letter">${icon('mail',26)}十年后的信</button>`,'machine')}
 <a href="#guestbook" class="guestLink">${icon('chat',28)}<span>访客留言簿</span>翻阅留言，或写下你来过的痕迹　→</a>
 </div>`
}
// 旧馆长室和云端可能为同一份留言分配过不同编号和时区日期。
// 每条云端记录最多对应一条本地副本，保留来源数据不变。
function joinThreads(local,live){
 const remaining=local.slice()
 for(const item of live){
  let i=remaining.findIndex(m=>m.id===item.id)
  if(i<0)i=remaining.findIndex(m=>m.name===item.name&&m.text===item.text&&m.reply?.text===item.reply?.text&&Math.abs(Date.parse(m.date)-Date.parse(item.date))<=86400000)
  if(i>=0)remaining.splice(i,1)
 }
 return [...live,...remaining].sort((a,b)=>b.date.localeCompare(a.date))
}
function guestPage(){
 const online=!window.snapshot&&(office.endpoint||data.profile.guestEndpoint)
 $('#main').innerHTML=`<div class="wrap page visitors">
 <div class="guestIntro"><div class="eyebrow">✦　GUEST BOOK　✦</div>
 <h1>访客留言簿</h1><p>你好，路过的旅人。愿你在这里，留下今天的一个小小坐标。</p></div>
 ${panel('写下留言','mail',`<p>${online?'留言由馆长审核后公开，可能长期保存。请勿填写真实姓名、地址或电话。':'本地演示 · 只保存在当前浏览器，站长和其他访客收不到。'}</p>
 <form id="guest"><input aria-label="昵称" placeholder="昵称（可匿名）" maxlength="18"><textarea aria-label="留言" required maxlength="300" rows="3" placeholder="在这里留下一句话吧…"></textarea><button class="btn">${online?'提交审核':'留下足迹'}</button></form><p id="receipt" role="status"></p>`,'board')}
 ${panel('旅人的足迹','chat','<div id="notes" aria-live="polite"></div>','board footprints')}
 </div>`
 guestbook()
}
// 留言及回复按同一条记录展示，正文只作为纯文本插入。
function guestbook(){
 const key=location.pathname+'museum-guest-v1'
 const form=$('#guest'),notes=$('#notes')
 // 公开数据只有馆长审核后的纯文本，待审记录不会从接收接口返回。
 const profile=data.profile
 function drawThreads(rows){
 const fragment=document.createDocumentFragment()
 for(const x of rows){
  const thread=document.createElement('div')
  thread.className='guestThread'
  function append(container,tag,text){
   const el=document.createElement(tag)
   el.textContent=text
   container.append(el)
  }
  append(thread,'b',x.name)
  append(thread,'time',x.date)
  append(thread,'p',x.text)
  if(x.reply){
   const reply=document.createElement('div')
   reply.className='ownerReply'
   append(reply,'b','↳ 馆长回复')
   append(reply,'time',x.reply.date)
   append(reply,'p',x.reply.text)
   thread.append(reply)
  }
  fragment.append(thread)
 }
 notes.replaceChildren(fragment)
 }
 const local=profile.guestMessages||[]
 drawThreads(local)
 if(office.endpoint&&!window.snapshot)return postBoard(form,drawThreads)
 if(profile.guestEndpoint&&!window.snapshot){
  // 仅进入留言页时读取。
  const more=document.createElement('button')
  more.className='btn'
  notes.after(more)
  more.onclick=async()=>{
   if(more.disabled)return
   more.disabled=true;more.textContent='正在翻阅…'
   try{
    const res=await fetch(profile.guestEndpoint+'/published',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error()
    const {rows}=await res.json()
    drawThreads(joinThreads(local,rows))
    if(!notes.children.length)notes.textContent='还没有公开留言。'
    more.remove()
   }catch{
    more.textContent='暂时无法读取，点此重试'
    more.disabled=false
   }
  }
  more.click()
  const receipt=$('#receipt')
  if(location.hostname==='127.0.0.1'||location.hostname==='localhost'||location.protocol==='file:'){
   receipt.textContent='本地预览不会发送留言。'
   form.hidden=true
   return
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   const name=form[0].value.trim()||'过客',text=form[1].value.trim()
   if(!text||form[2].disabled)return
   form[2].disabled=true;receipt.textContent='正在提交…'
   try{
    const response=await fetch(profile.guestEndpoint+'/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,text}),credentials:'omit',signal:AbortSignal.timeout(15000)})
    if(response.status===201){form.reset();receipt.textContent='留言已收到，等待馆长审核。'}
    else receipt.textContent=response.status===429?'留言太快了，请稍后再试。':'未能提交，文字已保留，请稍后再试。'
   }catch{receipt.textContent='无法确认是否收到，文字已保留，请稍后再试。'}
   finally{form[2].disabled=false}
  }
  return
 }
 const demo=document.createElement('div')
 notes.append(demo)
 try{
 let list=JSON.parse(localStorage.getItem(key)||'[]')
 function paint(){demo.replaceChildren();for(const x of list){
 const p=document.createElement('p');p.textContent=x.date+'　'+x.name+'　'+x.text;demo.append(p)
 }}
 paint()
 form.onsubmit=e=>{
 e.preventDefault()
 if(!form[1].value.trim())return
 const next=[{name:form[0].value.trim()||'过客',text:form[1].value.trim(),date:today()},...list]
 try{localStorage.setItem(key,JSON.stringify(next));list=next;form.reset();paint()}catch{show('本地存储不可用，留言未保存。')}
 }
 }catch{demo.textContent='本地存储不可用。';form.hidden=true}
}
function entry(x){
 return `<article><time>${dots(x.date)}　${esc(x.category||pages[x.kind])} ${x.age!=null?' · '+esc(x.age)+' 岁':''}</time>
 <h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>
 ${(x.images||(x.image?[x.image]:[])).map(src=>`<a href="${esc(src)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(src)}" alt="${esc(x.title)}"></a>`).join('')}
 ${Object.entries(x.fields||{}).map(([k,v])=>`<p><strong>${esc(k)}</strong>　${esc(v)}</p>`).join('')}
 ${x.audio?`<button class="btn" data-track="${esc(x.audio)}">♫ 播放 / 暂停</button>`:''}
 ${x.video?`<video controls preload="none" src="${esc(x.video)}"></video>`:''}
 ${link(x.url,x.kind==='history'?'访问历史版本 ↗':'原始链接 ↗')}
 ${(x.versions||[]).map(v=>`<p>${esc(v.name)}　${esc(v.notes)}</p>${link(v.play,'开始游戏 ↗')} ${link(v.download,'下载作品 ↓',true)}`).join('')}
 </article>`
}
function render(){
 stopBreeze?.();stopBreeze=null;stopSea?.();stopSea=null
 modal.close();toggleMenu(false)
 const [,key,year]=location.hash.split(/[#/]/)
 const id=Object.hasOwn(pages,key)?key:'home'
 $('#nav').innerHTML=Object.entries(pages).map(([k,name])=>`<a href="#${k}" ${id===k?'aria-current="page"':''}>${name}</a>`).join('')
 document.title=(id==='home'?'':pages[id]+' · ')+'互联网遗迹 No.⑨'
 if(id==='guestbook'){guestPage()}else if(id==='sea'){seaPage()}else if(id==='home'){
 $('#main').innerHTML=home();age()
 stopBreeze=breeze($('.hero'))
 $('#avatar').onclick=()=>show(icon('cat',68)+'<p>喵！你找到了屋顶上的第九颗星。</p>')
 $('#nine').onclick=()=>show(icon('star',40)+'<p>不要用现在的审美，抹去过去的自己。</p>')
 $('#more').onclick=()=>show('<h3>全部更新</h3>'+rows(all))
 $('#random').onclick=()=>{
 const list=all.filter(x=>['capsule','diary'].includes(x.kind)&&x.date<=today())
 show(list.length?entry(pick(list)):'还没有过去的日记。')
 }
 $('#onDay').onclick=()=>show('<h3>历史上的今天 · '+today().slice(5)+'</h3>'+rows(all.filter(x=>x.date<today()&&x.date.slice(5)===today().slice(5))))
 $('#letter').onclick=()=>show(icon('mail',44)+'<h3>致十年后的自己</h3><p>'+(today()<data.letter.open?'请在 '+esc(data.letter.open)+' 再来拆信。':esc(data.letter.body))+'</p><p>日期只控制显示，内容未加密，公开文件中可以直接读取。</p>')
 }else{
 const list=all.filter(x=>x.kind===id)
 let content=list.map(entry).join('')
 if(id==='birthday'&&list.length){
 const chosen=list.find(x=>x.date.startsWith(year))||list[0]
 content='<blockquote>“故事中的人物永远停留在那个年纪，而我还在继续长大。”</blockquote>'+list.map(x=>`<a class="btn ${x===chosen?'active':''}" href="#birthday/${x.date.slice(0,4)}">${x.date.slice(0,4)}</a>`).join(' ')+entry(chosen)
 }
 $('#main').innerHTML='<div class="wrap page">'+panel(({history:'网站历史博物馆',diary:'互联网拾荒日记'}[id]||pages[id]),symbols[id],content||'等待第一份记录…')+'</div>'
 }
 window.scrollTo(0,0)
}
function toggleMenu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>toggleMenu(!$('#nav').classList.contains('open'))
$('#nav').onclick=()=>toggleMenu(false)
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-index],[data-track]')
 if(b?.dataset.index!=null)show(entry(all[b.dataset.index]))
 if(b?.dataset.track)play(b.dataset.track)
})
// 只在主动播放之后续曲，避免连续重复同一首
async function play(path){
 if(!audio.paused&&(!path||path===audio.getAttribute('src')))return audio.pause()
 const choices=tracks.filter(t=>t!==audio.getAttribute('src'))
 const src=path||pick(choices.length?choices:tracks)
 if(!src)return show('收藏馆中还没有音乐。')
 audio.src=src
 try{await audio.play()}catch{show('无法播放，请检查音乐文件。')}
}
$('#music').onclick=()=>play()
audio.onended=()=>{if(tracks.length)play()}
audio.onplay=audio.onpause=()=>{
 $('#music span').textContent=audio.paused?'音乐 OFF':'音乐 ON'
 $('#music').setAttribute('aria-pressed',!audio.paused)
 $('#music').title=audio.paused?'随机播放收藏音乐':data.collection.find(x=>x.audio===audio.getAttribute('src'))?.title||'停止'
}
$('#computer').innerHTML=icon('pc',34)
async function init(){
 data=window.snapshot||await (await fetch('data/museum.json')).json()
 all=Object.keys(symbols).flatMap(kind=>data[kind].map(x=>({...x,kind}))).sort((a,b)=>b.date.localeCompare(a.date))
 const music=data.profile.music
 tracks=music==='off'?[]:music?[music]:data.collection.map(x=>x.audio).filter(Boolean)
 $('#music').hidden=music==='off'
 if(music==='off')$('#music').style.display='none'
 render();window.onhashchange=render
}
init().catch(error=>{console.error(error);$('#main').innerHTML='<p class="wrap">请按 README 启动本地服务器并检查 data/museum.json，也可直接打开 archive/v1/index.html 浏览初版。</p>'})
