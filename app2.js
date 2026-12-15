function del(i){list.splice(i,1);save();if(i===cur){closeWatch();return}if(i<cur)cur--;render()}
function mini(on){W.classList.toggle('mini',on);document.body.classList.toggle('mn',on)}
function openWatch(m,keep){
var was=W.hidden||W.classList.contains('mini');
W.hidden=false;W.classList.remove('mark','pl');W.classList.add(m);
if(!keep){mini(false);W.scrollTop=0;if(was)try{history.pushState({w:1},'')}catch(e){}}}
function stopPlayer(){clearTimeout(fb);clearTimeout(hint);tok++;paused=false;fr.hidden=true;fr.removeAttribute('src');$('ph').style.display='flex'}
function closeWatch(){stopPlayer();W.hidden=true;mini(false);mk=null;cur=-1;mode='pl';render()}
window.addEventListener('popstate',function(){if(!W.hidden&&!W.classList.contains('mini'))mini(true)});
W.addEventListener('touchstart',function(e){ty=(!W.classList.contains('mini')&&W.scrollTop<=0)?e.touches[0].clientY:null},{passive:true});
W.addEventListener('touchend',function(e){if(ty!==null&&e.changedTouches[0].clientY-ty>90)mini(true);ty=null},{passive:true});
$('min').onclick=function(){mini(true)};
$('mnt').onclick=function(){mini(false)};
$('mnx').onclick=closeWatch;
function post(o){try{fr.contentWindow.postMessage(JSON.stringify(o),YT)}catch(e){}}
function listen(my){[0,600,1500,3000].forEach(function(ms){setTimeout(function(){if(my===tok)post({event:'listening',id:1,channel:'widget'})},ms)})}
function embed(id,q,my){
fr.hidden=false;$('ph').style.display='none';
fr.onload=function(){listen(my)};
fr.src=YT+'/embed/'+id+'?'+q+'&autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin)+'&r='+(++n)}
function play(i,keep){
if(!list.length)return;
mode='pl';mk=null;openWatch('pl',keep);
cur=(i+list.length)%list.length;var it=list[cur];tok++;var my=tok;paused=false;
clearTimeout(fb);clearTimeout(hint);
embed(it.id,'start='+it.s+(it.e?'&end='+it.e:''),my);
if(it.e)fb=setTimeout(function(){if(my===tok)play(cur+1,true)},(it.e-it.s+8)*1000);
hint=setTimeout(function(){if(my===tok){$('ph').style.display='flex';$('ph').textContent='ยังไม่เห็นภาพ? ลองเปิดในเบราว์เซอร์อื่น'}},9000);
render()}
function toggle(){
if(fr.hidden){if(list.length)play(0);return}
paused=!paused;post({event:'command',func:paused?'pauseVideo':'playVideo',args:''});
if(paused)clearTimeout(fb);ico()}
window.addEventListener('message',function(e){
if(e.origin!==YT)return;var d;try{d=JSON.parse(e.data)}catch(x){return}
var inf=d.info;
if(mode==='mark'&&inf&&typeof inf.currentTime==='number'){curT=inf.currentTime;$('now').textContent=fmt(curT)}
var s=d.event==='onStateChange'?inf:(inf&&inf.playerState);
if(typeof s!=='number')return;
clearTimeout(hint);$('ph').style.display='none';
if(s===1)paused=false;else if(s===2)paused=true;
ico();
if(s===0&&mode==='pl')play(cur+1,true)});
$('play').onclick=$('mnp').onclick=toggle;
$('next').onclick=function(){if(list.length)play(cur+1,true)};
$('prev').onclick=function(){if(list.length)play(cur-1,true)};
$('edit').onclick=function(){editing=!editing;render()};
function updMk(){
var b=$('mkb'),has=mk.s!==null;
b.textContent=has?'+ จบตรงนี้':'+ เริ่มตรงนี้';b.className=has?'go end':'go';
$('mks').textContent=has?('เริ่มที่ '+fmt(mk.s)+' · ดูต่อไปจนถึงจุดที่อยากจบ แล้วกด + อีกครั้ง'):'ดูไปจนถึงจุดที่อยากเริ่ม แล้วกด +';
$('mkc').style.visibility=has?'visible':'hidden';head()}
var TS='(?:\\d{1,2}:)?\\d{1,2}:\\d{2}';
function ts2s(t){var p=t.split(':').map(Number);return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1]}
function chapters(desc){
var out=[],re=new RegExp('('+TS+')(?:\\s*[~\\-–—]\\s*('+TS+'))?');
desc.split('\n').forEach(function(line){
var m=line.match(re);if(!m)return;
var l=line.slice(0,m.index).replace(/[\s:：\-–—•·\[\(]+$/,'').replace(/^[\s\-–—•·]+/,'').trim();
if(!l)l=line.slice(m.index+m[0].length).replace(/^[\s:：\-–—~\]\)]+/,'').trim();
var a=ts2s(m[1]),b=m[2]?ts2s(m[2]):null;if(b!==null&&b<=a)b=null;
out.push({l:l,s:a,e:b})});
out.forEach(function(c){if(c.e===null){var nx=null;out.forEach(function(o){if(o.s>c.s&&(nx===null||o.s<nx))nx=o.s});c.e=nx||0}});
return out}
function jump(t){post({event:'command',func:'seekTo',args:[t,true]});post({event:'command',func:'playVideo',args:''});curT=t;$('now').textContent=fmt(t)}
function saveCh(c){
var it={id:mk.id,n:(c.l?c.l+' – ':'')+(mk.title||''),s:c.s,e:c.e};
list.push(it);save();render();
toast('บันทึก '+(c.l||'ช่วง')+' '+fmt(c.s)+' – '+(c.e?fmt(c.e):'จบคลิป')+' แล้ว')}
function related(id,t){
var box=$('rl');
if(RC[id]){cards(box,RC[id],id);$('rel').hidden=false;return}
searchV(t.replace(/[|\[\]()#]/g,' ').slice(0,60),16).then(function(it){RC[id]=it;if(mk&&mk.id===id){cards(box,it,id);$('rel').hidden=false}}).catch(function(){})}
function details(id){
api('videos','part=snippet,statistics&id='+id).then(function(d){
if(!mk||mk.id!==id)return;
var v=d.items&&d.items[0];if(!v){$('dn').textContent='ไม่พบข้อมูลคลิป';return}
var sn=v.snippet,st=v.statistics||{};
mk.title=sn.title;
mk.info=sn.channelTitle+(st.viewCount?' · ดู '+nf.format(+st.viewCount)+' ครั้ง':'')+(st.likeCount?' · ถูกใจ '+nf.format(+st.likeCount):'')+' · '+rel(sn.publishedAt);
head();
var cl=$('chl');cl.innerHTML='';var cs=chapters(sn.description||'');
$('chh').hidden=!cs.length;
cs.forEach(function(c,i){
var row=document.createElement('div');row.className='ch';
var b=document.createElement('button');b.className='cb';b.innerHTML='<b></b><small></small>';
b.firstChild.textContent=c.l||('ช่วงที่ '+(i+1));
b.lastChild.textContent=fmt(c.s)+' – '+(c.e?fmt(c.e):'จบคลิป')+' · แตะเพื่อไปที่เวลานี้';
b.onclick=function(){jump(c.s)};
var sv=document.createElement('button');sv.className='sv';sv.textContent='+ เก็บ';sv.onclick=function(){saveCh(c)};
row.appendChild(b);row.appendChild(sv);cl.appendChild(row)});
$('dt').textContent=sn.description||'';$('dt').className='dt';$('dmore').textContent='ดูเพิ่มเติม';
$('dbody').hidden=false;
related(id,sn.title);
}).catch(function(e){if(mk&&mk.id===id)$('dn').textContent='ดึงข้อมูลคลิปไม่ได้: '+e.message})}
$('dmore').onclick=function(){var o=$('dt').classList.toggle('open');this.textContent=o?'ย่อ':'ดูเพิ่มเติม'};
function openMark(id,title,start){
mode='mark';cur=-1;tok++;var my=tok;clearTimeout(fb);clearTimeout(hint);paused=false;
mk={id:id,title:title||'',s:null};curT=start||0;$('now').textContent=fmt(curT);
openWatch('mark');embed(id,'start='+(start||0),my);updMk();render();
$('dbody').hidden=true;$('rel').hidden=true;$('dn').textContent='';
if(getKey())details(id);
else{if(!title)ftitle(id,function(t){if(mk&&mk.id===id){mk.title=t;head()}});$('dn').textContent='ใส่ API key (แท็บเพลย์ลิสต์ → ตั้งค่า API key) เพื่อดูคำอธิบายและคลิปที่เกี่ยวข้อง'}}
