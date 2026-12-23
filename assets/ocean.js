// 夜海按固定种子绘制。画布只在可见区域内重绘，不向服务器请求帧或统计。
function nightSea(canvas){
 const c=canvas.getContext('2d'),tau=2*Math.PI
 let id=0,last=0,active=false,still=matchMedia('(prefers-reduced-motion:reduce)').matches
 try{if(localStorage.getItem('museum-sea-motion'))still=localStorage.getItem('museum-sea-motion')==='off'}catch{}
 const root=canvas.closest('.sea'),button=root.querySelector('#motion')
 function paint(t){
  const w=canvas.width,h=canvas.height,y0=Math.floor(h*.59),moon=Math.floor(w*.745),my=Math.floor(h*(w<200?.455:w<320?.35:.29))
  let seed=923
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))}
  function disc(x,y,r,col){
   for(let i=-r;i<=r;i++){const v=Math.floor(Math.sqrt(r*r-i*i));rect(x-v,y+i,2*v+1,1,col)}
  }
  const sky=c.createLinearGradient(0,0,0,h)
  ;['#080c31','#22236a','#6951a1','#f0a6c5','#4547a0','#232960','#0c1335'].forEach((v,i)=>sky.addColorStop([0,.26,.49,.59,.592,.77,1][i],v))
  rect(0,0,w,h,sky)
  for(let i=0;i<w*.9;i++){
   const x=rand()*w,y=rand()*y0
   c.globalAlpha=.6+.4*Math.sin(t*(1+rand())+i)
   rect(x,y,1,1,'#ffefff')
   if(i%31===0){rect(x-1,y,3,1,'#d2e8ff');rect(x,y-1,1,3,'#fff')}
  }
  c.globalAlpha=1
  const r=Math.floor(h*.079)
  for(let k=6;k>0;k--)disc(moon,my,r+k*4,'#eddfff0d')
  disc(moon,my,r+1,'#f7d1cf');disc(moon,my,r,'#fff9db')
  for(let i=0;i<17;i++)disc(moon+(rand()-.5)*r*1.2,my+(rand()-.5)*r,Math.floor(rand()*3),'#ffe5c8')
  for(let i=0;i<48;i++){
   const x=rand()*w,y=y0-3-rand()*y0*.29
   for(let j=0;j<5;j++)rect(x+rand()*20,y+j,rand()*24+6,1,j===0?'#fac4df80':'#9378bf88')
  }
  for(let i=0;i<w;i++){
   const a=Math.sin(i*.12)*3+Math.cos(i*.036)*6+rand()*1.8
   const v=Math.max(0,Math.floor((Math.abs(i-moon)/w-.12)*25+a))
   rect(i,y0-v,1,v,'#3b3474');if(rand()<.075)rect(i,y0-2,1,1,'#ffd193')
  }
  // 岬角、灯塔和暖色窗灯
  const lx=Math.floor(w*.92)
  for(let i=0;i<w*.17;i++)rect(w-i,y0-6+Math.floor(i/9)+Math.floor(rand()*2),1,9,'#201947')
  for(let j=0;j<18;j++){const v=Math.floor(j/7)+2;rect(lx-v,y0-21+j,v*2,1,'#312055');rect(lx-v,y0-21+j,2,1,'#d7869d')}
  rect(lx-4,y0-22,8,2,'#130f32');rect(lx-2,y0-25,4,3,'#ffdc8d');rect(lx-3,y0-26,6,1,'#3b2352');rect(lx-1,y0-28,2,2,'#42316a')
  disc(lx,y0-24,6,'#ffc5791a')
  for(let y=y0+1;y<h;y++){
   const z=(y-y0)/(h-y0),wave=Math.sin(y*.86+t*1.9)+Math.sin(y*.27-t*1.5)
   for(let i=0;i<w/16;i++){
    const x=rand()*w
    rect(x+wave*(1+z*3),y,rand()*16+1,1,['#99affb59','#562f8555','#11245180','#65cced48'][Math.floor(rand()*4)])
   }
   for(let j=0;j<6;j++)rect(moon+wave*4+(rand()-.5)*(14+z*67),y,1+rand()*11,1,j%2?'#fff0bfaa':'#ffaada91')
   if(y%2===0)rect(lx+wave*2,y,rand()*4,1,'#ffb89080')
  }
  for(let j=0;j<4;j++)for(let x=0;x<w;x++){
   const y=h-4-j*6+Math.sin(x*.053+j+t)*3+Math.sin(x*.14-1.7*t)*1.5
   rect(x,y,1,2,j%2?'#808bdb66':'#434a9966')
  }
 }
 function loop(t){if(t-last>85){paint(t/1000);last=t}id=requestAnimationFrame(loop)}
 function update(){
  root.classList.toggle('still',still);button.textContent=still?'▷ 开启动画':'Ⅱ 暂停动画'
  cancelAnimationFrame(id);paint(0)
  if(!still&&active)id=requestAnimationFrame(loop)
 }
 const resize=new ResizeObserver(()=>{canvas.width=Math.round(canvas.clientWidth/2.5);canvas.height=Math.round(canvas.clientHeight/2.5);update()})
 const watch=new IntersectionObserver(([e])=>{active=e.isIntersecting;update()})
 resize.observe(canvas);watch.observe(canvas)
 button.onclick=()=>{still=!still;try{localStorage.setItem('museum-sea-motion',still?'off':'on')}catch{}update()}
 return ()=>{resize.disconnect();watch.disconnect();cancelAnimationFrame(id)}
}
function glass(created){
 const level=created?ageLevel(created):0
 const hue=['#78ffe4','#64dfbd','#86b9c6','#d2ad75','#ffda84'][level]
 return `<svg viewBox="0 0 42 58" aria-hidden="true" shape-rendering="crispEdges">
 <path fill="#110e30" d="M15 1h12v5h2v6h-2v5h4v3h4v3h2v28h-3v3H8v-3H5V23h2v-3h4v-3h4v-5h-2V6h2Z"/>
 <path fill="#c47c51" d="M17 2h8v6h-8z"/><path fill="#ffdf9c" d="M17 2h7v2h-7z"/>
 <path fill="#316184" fill-opacity=".89" stroke="${hue}" stroke-width="2" d="M17 9H25V19L35 25V50L32 52H10L7 50V25L17 19Z"/>
 <path fill="${hue}" d="M15 8h12v3H15zM9 27h2v15H9zM13 49h14v2H13z"/>
 <path fill="#fff" d="M10 24h4v3h-4zM10 29h2v7h-2zM29 46h3v2h-3z"/>
 <g transform="rotate(-18 21 35)"><path fill="#fce0a7" d="M15 24h12v22H15z"/><path fill="#bd805f" d="M17 27h8v1h-8zM17 30h6v1h-6z"/><path fill="#dc5479" d="M14 34h14v3H14zM19 33h4v5h-4z"/></g>
 ${level?'<path fill="#6da977" d="M6 44h4v4h6v5H8zM31 40h4v9h-6v-5h2z"/>':''}
 ${level>=2?'<path stroke="#fff0b8" fill="none" d="M13 18l5 2 3-3 5 2M7 39l5 2-2 5"/>':''}
 ${level>=3?'<path fill="#ffd180" d="M12 13h17v3H12zM6 48h30v2H6z"/>':''}
 ${level===4?'<path fill="#fffbc8" d="M5 4l2 6 5 1-5 2-2 6-2-6-3-2 3-1zM34 12l2 5 5 1-5 2-2 5-2-5-4-2 4-1z"/>':''}
 </svg>`
}
