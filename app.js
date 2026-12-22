const $=s=>document.querySelector(s)
const pages={home:'首页',capsule:'时间胶囊',birthday:'生日档案',collection:'我的收藏馆',works:'作品陈列室',diary:'拾荒日记',history:'网站历史'}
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
function home(){
 const p=data.profile
 return `<div class="hero"><div class="wrap">
 <div class="eyebrow">✦　WELCOME TO MY WORLD　✦</div>
 <h1>互联网遗迹 <button id="nine">No.⑨</button></h1>
 <div class="welcome">${esc(p.welcome)} <span>♡</span></div>
 <div class="dates">${icon('calendar',18)} 建立于 ${dots(p.since)} <em></em> ${icon('heart',17)} 已存在 <strong id="age"></strong> 天</div>
 </div></div>
 <div class="wrap grid">
 ${panel('关于我','heart',`<button id="avatar" aria-label="摸摸头像">${p.avatar?`<img src="${esc(p.avatar)}" alt="头像">`:icon('cat',72)}</button><h3>${esc(p.name)} <i>✦</i></h3><p>${esc(p.bio)}</p>`,'about')}
 ${panel('最近更新','folder',rows(all.slice(0,5))+'<button id="more">查看全部更新 →</button>','updates')}
 ${panel('时光机','clock',`<button class="jump" id="random">${icon('dice',26)}随机一篇日记</button><button class="jump" id="onDay">${icon('calendar',25)}历史上的今天</button><button class="jump" id="letter">${icon('mail',26)}十年后的信</button>`,'machine')}
 ${panel('访客留言','chat',`<p>本地演示 · 仅保存在当前浏览器，其他访客和站长都收不到。</p>
 <form id="guest"><input aria-label="昵称" placeholder="昵称" maxlength="18"><input aria-label="留言" required maxlength="300" placeholder="在这里留下一句话吧…"><button class="btn">留下足迹</button></form><div id="notes" aria-live="polite"></div>`,'board')}
 </div>`
}
// 仅在浏览器本地读写留言，用户输入只作为纯文本插入
function guestbook(){
 const key=location.pathname+'museum-guest-v1'
 const form=$('#guest'),notes=$('#notes')
 try{
 let list=JSON.parse(localStorage.getItem(key)||'[]')
 function paint(){notes.replaceChildren();for(const x of list){
 const p=document.createElement('p');p.textContent=x.date+'　'+x.name+'　'+x.text;notes.append(p)
 }}
 paint()
 form.onsubmit=e=>{
 e.preventDefault()
 if(!form[1].value.trim())return
 const next=[{name:form[0].value.trim()||'过客',text:form[1].value.trim(),date:today()},...list]
 try{localStorage.setItem(key,JSON.stringify(next));list=next;form.reset();paint()}catch{show('本地存储不可用，留言未保存。')}
 }
 }catch{notes.textContent='本地存储不可用。';form.hidden=true}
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
 modal.close();toggleMenu(false)
 const [,key,year]=location.hash.split(/[#/]/)
 const id=Object.hasOwn(pages,key)?key:'home'
 $('#nav').innerHTML=Object.entries(pages).map(([k,name])=>`<a href="#${k}" ${id===k?'aria-current="page"':''}>${name}</a>`).join('')
 document.title=(id==='home'?'':pages[id]+' · ')+'互联网遗迹 No.⑨'
 if(id==='home'){
 $('#main').innerHTML=home();age();guestbook()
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
