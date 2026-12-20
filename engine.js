'use strict'
const blank=()=>Array(256).fill(''), validColor=c=>typeof c==='string'&&(!c||/^#[a-f0-9]{6}$/i.test(c))
function lineBetween(a,b){
 let x=a%16,y=a>>4,X=b%16,Y=b>>4,dx=Math.abs(X-x),dy=-Math.abs(Y-y),err=dx+dy,points=[]
 while(true){
 points.push(x+16*y)
 if(x===X&&y===Y)return points
 let d=2*err
 if(d>=dy){err+=dy;x+=Math.sign(X-x)}
 if(d<=dx){err+=dx;y+=Math.sign(Y-y)}
 }
}
function region(board,start){
 const seen=new Set([start])
 for(const i of seen){
 for(const j of [i-16,i+16,i%16?i-1:-1,i%16<15?i+1:-1])
 if(j>=0&&j<256&&board[j]===board[start])seen.add(j)
 }
 return [...seen]
}
function project(name='Untitled'){return {version:1,name,board:blank(),undoStack:[],redoStack:[]}}
function apply(board,action,reverse=false){
 for(const cell of action)board[cell.i]=reverse?cell.before:cell.after
}
function changeCell(board,stroke,i,color){
 if(stroke.has(i)||board[i]===color)return
 stroke.set(i,{i,before:board[i],after:color})
 board[i]=color
}
function recordAction(doc,stroke){
 if(!stroke.size)return false
 doc.undoStack.push([...stroke.values()]);doc.redoStack=[];return true
}
function travel(doc,reverse){
 const from=reverse?doc.undoStack:doc.redoStack,to=reverse?doc.redoStack:doc.undoStack
 if(!from.length)return false
 const action=from.pop();apply(doc.board,action,reverse);to.push(action);return true
}
function validate(doc){
 const bad=()=>{throw Error('Invalid project')}
 if(doc.version!==1||typeof doc.name!=='string'||doc.name.length>32||!Array.isArray(doc.board)||doc.board.length!==256||!Array.isArray(doc.undoStack)||!Array.isArray(doc.redoStack))bad()
 const state=blank()
 function check(action){
 if(!Array.isArray(action)||!action.length||action.length>256)bad()
 const seen=new Set()
 for(const {i,before,after} of action){
 if(!Number.isInteger(i)||i<0||i>255||seen.has(i)||!validColor(after)||before!==state[i])bad()
 seen.add(i);state[i]=after
 }
 }
 doc.undoStack.forEach(check)
 if(state.some((v,i)=>doc.board[i]!==v))bad()
 doc.redoStack.slice().reverse().forEach(check)
 return doc
}
const sprite=[
'................',
'...###....###...',
'..#ooo####ooo#..',
'..#opoogggopo#..',
'..#oggggggggo#..',
'.#gggggggggggg#.',
'.#ggg#gggg#ggg#.',
'.#ggg#gggg#ggg#.',
'.#gppwwnnwwppg#.',
'.#gwww#ww#wwwg#.',
'.#gwwww##wwwwg#.',
'..#wwwwwwwwww#..',
'..#ogwwwwwwgo#..',
'...#pp####pp#...',
'....##....##....',
'................']
const templates={
'Mochi':sprite,
'Berry':['......gg..gg....','.......gggg.....','.....ggggggg....','...rrrrgggrrr...','..rrwrrrrrrrrr..','..rwrrryrrryrr..','..rrrrrrrrrrrr..','..rrryrrryrrrr..','...rrrrrrrrrr...','...rrryrrryrr...','....rrrrrrrr....','.....rrryrr.....','......rrrr......','.......rr.......'],
'Toadstool':['......####......','....##rrrr##....','...#rwrrrwwr#...','..#rwwwrrwwwr#..','..#rrwrrrrrrr#..','.#rrrwwwrrrwwr#.','.#rwrrwrrrrrwr#.','.#rrr######rrr#.','..###wwwwww###..','....#w#ww#w#....','....#w#ww#w#....','....#wwwwww#....','.....######.....'],
'Puddle':['......yyyy......','.....yyyyyy.....','....yyyyy#yy....','....yyyyyyyooo..','....yyyyyyyoo...','..y.yyyyyyy.....','..yyyyyyyyyy....','..yyoooyyyyy....','..yyyyyyyyyy....','...yyyyyyyy.....','bbbbbbbbbbbbbbbb','..bbbb..bb..bb..'],
'Bloom':['......pppp......','.....pppppp.....','...pppppppppp...','..ppppyyyypppp..','..pppyyyyyyppp..','..pppyyyyyyppp..','...pppyyyyppp...','.....pppppp.....','......pppp......','.......ll.......','....ll.ll..ll...','....llllllll....','.....llllll.....','.......ll.......'],
'Orbit':['.....######.....','....#wwwwww#....','...#wwbbbbww#...','...#wbwbbbbw#...','...#wbbbbbbw#...','...#wbbbbbbw#...','....#wwwwww#....','..wwwwrrrrwwww..','.ww.wwwwwwww.ww.','.rr.wwbbbbww.rr.','....wwwwwwww....','....www..www....','....www..www....','....rrr..rrr....'],
'Koi':['................','...oooo.........','..oowwoo.....o..','.owwwwwwo...oo..','.ow#wwwwwwoooo..','owwwwwrooowooo..','.owwwrrwwwoooo..','..oowwwwwo..oo..','...oooooo....o..','.....oo.........'],
'Pocket game':['...##########...','...#pppppppp#...','...#p######p#...','...#p#llll#p#...','...#p#llgl#p#...','...#p#lggl#p#...','...#p######p#...','...#pppppppp#...','...#pp#ppp#p#...','...#p###p#pp#...','...#pp#ppppp#...','...#pppp##pp#...','...#ppppppp#....','...########.....']}
const inks={'#':'#402d55',o:'#e98746',g:'#ffbf60',p:'#ff91af',n:'#b25555',w:'#fff6dd',r:'#f44b68',y:'#ffe371',l:'#50bd86',b:'#68cbee'}
function starter(name){
 const doc=project(name),rows=templates[name]
 for(const color of Object.keys(inks)){
 rows.forEach((row,y)=>{
 const stroke=new Map()
 ;[...row].forEach((ch,x)=>{if(ch===color)changeCell(doc.board,stroke,16*(y+Math.floor((16-rows.length)/2))+x,inks[color])})
 recordAction(doc,stroke)
 })
 }
 return doc
}
// Native GIF89a encoder. Each block starts with a clear code to keep LZW codes at 9 bits.
function encodeGIF(actions,speed=1){
 const bytes=[],word=n=>bytes.push(n&255,(n>>8)&255),ascii=s=>{for(const ch of s)bytes.push(ch.charCodeAt(0))}
 const palette=['#fff9e8'],ids=new Map([['',0]])
 for(const action of actions)for(const {after} of action)if(!ids.has(after)){
 let index=palette.length
 if(index<256)palette.push(after)
 else{
 let min=Infinity
 palette.forEach((v,i)=>{let d=0;for(const p of [1,3,5])d+=(parseInt(v.slice(p,p+2),16)-parseInt(after.slice(p,p+2),16))**2
 if(d<min){min=d;index=i}})
 }
 ids.set(after,index)
 }
 ascii('GIF89a');word(128);word(128);bytes.push(247,0,0)
 for(let i=0;i<256;i++){let n=parseInt((palette[i]||'#000000').slice(1),16);bytes.push(n>>16,(n>>8)&255,n&255)}
 bytes.push(33,255,11);ascii('NETSCAPE2.0');bytes.push(3,1,0,0,0)
 const board=blank()
 function frame(delay,action){
 let left=0,top=0,right=15,bottom=15
 if(action){
 left=top=15;right=bottom=0
 for(const {i} of action){left=Math.min(left,i%16);top=Math.min(top,i>>4);right=Math.max(right,i%16);bottom=Math.max(bottom,i>>4)}
 }
 bytes.push(33,249,4,4);word(delay);bytes.push(0,0,44);word(left*8);word(top*8);word((right-left+1)*8);word((bottom-top+1)*8);bytes.push(0,8)
 let bits=0,n=0,count=0,block=[]
 function flush(){bytes.push(block.length,...block);block=[]}
 function code(v){bits|=v<<n;n+=9;while(n>=8){block.push(bits&255);bits>>=8;n-=8;if(block.length===255)flush()}}
 for(let y=top*8;y<(bottom+1)*8;y++)for(let x=left*8;x<(right+1)*8;x++){
 if(count++%240===0)code(256)
 code(ids.get(board[(y>>3)*16+(x>>3)]))
 }
 code(257);if(n)block.push(bits&255);if(block.length)flush();bytes.push(0)
 }
 frame(32)
 actions.forEach((a,i)=>{apply(board,a);frame(i===actions.length-1?120:Math.max(3,Math.round(24/speed)),a)})
 bytes.push(59);return new Uint8Array(bytes)
}
