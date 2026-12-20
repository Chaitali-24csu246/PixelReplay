'use strict'
const $=id=>document.getElementById(id),all=selector=>[...document.querySelectorAll(selector)]
const grid=$('grid'),cells=[],mini=$('mini'),cursor=$('cursor'),key='pixelReplay.1'
let doc=project(),tool='Pencil',color='#493254',mirror=0,active=null,play=null,loop=false,storageOK=true,recent=[],copies=[]
let prefs={skin:'Mochi',hat:'None',sound:false,music:false,precision:false,still:matchMedia('(prefers-reduced-motion: reduce)').matches,night:false,lines:true,palette:'Arcade'}
const icons={
 Pencil:'M3 17L16 4L20 8L7 21H3ZM13 7L17 11M4 16L8 20',
 Eraser:'M3 15L14 4L21 11L12 20H8ZM8 10L15 17M11 20H21',
 Fill:'M3 13L12 4L21 13L13 21H11ZM4 13H20M6 3L12 9M20 17V21',
 Pick:'M5 16L16 5L19 8L8 19H5ZM3 21L5 19M12 6L18 12M17 4L19 2L22 5L20 7',
 Line:'M3 17H7V21H3ZM17 3H21V7H17ZM7 17L17 7',
 Box:'M3 5H21V19H3ZM7 5V8H3M17 19V16H21',
 mirror:'M12 2V22M8 6L3 18H8ZM16 6L21 18H16Z',
 undo:'M10 5L4 11L10 17M4 11H16Q21 11 21 19',
 redo:'M14 5L20 11L14 17M20 11H8Q3 11 3 19',
 bin:'M3 6H21M9 6V3H15V6M6 6V21H18V6M10 10V17M14 10V17',
 play:'M6 3L20 12L6 21Z',pause:'M8 5V19M16 5V19',
 grid:'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21',
 loop:'M4 12V7H20L16 3M20 12V17H4L8 21',
 sound:'M3 9H7L13 4V20L7 15H3ZM17 9Q20 12 17 15M20 6Q25 12 20 18',
 mute:'M3 9H7L13 4V20L7 15H3ZM17 10L22 15M17 15L22 10',
 gear:'M9 3H15V6H18V9H21V15H18V18H15V21H9V18H6V15H3V9H6V6H9ZM10 10H14V14H10Z',
 folder:'M2 6H10L12 9H22V20H2ZM2 11H22',
 save:'M4 3H17L21 7V21H3V3ZM8 3V9H16V3M7 21V14H17V21'
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'}
all('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const glyphs={P:'11110 10001 10001 11110 10000 10000 10000',i:'1 0 1 1 1 1 1',x:'00000 00000 10001 01010 00100 01010 10001',e:'00000 00000 01110 10001 11111 10000 01111',l:'11 01 01 01 01 01 01',R:'11110 10001 10001 11110 10100 10010 10001',p:'00000 00000 11110 10001 10001 11110 10000 10000',a:'00000 00000 01110 00001 01111 10001 01111',y:'00000 00000 10001 10001 10001 01111 00001 01110'}
let xLogo=1,paths=['','']
;[...'PixelReplay'].forEach((letter,i)=>{
 const lines=glyphs[letter].split(' ')
 lines.forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')paths[+(i>=5)]+='M'+(xLogo+x)+' '+(1+y)+'h1v1h-1Z'}))
 xLogo+=lines[0].length+1
})
$('logo').innerHTML='<svg viewBox="0 0 '+xLogo+' 10" aria-hidden="true"><path d="'+paths.join('')+'" stroke="#402d55" stroke-width="1.1"/><path d="'+paths[0]+'" fill="#ff9ebc"/><path d="'+paths[1]+'" fill="#ffdf79"/></svg>'
function pets(){
 const fur={Mochi:'#ffbb62',Sesame:'#96a1bb',Marshmallow:'#fffaff',Cocoa:'#b57354'}[prefs.skin]||inks.g
 const hat=play?'Headphones':prefs.hat
 let body=''
 sprite.forEach((row,y)=>[...row].forEach((ch,x)=>{
 if(ch==='.')return
 const cls=y===13?(x<8?'feet':'feet2'):ch==='#'&&(x===5||x===10)&&[6,7].includes(y)?'eyes':y===10&&ch==='#'?'jaw':''
 body+='<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="1" height="1" fill="'+(ch==='g'?fur:inks[ch])+'"/>'
 }))
 const extra={Headphones:'<path fill="none" stroke="#40345a" d="M1 7V4H2V2H4V1H12V2H14V4H15V7"/><path fill="#7354b5" d="M0 6h3v5H0ZM13 6h3v5h-3Z"/>',Beret:'<path fill="#e34269" d="M3 4V2H5V1H9V0H10V1H13V2H14V4Z"/>',Bow:'<path fill="#ec4572" d="M8 0L11 2L14 0V4L11 3L8 4Z"/>'}
 all('.pet').forEach(el=>el.innerHTML='<svg viewBox="0 0 16 15" shape-rendering="crispEdges">'+body+(extra[hat]||'')+'</svg>')
 $('petname').textContent=prefs.skin
}
const palettes={
 Arcade:'493254 8055ad d288f1 fe91b6 fb555f ff915c ffce52 fff2bd 50b579 93e5b1 44c6da 5192ee 344992 987368 c7c2d5 ffffff',
 'Strawberry Milk':'703544 b84058 d95b75 f48399 ffacb9 ffd9d8 fff3e1 ffffff 547442 9db956 d3e789 ffb149 a66863 cf907f f1bdb0 613960',
 Matcha:'233b32 456446 659557 92bb6b b4d584 dbed93 f6f8c9 fffff4 86472e b76643 cf9966 f5d697 d29585 ffada3 ffd0bc 453635',
 Bubblegum:'342254 6948aa 945de6 c089fc f57ae0 ff649d ff9678 fff6ac 5254e7 627ffd 6cbff4 77edf5 5fcaa4 95f4ba ffe5fe ffffff',
 Sunset:'452359 663b81 9c5d94 c7709a e57c85 f19668 febb6a ffe594 303671 50629c 8d85b8 bcadd7 632e3b a64955 eb6560 fff9d3',
 Midnight:'171731 292951 353875 5843a4 896ae8 b799fa ffb9fe fffeff 215075 257897 32a8b7 38faea ed55a7 ef8bc8 9b396d 602d51',
 Handheld:'182b21 254733 41613a 577642 79984a 9dbc54 bad86a d3ef8e 202335 414361 646781 9396a7 b6bdce d5deeb e4edf5 ffffff',
 Mono:'000000 111111 222222 333333 444444 555555 666666 777777 888888 999999 aaaaaa bbbbbb cccccc dddddd eeeeee ffffff'}
function say(s){$('tip').textContent=s;$('mochi').classList.remove('sleep')}
let audio,musicTimer,note=0
function tone(f,d=.08,volume=.035){
 if(!audio)return
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.type='triangle';osc.frequency.value=f;gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+d);osc.onended=()=>{osc.disconnect();gain.disconnect()}
}
function ping(f){if(prefs.sound)tone(f)}
function unlock(){
 if(!(prefs.music||prefs.sound))return
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})
 if(prefs.music&&!musicTimer)musicTimer=setInterval(()=>tone([330,392,494,587,494,392,294,392,330,440,523,659,587,523,440,392][note++%16],.4,.02),440)
 }catch{say('Sound is unavailable here.')}
}
addEventListener('pointerdown',unlock)
function pixelList(target,small=false){
 const arr=[]
 for(let i=0;i<256;i++){
 const el=document.createElement(small?'i':'div')
 if(!small)el.dataset.index=i
 if((i+(i>>4))%2===0)el.style.setProperty('--blank','#f4f1f8')
 target.append(el);arr.push(el)
 }
 return arr
}
cells.push(...pixelList(grid));const thumb=pixelList(mini,true)
function paint(el,value){if(value)el.style.setProperty('--paint',value);else el.style.removeProperty('--paint')}
function render(board=doc.board){
 board.forEach((value,i)=>{paint(cells[i],value);paint(thumb[i],value)})
}
function update(){
 grid.classList.toggle("replaying",!!play)
 const n=doc.undoStack.length
 all('[data-edit]').forEach(b=>b.disabled=!!play)
 $('undo').disabled=!!play||!n;$('redo').disabled=!!play||!doc.redoStack.length
 $('clear').disabled=!!play||!doc.board.some(Boolean)
 $('count').textContent=n+' stroke'+(n===1?'':'s')
 $('timeline').max=n;$('timeline').value=play?play.index:n
 $('timeline').disabled=!n;$('playing').hidden=!play
 $('replay').disabled=!n
 $('replay').innerHTML=play?(play.running?icon('pause')+'Pause':icon('play')+'Play'):icon('play')+'Replay'
 $('position').textContent=(play?.index||0)+' / '+n
 $('back').disabled=!play?.index;$('forward').disabled=play?.index===n
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(doc));$('saved').textContent='✓ Saved';storageOK=true}
 catch{storageOK=false;$('saved').textContent='Not saved';say('Storage full or blocked. Export your JSON to keep this art.')}
}
function savePrefs(){try{localStorage.setItem(key+'.prefs',JSON.stringify(prefs))}catch{}}
function swatches(){
 for(const [id,list] of [['swatches',palettes[prefs.palette].split(' ').map(h=>'#'+h)],['recent',recent]]){
 $(id).replaceChildren()
 for(const value of list){
 const el=document.createElement('button');el.style.backgroundColor=value;el.title=value;el.dataset.edit='';el.setAttribute('aria-label',value);el.setAttribute('aria-pressed',value===color)
 el.disabled=!!play;el.onclick=()=>pick(value);$(id).append(el)
 }
 }
}
function pick(v){
 if(play||active||!validColor(v)||!v)return
 color=v.toLowerCase();$('color').value=color;$('hex').value=color;swatches()
 if(tool==='Eraser'||tool==='Pick')choose('Pencil')
}
const hints={Pencil:'Drag to paint. One drag, one undo!',Eraser:'Nom nom… goodbye pixels!',Fill:'Tap a patch to fill connected pixels.',Pick:'Tap a painted pixel to borrow its colour.',Line:'Drag to preview a line. Release to draw.',Box:'Drag between opposite corners.'}
const keys=['b','e','g','i','l','r']
Object.keys(hints).forEach((t,i)=>{
 const b=document.createElement('button');b.dataset.edit='';b.innerHTML=icon(t)+t;b.title=t+' ('+keys[i].toUpperCase()+')';b.onclick=()=>choose(t);$('tools').append(b)
})
function choose(t){
 if(play||active)return
 tool=t;[...$('tools').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===t))
 cursor.querySelector('span').innerHTML=icon(t);cursor.classList.toggle('bite',t==='Eraser')
 say(hints[t])
}
$('mirror').onclick=()=>{
 if(active||play)return
 mirror=(mirror+1)%4;$('mirror').innerHTML=icon('mirror')+['Off','↔','↕','Both'][mirror];$('mirror').setAttribute('aria-pressed',!!mirror)
 say(['Mirror off.','Left and right, together!','Top and bottom, together!','Four-way mirror!'][mirror])
}
for(const name of Object.keys(palettes))$('palette').add(new Option(name,name))
$('palette').onchange=e=>{prefs.palette=e.target.value;savePrefs();swatches()}
$('color').oninput=e=>pick(e.target.value)
$('hex').onchange=e=>{const s='#'+e.target.value.replace(/^#/,'');if(validColor(s))pick(s);else{e.target.value=color;say('Use six hex digits, like #FF91AF.')}}
$('name').onchange=()=>{doc.name=$('name').value.trim()||'Untitled';$('name').value=doc.name;save()}
function finishEdit(stroke,msg){
 if(!recordAction(doc,stroke))return
 if([...stroke.values()].some(cell=>cell.after===color)){recent=[color,...recent.filter(v=>v!==color)].slice(0,4);swatches()}
 render();update();say(msg||(doc.undoStack.length%7===0?'Tiny masterpiece! I love those colours.':'Saved! '+tool+' ready.'));save();ping(tool==='Eraser'?220:tool==='Fill'?523:392)
}
function undo(reverse){
 if(active||play)return
 if(travel(doc,reverse)){render();update();say(reverse?'Rolled back one stroke.':'Stroke restored!');save();ping(reverse?260:440)}
}
$('undo').onclick=()=>undo(true);$('redo').onclick=()=>undo(false)
$('clear').onclick=()=>{
 if(active||play)return
 const stroke=new Map()
 doc.board.forEach((_,i)=>changeCell(doc.board,stroke,i,''))
 finishEdit(stroke,'A fresh start! Undo brings it back.')
}
function expand(points){
 const out=new Set()
 for(const i of points)for(let dx=0;dx<active.size;dx++)for(let dy=0;dy<active.size;dy++){
 const x=i%16+dx-(active.size===3?1:0),y=(i>>4)+dy-(active.size===3?1:0)
 if(x<0||y<0||x>15||y>15)continue
 for(const a of mirror&1?[x,15-x]:[x])for(const b of mirror&2?[y,15-y]:[y])out.add(a+16*b)
 }
 return out
}
function drawPoints(points){
 for(const i of points){changeCell(doc.board,active.changes,i,active.value);paint(cells[i],doc.board[i]);paint(thumb[i],doc.board[i])}
}
function shape(i){
 const a=active.start,b=(a&240)+(i%16),d=(i&240)+(a%16)
 return expand(active.tool==='Line'?lineBetween(a,i):[...lineBetween(a,b),...lineBetween(b,i),...lineBetween(i,d),...lineBetween(d,a)])
}
function clearGhost(){for(const el of grid.querySelectorAll('.ghost'))el.classList.remove('ghost')}
function hit(e){
 const rect=grid.getBoundingClientRect(),x=Math.floor(16*(e.clientX-rect.left)/rect.width),y=Math.floor(16*(e.clientY-rect.top)/rect.height)
 return x<0||x>=16||y<0||y>=16?-1:y*16+x
}
let hovered=-1,restTimer
function position(i,hide=false){
 if(hovered>=0)cells[hovered].classList.remove('target')
 hovered=i;cursor.hidden=hide||i<0||prefs.precision
 if(i<0)return
 cells[i].classList.add('target')
 cursor.style.left=((i%16+.5)*6.25)+'%';cursor.style.top=((Math.floor(i/16)+.5)*6.25)+'%'
 cursor.classList.add('moving');clearTimeout(restTimer);restTimer=setTimeout(()=>cursor.classList.remove('moving'),200)
}
function moveStroke(i){
 if(i<0){active.last=-1;return}
 if(i===active.last)return
 if(active.tool==='Line'||active.tool==='Box'){
 clearGhost();active.preview=shape(i)
 for(const index of active.preview){cells[index].style.setProperty('--ghost',active.value);cells[index].classList.add('ghost')}
 }else drawPoints(expand(active.last<0?[i]:lineBetween(active.last,i)))
 active.last=i
}
grid.oncontextmenu=e=>e.preventDefault()
grid.onpointerdown=e=>{
 if(play||active||![0,2].includes(e.button)||!e.isPrimary)return
 e.preventDefault()
 const i=hit(e);if(i<0)return
 const action=e.button===2?'Eraser':tool
 if(action==='Pick'){if(doc.board[i])pick(doc.board[i]);else say('That square is transparent.');return}
 if(action==='Fill'){
 const changes=new Map()
 for(const j of region(doc.board,i))changeCell(doc.board,changes,j,color)
 finishEdit(changes,'Filled!');return
 }
 active={id:e.pointerId,start:i,last:-1,tool:action,size:+$('size').value,value:action==='Eraser'?'':color,changes:new Map()}
 cursor.classList.toggle('bite',action==='Eraser');grid.setPointerCapture(e.pointerId);position(i,e.pointerType==='touch');moveStroke(i)
}
grid.onpointermove=e=>{
 if(play||active&&active.id!==e.pointerId||!e.isPrimary)return
 const i=hit(e);position(i,e.pointerType==='touch')
 if(active)moveStroke(i)
}
grid.onpointerleave=()=>{if(!play)position(-1)}
function release(e){
 if(!active||e&&active.id!==e.pointerId)return
 if(e?.type==='pointerup'&&hit(e)>=0)moveStroke(hit(e))
 if(active.tool==='Eraser')cursor.classList.remove('bite')
 clearGhost()
 if(active.preview)drawPoints(active.preview)
 const {changes}=active;active=null;position(-1);finishEdit(changes);if(e?.type==='pointerup'&&e.pointerType==='mouse')position(hit(e))
}
grid.onpointerup=grid.onpointercancel=grid.onlostpointercapture=release
window.addEventListener('blur',()=>release())
function startReplay(running=true){
 if(active||play||!doc.undoStack.length)return
 play={actions:doc.undoStack.slice(),board:blank(),index:0,running,elapsed:0,last:performance.now(),frame:0}
 render(play.board);position(-1);cursor.querySelector('span').innerHTML=icon('Pencil')
 pets();update();say('Movie time! Scrub the timeline or change speed.')
 if(running)play.frame=requestAnimationFrame(tick)
}
function showFrame(){
 render(play.board);update()
 const a=play.actions[play.index-1]
 position(a&&!prefs.still?a[a.length-1].i:-1)
}
function seek(index){
 if(!play)startReplay(false)
 if(!play)return
 cancelAnimationFrame(play.frame);play.running=false
 const end=Math.max(0,Math.min(index,play.actions.length))
 while(play.index<end)apply(play.board,play.actions[play.index++])
 while(play.index>end)apply(play.board,play.actions[--play.index],true)
 play.elapsed=0;showFrame()
}
function stopReplay(){
 if(!play)return
 cancelAnimationFrame(play.frame);play=null;position(-1);document.body.classList.remove('focus')
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 render();update();pets();choose(tool);say('Back in the studio. Your drawing is safe!')
}
function tick(time){
 if(!play?.running)return
 play.elapsed+=Math.min(120,Math.max(0,time-play.last))*Number($('speed').value);play.last=time
 while(play.elapsed+1e-6>=240){
 play.elapsed=Math.max(0,play.elapsed-240)
 if(play.index===play.actions.length){
 if(!loop){stopReplay();say('That belongs on the fridge!');ping(660);return}
 play.board=blank();play.index=0
 }else apply(play.board,play.actions[play.index++])
 showFrame()
 }
 play.frame=requestAnimationFrame(tick)
}
$('replay').onclick=()=>{
 if(!play)return startReplay()
 if(play.running)return seek(play.index)
 if(play.index===play.actions.length)seek(0)
 play.running=true;play.last=performance.now();play.frame=requestAnimationFrame(tick);update()
}
$('timeline').oninput=e=>seek(+e.target.value)
$('restart').onclick=()=>{seek(0);$('replay').click()}
$('back').onclick=()=>seek(play.index-1);$('forward').onclick=()=>seek(play.index+1)
$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',loop)}
$('stop').onclick=stopReplay
$('full').onclick=()=>{
 const focus=document.body.classList.toggle('focus')
 if(focus)document.documentElement.requestFullscreen?.().catch(()=>{})
 else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
function openProject(next){
 if(play||active)return
 if((doc.undoStack.length||doc.redoStack.length)&&!confirm('Replace this drawing? Save a copy first if you want to keep it.'))return
 doc=next;$('name').value=doc.name;$('library').close();render();update();say('Ready! Press Space to watch the replay.');save()
}
function card(entry,starterArt=false){
 const holder=document.createElement('div'),b=document.createElement('button'),sample=document.createElement('div')
 sample.className='thumb';pixelList(sample,true).forEach((el,i)=>paint(el,entry.board[i]))
 b.append(sample,entry.name);b.onclick=()=>openProject(structuredClone(entry));holder.append(b)
 if(!starterArt){
 const del=document.createElement('button');del.textContent='Remove';del.onclick=()=>{
 if(confirm('Remove this saved copy?'))storeCopies(copies.filter(x=>x!==entry))
 };holder.append(del)
 }
 return holder
}
function showCopies(){
 $('copies').replaceChildren(...copies.map(c=>card(c)))
 if(!copies.length)$('copies').textContent='No copies yet.'
}
function storeCopies(next){
 try{localStorage.setItem(key+'.shelf',JSON.stringify(next));copies=next;showCopies();ping(587)}
 catch{alert('Storage is full or unavailable. Use Export → Project JSON instead.')}
}
$('keep').onclick=()=>storeCopies([structuredClone(doc),...copies])
$('new').onclick=()=>openProject(project())
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{if(file.size>12000000)throw Error();openProject(validate(JSON.parse(await file.text())))}
 catch{alert('This is not a valid PixelReplay project. Your drawing is unchanged.')}
}
$('gallery').onclick=()=>{
 if(active||play)return
 showCopies()
 if(!$('starters').children.length)for(const name of Object.keys(templates))$('starters').append(card(starter(name),true))
 $('library').showModal()
}
function download(blob,ext){
 const link=document.createElement('a'),url=URL.createObjectURL(blob)
 link.download=(doc.name.replace(/[^a-z0-9_-]/gi,'_')||'PixelReplay')+'.'+ext;link.href=url;link.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000);$('downloads').close();say('One tiny treasure, packed to go!');ping(784)
 if(!prefs.still&&$('mochi').animate)$('mochi').animate([{transform:'translateY(0)'},{transform:'translateY(-14px) rotate(12deg)'},{transform:'none'}],400)
}
$('export').onclick=()=>{if(!play&&!active){$('exportNote').textContent='';$('downloads').showModal()}}
$('json').onclick=()=>download(new Blob([JSON.stringify(doc)],{type:'application/json'}),'json')
$('png').onclick=()=>{
 // Only this detached export surface uses Canvas. The interactive grid is all DOM.
 const canvas=document.createElement('canvas'),side=+$('resolution').value,scale=side/16
 canvas.width=canvas.height=side
 const ctx=canvas.getContext('2d')
 doc.board.forEach((v,i)=>{if(v){ctx.fillStyle=v;ctx.fillRect(i%16*scale,(i>>4)*scale,scale,scale)}})
 canvas.toBlob(b=>{if(b)download(b,'png');else $('exportNote').textContent='Export unavailable.'})
}
$('gif').onclick=()=>{
 const actions=doc.undoStack
 let pixels=256
 for(const a of actions){
 const x=a.map(c=>c.i%16),y=a.map(c=>c.i>>4)
 pixels+=(Math.max(...x)-Math.min(...x)+1)*(Math.max(...y)-Math.min(...y)+1)
 }
 if(pixels>85000||actions.length>3000){$('exportNote').textContent='This replay is too large for GIF. Save it as a project instead.';return}
 download(new Blob([encodeGIF(actions,+$('speed').value)],{type:'image/gif'}),'gif')
}
function settings(){
 document.body.classList.toggle('night',prefs.night);document.body.classList.toggle('still',prefs.still)
 $('boot').hidden=true
 grid.classList.toggle('lines',prefs.lines);grid.classList.toggle('petmode',!prefs.precision)
 $('lines').setAttribute('aria-pressed',prefs.lines)
 $('sound').innerHTML=icon(prefs.sound?'sound':'mute')
 $('sound').setAttribute('aria-pressed',prefs.sound)
 $('skin').value=prefs.skin;$('hat').value=prefs.hat
 for(const box of all('#checks input'))box.checked=prefs[box.name]
 if(!prefs.music){clearInterval(musicTimer);musicTimer=null}
 pets()
}
function adjust(name,value){
 prefs[name]=value;settings();savePrefs();unlock();ping(523)
}
for(const [name,label] of Object.entries({sound:'Sound effects',music:'Arcade music',precision:'Precision cursor',still:'Reduce animation',night:'Twilight theme'})){
 const row=document.createElement('label'),box=document.createElement('input')
 box.type='checkbox';box.name=name;box.onchange=()=>adjust(name,box.checked)
 row.append(label,box);$('checks').append(row)
}
for(const k of ['skin','hat'])$(k).onchange=e=>adjust(k,e.target.value)
$('sound').onclick=()=>adjust('sound',!prefs.sound)
$('lines').onclick=()=>adjust('lines',!prefs.lines)
$('settings').onclick=$('help').onclick=()=>$('prefs').showModal()
$('shortcuts').textContent='B Pencil · E Eraser · G Fill · I Pick · L Line · R Box · M Mirror · H Grid · Space Replay/Pause · ← → Step · Esc Done · Ctrl/⌘ Z Undo · Ctrl Y or ⌘ Shift Z Redo · Ctrl/⌘ S PNG · ? Settings'
document.addEventListener('keydown',e=>{
 if(active||document.querySelector('dialog[open]'))return
 if(play&&e.key==='Escape'){stopReplay();return}
 if(['INPUT','TEXTAREA'].includes(e.target.tagName)&&!['range','color'].includes(e.target.type)){
 if(e.key==='Enter'||e.key==='Escape')e.target.blur()
 return
 }
 if(e.target.tagName==='SELECT'&&['ArrowLeft','ArrowRight',' '].includes(e.key))return
 const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
 if(mod&&['z','y','s'].includes(k)){
 e.preventDefault()
 if(!play){if(k==='s')$('png').click();else undo(k==='z'&&!e.shiftKey)}
 return
 }
 if(mod||e.altKey)return
 if(k===' '){e.preventDefault();if(!e.repeat)$('replay').click();return}
 if(play){
 if(k==='escape')stopReplay()
 if(e.target!==$('timeline')&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();seek(play.index+(k==='arrowleft'?-1:1))}
 return
 }
 if(keys.includes(k))choose(Object.keys(hints)[keys.indexOf(k)])
 else if(k==='m')$('mirror').click()
 else if(k==='h')$('lines').click()
 else if(k==='?')$('help').click()
})
let tipNo=0
$('mochi').onclick=()=>{say(['G fills a whole patch. Try it!','Press M for mirror magic.','Space plays your drawing back.','Save a copy in Gallery before starting over.','Tap ? for my outfits and shortcuts!','You deserve a sunflower seed!'][tipNo++%6]);ping(690)}
let idle
function wake(){
 clearTimeout(idle);$('mochi').classList.remove('sleep')
 idle=setTimeout(()=>$('mochi').classList.add('sleep'),30000)
}
addEventListener('pointerdown',wake);addEventListener('keydown',wake)
addEventListener('pagehide',()=>{release();if(play)stopReplay();clearInterval(musicTimer);musicTimer=null;audio?.suspend().catch(()=>{})})
function boot(){
 try{const snapshot=localStorage.getItem(key);if(snapshot)doc=validate(JSON.parse(snapshot))
 const stored=JSON.parse(localStorage.getItem(key+'.prefs')||'{}')
 Object.assign(prefs,stored);copies=JSON.parse(localStorage.getItem(key+'.shelf')||'[]').map(validate)
 }catch{storageOK=false;$('saved').textContent='Check storage'}
 if(!Object.hasOwn(palettes,prefs.palette))prefs.palette='Arcade'
 $('name').value=doc.name;$('palette').value=prefs.palette;settings()
 if(!prefs.still){$('boot').hidden=false;$('boot').classList.add('moving');setTimeout(()=>$('boot').hidden=true,800)}
 pick(color);choose('Pencil');render();update();wake()
 say(storageOK?'Drag to paint, or pick a starter in Gallery!':'Storage unavailable or damaged. Export a backup.')
}
boot()
