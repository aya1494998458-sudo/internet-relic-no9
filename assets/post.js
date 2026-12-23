// 这里仅使用公开 sitekey。私钥及审核均在 Worker。
const office=window.postConfig
const closed='今日的赛博邮局已经打烊啦！海洋暂时停止接收新的信件，请明天再来吧，陌生的旅人。⑨'
const notice='审核通过后可能公开展示并长期保存。请勿提交真实姓名、地址、电话或其他隐私信息。'
let turnstileReady,stopSea,statsSnapshot,lastBottle
async function postal(path,body){
 if(!office.endpoint||window.snapshot)throw Error(closed)
 let res,json
 try{
  res=await fetch(office.endpoint+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,credentials:'omit',signal:AbortSignal.timeout(12500)})
  json=await res.json()
 }catch{throw Error(closed)}
 if(!res.ok)throw Error(res.status>=500?closed:json.error||'暂时无法办理，请稍后再试。')
 return json
}
function captcha(){
 if(!turnstileReady){
  turnstileReady=new Promise((resolve,reject)=>{
   const s=document.createElement('script')
   s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
   const timer=setTimeout(()=>reject(Error(closed)),12000)
   s.onload=()=>{clearTimeout(timer);resolve(window.turnstile)}
   s.onerror=()=>reject(Error(closed))
   document.head.append(s)
  })
 }
 return turnstileReady
}
function attachChallenge(form,action,report){
 const host=form.querySelector('.challenge')
 // 隔离模拟器使用独立测试凭证，生产 API 只接受 Cloudflare Siteverify。
 if(office.simulation&&location.hostname==='127.0.0.1'&&office.endpoint.startsWith('http://127.0.0.1:')){
  host.textContent='本机试运行 · 模拟人机验证，不发送到云端'
  return {token:()=>action,start(){},reset(){}}
 }
 let token='',widget,api,busy=false
 async function start(){
  if(busy||widget!==undefined)return
  busy=true
  try{
   if(!office.sitekey)throw Error(closed)
   api=await captcha()
   if(!host.isConnected)return
   widget=api.render(host,{sitekey:office.sitekey,action,theme:'dark',size:'compact',retry:'never','refresh-expired':'manual',
    callback:value=>{token=value;report('已完成人机验证')},
    'expired-callback':()=>{token='';report('验证过期，请重新验证')},
    'error-callback':()=>{token='';report(closed);return true}})
  }catch{report(closed)}finally{busy=false}
 }
 form.addEventListener('focusin',start,{once:true})
 return {token:()=>token,start,reset(){token='';if(api&&widget!==undefined)api.reset(widget)}}
}
function postBoard(form,draw){
 const existing=data.profile.guestMessages||[]
 const receipt=$('#receipt'),host=$('#notes'),area=form.parentElement
 area.querySelector('p').textContent=notice
 const load=document.createElement('button')
 load.type='button';load.className='btn';load.textContent='翻阅已审核留言'
 host.after(load)
 const hostCaptcha=document.createElement('div');hostCaptcha.className='challenge';form.append(hostCaptcha)
 const report=t=>{receipt.textContent=t;if(t===closed)form[2].disabled=true}
 const gate=attachChallenge(form,'messages',report)
 let rows=[],cursor=''
 load.onclick=async()=>{
  if(load.disabled)return
  load.disabled=true
  try{
   const data=await postal('/api/messages'+(cursor?'?cursor='+encodeURIComponent(cursor):''))
   rows=rows.concat(data.rows);cursor=data.next
   draw(joinThreads(existing,rows))
   load.textContent=cursor?'更早留言 ↓':rows.length?'已到最后一页':'还没有更多公开留言'
   load.disabled=!cursor
   if(data.paused)report(closed)
  }catch(e){report(e.message);load.disabled=e.message===closed}
 }
 load.click()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(form[2].disabled||!form[1].value.trim())return
  if(!gate.token()){report('请先完成人机验证');gate.start();return}
  form[2].disabled=true;report('正在投递…')
  try{
   const result=await postal('/api/messages',{name:form[0].value,text:form[1].value,token:gate.token()})
   if(result.status!=='pending'||!result.id)throw Error(closed)
   form.reset();report('已收到，等待馆长审核。')
  }catch(err){report(err.message)}
  finally{gate.reset();form[2].disabled=receipt.textContent===closed}
 }
}
function ageLevel(created){
 const now=Date.now()
 for(const [years,level] of [[10,4],[5,3],[1,2]]){
  const date=new Date(created)
  date.setUTCFullYear(date.getUTCFullYear()+years)
  if(now>=date.getTime())return level
 }
 return now-created>=30*86400000?1:0
}
function seaPage(){
 const main=$('#main')
 main.innerHTML=`<div class="wrap sea">
 <div class="coast"><canvas aria-hidden="true"></canvas>
 <div class="seaCopy"><small>✦　CYBER DRIFT BOTTLE</small><h1>赛博漂流瓶</h1>
 <p>你不知道谁会捡到你的信，也不知道那会是哪一年。但或许在某个遥远的夜晚，有人会因为你的文字而停留。</p>
 <div class="seaActions"><button class="btn mainBtn" id="pick">捡起一个漂流瓶</button><button class="btn" id="cast">✉ 投放漂流瓶</button></div></div>
 <button id="floating" class="glass" aria-label="从海上拾取漂流瓶">${glass()}</button><button id="motion" class="btn">Ⅱ 暂停动画</button></div>
 <p id="seaStatus" role="status"></p>
 <div id="shore"></div>
 ${panel('海上观测站','star','<div class="marineStats" id="oceanStats">正在等待潮汐…</div>')}
 <p>赛博邮局开业了，而收信人的地址是未来。</p>
 </div>`
 const sea=main.firstElementChild,shore=$('#shore'),status=$('#seaStatus'),float=$('#floating'),pickBtn=$('#pick'),cast=$('#cast'),stats=$('#oceanStats')
 stopSea=nightSea(sea.querySelector('canvas'))
 let busy=false,offline=false,paused=false
 const wait=ms=>new Promise(r=>setTimeout(r,sea.classList.contains('still')?0:ms))
 function lock(value){
  busy=value
  float.disabled=pickBtn.disabled=value||offline
  cast.disabled=value||offline||paused
  shore.querySelectorAll('button').forEach(b=>b.disabled=value)
 }
 function report(t){
  status.textContent=t
  if(t===closed){offline=true;lock(false);shore.querySelectorAll('[type=submit]').forEach(b=>b.disabled=true)}
 }
 function statsView(v){
  stats.innerHTML=['累计投放','当前已审核公开','累计拾取','最古老公开瓶龄'].map((k,i)=>`<div><strong>${esc([v.total,v.approved,v.picks,v.oldest==null?'—':Math.max(0,Math.floor((Date.now()-v.oldest)/86400000))+' 天'][i])}</strong><span>${k}</span></div>`).join('')
  paused=v.paused
  if(paused){cast.disabled=true;status.textContent=closed}
 }
 if(!office.endpoint||window.snapshot){
  offline=true;lock(false)
  stats.textContent='海上观测站尚未启用'
  status.textContent=window.snapshot?'历史快照 · 仅供浏览':'邮局筹备中 · 你可以先在这里看看海。投信和拾取将在开业后开放。'
 }else if(statsSnapshot&&Date.now()-statsSnapshot.time<60000)statsView(statsSnapshot.value)
 else postal('/api/stats').then(v=>{statsSnapshot={time:Date.now(),value:v};statsView(v)}).catch(()=>{stats.textContent='暂无观测数据';report(closed)})
 const readDraft=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch{return {}}}
 function compose(parent=null){
  if(busy||offline||paused)return
  const reply=!!parent,key='no9-draft-'+(parent||'new'),draft=readDraft(key)
  if(shore.querySelector('form')&&!confirm('放弃尚未保存的文字？'))return
  const target=reply?shore.querySelector('.respond'):shore
  target.innerHTML=panel(reply?'写一封回信':'向时间的海洋投信','mail',`<form class="postForm">
  <small>${notice}</small>
  <label>昵称（可匿名）<input name="nick" maxlength="18" value="${esc(draft.nick)}"></label>
  ${reply?'':`<label>信件标题（选填）<input name="title" maxlength="60" value="${esc(draft.title)}"></label>
  <label>心情<select name="mood">${['平静','想念','开心','迷茫','期待','晚安'].map(v=>'<option>'+v+'</option>').join('')}</select></label>`}
  <label>正文 · 500 字以内<textarea name="body" rows="6" required maxlength="500">${esc(draft.body)}</textarea></label>
  ${reply?'':'<label><input type="checkbox" name="allow"> 允许陌生旅人回信</label>'}
  <label><input type="checkbox" name="archive"> 同意本条内容收录到静态公开档案（选填）</label>
  <div class="challenge"></div><p role="status"></p>
  <div class="seaActions"><button class="btn" type="submit">${reply?'投寄回信':'把瓶子放进海里'}</button><button type="button" class="btn draft">存本机草稿</button><button type="button" class="btn cancel">取消</button></div>
  </form>`)
  const form=target.querySelector('form'),info=form.querySelector('p')
  const gate=attachChallenge(form,reply?'bottle_replies':'bottles',t=>{info.textContent=t;if(t===closed)report(t)})
  form.querySelector('.cancel').onclick=()=>target.replaceChildren()
  const values=()=>Object.fromEntries(new FormData(form))
  form.querySelector('.draft').onclick=()=>{
   const {body,nick,title,mood,allow}=values()
   try{localStorage.setItem(key,JSON.stringify({body,nick,title,mood,allow:!!allow}));info.textContent='草稿仅存本机，未加密。'}catch{info.textContent='浏览器未允许本机存储。'}
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   if(busy||offline)return
   if(!gate.token()){info.textContent='请先完成人机验证';gate.start();return}
   lock(true)
   try{
    const x=values()
    const res=await postal(reply?'/api/bottles/reply':'/api/bottles',{parent:parent||undefined,name:x.nick,text:x.body,title:x.title,mood:x.mood,allowReply:!!x.allow,consent:!!x.archive,token:gate.token()})
    if(!res.id||res.status!=='pending')throw Error(closed)
    try{localStorage.removeItem(key)}catch{}
    target.replaceChildren()
    if(!reply&&statsSnapshot){statsSnapshot.value.total++;statsView(statsSnapshot.value)}
    if(!reply){float.innerHTML=glass();float.classList.add('cast');sea.scrollIntoView();await wait(2200);float.classList.remove('cast')}
    report((reply?'回信已投寄。':'你的漂流瓶已进入赛博海洋。愿它在某一天，与某个陌生人相遇。')+'\n待馆长审核 · '+new Date(res.created).toLocaleDateString()+' · '+res.id)
   }catch(err){info.textContent=err.message;if(err.message===closed)report(closed);gate.reset()}
   finally{lock(false);if(offline)form.querySelector('[type=submit]').disabled=true}
  }
  if(!reply){
   if(draft.mood)form.elements.mood.value=draft.mood
   form.elements.allow.checked=!!draft.allow
  }
  target.scrollIntoView({block:'nearest'})
 }
 cast.onclick=()=>compose()
 float.onclick=pickBtn.onclick=async()=>{
  if(busy||offline)return
  if(shore.querySelector('form')&&!confirm('放弃尚未保存的文字？'))return
  lock(true);report('听，潮水正在靠近…')
  try{
   const {bottle:m,replies}=await postal('/api/bottles/pick',{last:lastBottle||''})
   if(!m){report('今晚还没有已审核的漂流瓶。要不要投下第一封信？');return}
   lastBottle=m.id;if(statsSnapshot){statsSnapshot.value.picks++;statsView(statsSnapshot.value)}
   float.innerHTML=glass(m.created);float.classList.add('pick');await wait(880);float.classList.remove('pick')
   const label=['普通漂流瓶','沾着海藻的瓶子','陈旧漂流瓶','古老漂流瓶','时间遗物'][ageLevel(m.created)]
   const owner=x=>x.reply?`<div class="ownerReply">馆长回复 · ${esc(x.reply.date)}<p>${esc(x.reply.text)}</p></div>`:''
   shore.innerHTML=panel(esc(m.title||'无题来信'),'mail',`<div class="relief">${glass(m.created)}</div><div class="postMeta">${esc(m.name)} · ${esc(m.date)} · ${esc(m.mood)}<br>${label} · 漂流 ${m.days} 天 · 被拾取 ${m.picks} 次<br>№ ${esc(m.id)}</div>
   <p class="letterText">${esc(m.text)}</p>${owner(m)}
   ${replies.map(r=>`<div class="guestThread"><b>${esc(r.name)} · ${esc(r.date)}</b><p>${esc(r.text)}</p>${owner(r)}</div>`).join('')}
   <div class="seaActions"><button class="btn release">放回海洋</button>${m.allowReply&&!paused?'<button class="btn respondBtn">写回信</button>':''}</div><div class="respond"></div>`)
   shore.querySelector('.release').onclick=async()=>{
    if(shore.querySelector('form')&&!confirm('放弃尚未保存的回信？'))return
    shore.replaceChildren();report('信已随潮水远去。')
    lock(true);float.classList.add('cast');await wait(2200);float.classList.remove('cast');lock(false)
   }
   if(shore.querySelector('.respondBtn'))shore.querySelector('.respondBtn').onclick=()=>compose(m.id)
   report('');shore.scrollIntoView({block:'nearest'})
  }catch(err){report(err.message)}finally{lock(false)}
 }
}
