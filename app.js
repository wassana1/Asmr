(function(){
var KEY='seg-playlist-v1',AK='yt-api-key',YT='https://www.youtube.com',GA='https://www.googleapis.com/youtube/v3/';
var $=function(i){return document.getElementById(i)};
var W=$('watch'),fr=$('yt');
var list=[],cur=-1,tok=0,paused=false,fb=null,hint=null,stopT=null,lock=null,n=0,editing=false,ti=0,TM=[0,30,60,90,120],mode='pl',mk=null,curT=0,tt=null,cat=0,RC={},ty=null;
var CATS=[['ยอดนิยม',''],['ASMR','ASMR'],['ASMR ภาษาไทย','ASMR ภาษาไทย'],['เพลง','เพลง'],['เกม','เกม']];
var nf=new Intl.NumberFormat('th-TH',{notation:'compact'});
var HK='yt-hist',S={q:'',d:0,o:'relevance',l:''};
var PLAY='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',PAUSE='<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
function load(){try{list=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){list=[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}}
function getKey(){try{return localStorage.getItem(AK)||''}catch(e){return ''}}
function fmt(s){s=Math.floor(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60,p=function(x){return x<10?'0'+x:''+x};return h?h+':'+p(m)+':'+p(r):m+':'+p(r)}
function vid(u){var m=u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);return m?m[1]:null}
function rng(it){return fmt(it.s)+' – '+(it.e?fmt(it.e):'จบคลิป')}
function iso(d){var m=/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d||'');return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}
function rel(s){var m=(Date.now()-new Date(s))/60000;if(m<60)return Math.max(1,Math.floor(m))+' นาทีที่แล้ว';m/=60;if(m<24)return Math.floor(m)+' ชม. ที่แล้ว';m/=24;if(m<30)return Math.floor(m)+' วันที่แล้ว';if(m<365)return Math.floor(m/30)+' เดือนที่แล้ว';return Math.floor(m/365)+' ปีที่แล้ว'}
function toast(m){var t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(tt);tt=setTimeout(function(){t.style.display='none'},2800)}
function ftitle(id,cb){fetch(YT+'/oembed?format=json&url='+encodeURIComponent(YT+'/watch?v='+id)).then(function(r){return r.json()}).then(function(d){if(d&&d.title)cb(d.title)}).catch(function(){})}

function api(p,q){return fetch(GA+p+'?'+q+'&key='+encodeURIComponent(getKey())).then(function(r){return r.json()}).then(function(d){if(d.error)throw new Error(d.error.message||'API error');return d})}
function vmap(i){var sn=i.snippet,st=i.statistics||{};return{id:i.id,t:sn.title,c:sn.channelTitle,v:st.viewCount?'ดู '+nf.format(+st.viewCount)+' ครั้ง':'',d:i.contentDetails?iso(i.contentDetails.duration):0,p:rel(sn.publishedAt)}}
function searchV(q,k,o){o=o||{};var p='part=snippet&type=video&maxResults='+k+'&q='+encodeURIComponent(q)+(o.o&&o.o!=='relevance'?'&order='+o.o:'')+(o.d?'&publishedAfter='+encodeURIComponent(new Date(Date.now()-o.d*864e5).toISOString()):'')+(o.l?'&videoDuration='+o.l:'');return api('search',p).then(function(d){var ids=(d.items||[]).map(function(i){return i.id.videoId}).filter(Boolean);if(!ids.length)return[];return api('videos','part=snippet,contentDetails,statistics&id='+ids.join(',')).then(function(x){return x.items.map(vmap)})})}
function trending(){return api('videos','part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=TH&maxResults=20').then(function(d){return d.items.map(vmap)})}
function cards(box,items,skip){
box.innerHTML='';
items.forEach(function(v){if(v.id===skip)return;
var b=document.createElement('button');b.className='cd';
b.innerHTML='<span class="cth"><img loading="lazy" alt=""><i></i><em class="bd" hidden></em></span><span class="cm"><b></b><small></small></span>';
b.querySelector('img').src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';
var i=b.querySelector('i');i.textContent=v.d?fmt(v.d):'';i.hidden=!v.d;
b.querySelector('b').textContent=v.t;
b.querySelector('small').textContent=[v.c,v.v,v.p].filter(Boolean).join(' · ');
b.onclick=function(){openMark(v.id,v.t,0)};b.dataset.id=v.id;box.appendChild(b)});badges()}

function tab(t){$('home').hidden=t!=='home';$('plv').hidden=t!=='pl';$('nh').className=t==='home'?'on':'';$('np').className=t==='pl'?'on':'';window.scrollTo(0,0)}
function homeMsg(m,k){$('hm').textContent=m;$('hk').hidden=!k}
function loadFeed(fn,label){
if(!getKey()){homeMsg('ใส่ API key เพื่อใช้หน้าแรกและค้นหาในแอปนี้',true);$('feed').innerHTML='';return}
homeMsg('กำลังโหลด...',false);
fn().then(function(items){homeMsg(items.length?label:'ไม่พบผลลัพธ์',false);cards($('feed'),items)}).catch(function(e){homeMsg('โหลดไม่ได้: '+e.message,false)})}
function catsRender(){var c=$('cats');c.innerHTML='';CATS.forEach(function(x,i){var b=document.createElement('button');b.className=i===cat?'chip on':'chip';b.textContent=x[0];b.onclick=function(){setCat(i)};c.appendChild(b)})}
function setCat(i){cat=i;catsRender();$('ft').hidden=true;$('fl').hidden=true;loadFeed(function(){return i?searchV(CATS[i][1],20):trending()},CATS[i][0])}

function ico(){var h=paused?PLAY:PAUSE;$('play').innerHTML=h;$('mnp').innerHTML=h}
function head(){
var t,m;
if(mode==='mark'&&mk){t=mk.title||'กำลังโหลดชื่อคลิป...';m=(mk.info||'เลือกช่วงที่อยากเก็บ')+savedTxt(mk.id)}
else{var it=list[cur];t=it?(it.n||'คลิป '+(cur+1)):'';m=it?('คลิปที่ '+(cur+1)+' จาก '+list.length+' · '+rng(it)):''}
$('title').textContent=t;$('meta').textContent=m;$('mnt').textContent=t;ico()}
function btn(cls,html,label,fn){var b=document.createElement('button');b.className=cls;b.innerHTML=html;b.setAttribute('aria-label',label);b.onclick=fn;return b}
function thumbBtn(id,t,s,dur,fn){
var a=document.createElement('button');a.className='it';
a.innerHTML='<span class="th"><img loading="lazy" alt=""><i></i></span><span class="tx"><b></b><small></small></span>';
a.querySelector('img').src='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg';
a.querySelector('i').textContent=dur||'';a.querySelector('b').textContent=t;a.querySelector('small').textContent=s;a.onclick=fn;return a}
function fill(ul,ed){
ul.innerHTML='';
list.forEach(function(it,i){
var li=document.createElement('li');if(i===cur&&mode==='pl')li.className='on';
li.appendChild(thumbBtn(it.id,it.n||('คลิป '+(i+1)),(i===cur&&mode==='pl'?'▶ กำลังเล่น · ':'')+rng(it),it.e?fmt(it.e-it.s):'',function(){play(i)}));
if(ed&&editing){
li.appendChild(btn('mb','▲','เลื่อนขึ้น',function(){move(i,-1)}));
li.appendChild(btn('mb','▼','เลื่อนลง',function(){move(i,1)}));
li.appendChild(btn('mb del','✕','ลบ',function(){del(i)}));
}
ul.appendChild(li)})}
function render(){
fill($('list'),true);fill($('ql'),false);
$('empty').style.display=list.length?'none':'block';
$('cnt').textContent='เพลย์ลิสต์ · '+list.length+' คลิป';
$('edit').textContent=editing?'เสร็จ':'แก้ไข';head();badges()}
function move(i,d){var j=i+d;if(j<0||j>=list.length)return;var t=list[i];list[i]=list[j];list[j]=t;if(cur===i)cur=j;else if(cur===j)cur=i;save();render()}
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
$('mkb').onclick=function(){
var t=Math.floor(curT);
if(mk.s===null){mk.s=t;updMk();return}
if(t<=mk.s){toast('จุดจบต้องอยู่หลังจุดเริ่ม ลองดูต่ออีกหน่อย');return}
var it={id:mk.id,n:mk.title,s:mk.s,e:t};list.push(it);save();
toast('บันทึก '+fmt(it.s)+' – '+fmt(it.e)+' แล้ว');mk.s=null;updMk();render();
if(!it.n)ftitle(it.id,function(x){it.n=x;save();render()})};
$('mkc').onclick=function(){mk.s=null;updMk()};
$('mkd').onclick=closeWatch;
Array.prototype.forEach.call(document.querySelectorAll('[data-d]'),function(b){b.onclick=function(){var t=Math.max(0,curT+(+b.dataset.d));post({event:'command',func:'seekTo',args:[t,true]});curT=t;$('now').textContent=fmt(t)}});

function go(){
var q=$('q').value.trim();if(!q)return;sg.hidden=true;
var m=q.match(/https?:\/\/\S+/);
if(m&&vid(m[0])){var t=m[0].match(/[?&]t=(\d+)/);$('q').value='';openMark(vid(m[0]),'',t?+t[1]:0);return}
if(!getKey()){window.open(YT+'/results?search_query='+encodeURIComponent(q),'_blank');toast('ค้นใน YouTube แล้วกดแชร์ → เลือกแอปนี้');return}
addHist(q);$('q').blur();S={q:q,d:0,o:'relevance',l:''};runSearch()}
$('sb').onclick=go;
$('q').addEventListener('keydown',function(e){if(e.key==='Enter')go()});
$('nh').onclick=function(){tab('home')};
$('np').onclick=function(){tab('pl')};
function cfg(){
var v=prompt('วาง YouTube API key (เว้นว่างแล้วกดตกลง = ลบ)','');
if(v===null)return;v=v.trim();
try{if(v)localStorage.setItem(AK,v);else localStorage.removeItem(AK)}catch(e){}
toast(v?'บันทึก key แล้ว':'ลบ key แล้ว');RC={};setCat(cat<0?0:cat)}
$('key').onclick=$('hk').onclick=cfg;

$('tm').onclick=function(){
ti=(ti+1)%TM.length;clearTimeout(stopT);var m=TM[ti];
this.textContent='ตั้งเวลาหยุด: '+(m?m+' นาที':'ปิด');this.className=m?'chip on':'chip';
if(m)stopT=setTimeout(function(){closeWatch();undim();ti=0;$('tm').textContent='ตั้งเวลาหยุด: ปิด';$('tm').className='chip'},m*60000)};
function wl(){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){lock=l}).catch(function(){})}catch(e){}}
function dim(){$('dim').classList.add('show');wl()}
function undim(){$('dim').classList.remove('show');try{if(lock)lock.release()}catch(e){}lock=null}
$('sleep').onclick=dim;
var lastTap=0;
$('dim').addEventListener('click',function(){var t=Date.now();if(t-lastTap<450)undim();lastTap=t});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&$('dim').classList.contains('show'))wl()});


var st=document.createElement('style');
st.textContent='.bd{position:absolute;left:8px;top:8px;background:#2ba640;color:#fff;font-style:normal;font-size:12px;font-weight:600;padding:2px 8px;border-radius:12px}#sg{position:absolute;left:12px;right:12px;top:100%;background:var(--sf);border-radius:12px;z-index:30;max-height:55vh;overflow:auto;box-shadow:0 8px 24px #000a;padding:4px 0}.sgr{display:flex;align-items:center}.sgt{flex:1;min-width:0;padding:12px 16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sgx{padding:12px 16px;color:var(--mu)}#ft{margin-left:4px}';
document.head.appendChild(st);
function savedTxt(id){var c=list.filter(function(x){return x.id===id}).length;return c?' · ✓ บันทึกแล้ว '+c+' ช่วง':''}
function badges(){Array.prototype.forEach.call(document.querySelectorAll('.cd'),function(b){var c=list.filter(function(x){return x.id===b.dataset.id}).length,e=b.querySelector('.bd');e.hidden=!c;e.textContent='✓ บันทึกแล้ว'+(c>1?' '+c+' ช่วง':'')})}

var ft=document.createElement('button');ft.id='ft';ft.className='lnk';ft.hidden=true;ft.textContent='ตัวกรอง';
var fl=document.createElement('div');fl.id='fl';fl.className='pad';fl.hidden=true;
$('hm').after(ft);ft.after(fl);
var DT=[['ทั้งหมด',0],['วันนี้',1],['7 วัน',7],['1 เดือน',30],['3 เดือน',90],['1 ปี',365]],OD=[['ความเกี่ยวข้อง','relevance'],['ใหม่ล่าสุด','date'],['ยอดดูมากสุด','viewCount']],LN=[['ทุกความยาว',''],['ยาว (20 นาที+)','long'],['สั้น (ไม่เกิน 4 นาที)','short']];
function grp(label,opts,key){
var h=document.createElement('div');h.className='mu';h.textContent=label;fl.appendChild(h);
var r=document.createElement('div');r.className='chips';r.style.padding='4px 0 8px';
opts.forEach(function(o){var b=document.createElement('button');b.className=S[key]===o[1]?'chip on':'chip';b.textContent=o[0];b.onclick=function(){S[key]=o[1];runSearch()};r.appendChild(b)});
fl.appendChild(r)}
function flRender(){fl.innerHTML='';grp('อัปโหลดเมื่อ',DT,'d');grp('เรียงตาม',OD,'o');grp('ความยาว',LN,'l');ft.textContent='ตัวกรอง'+((S.d||S.o!=='relevance'||S.l)?' •':'')+(fl.hidden?' ▾':' ▴')}
ft.onclick=function(){fl.hidden=!fl.hidden;flRender()};
function runSearch(){
tab('home');cat=-1;catsRender();ft.hidden=false;flRender();
loadFeed(function(){return searchV(S.q,20,S)},'ผลการค้นหา: '+S.q+((S.d||S.o!=='relevance'||S.l)?' (กรองแล้ว)':''))}

function getHist(){try{return JSON.parse(localStorage.getItem(HK))||[]}catch(e){return[]}}
function setHist(a){try{localStorage.setItem(HK,JSON.stringify(a.slice(0,15)))}catch(e){}}
function addHist(q){var a=getHist().filter(function(x){return x!==q});a.unshift(q);setHist(a)}
var sg=document.createElement('div');sg.id='sg';sg.hidden=true;document.querySelector('.top').appendChild(sg);
var bt=null;
function sgRender(){
var v=$('q').value.trim().toLowerCase();
var a=getHist().filter(function(x){return !v||x.toLowerCase().indexOf(v)>-1});
sg.innerHTML='';
if(!a.length){sg.hidden=true;return}
a.forEach(function(x){
var r=document.createElement('div');r.className='sgr';
var b=document.createElement('button');b.className='sgt';b.textContent=x;
b.onclick=function(){$('q').value=x;sg.hidden=true;go()};
var d=document.createElement('button');d.className='sgx';d.textContent='✕';d.setAttribute('aria-label','ลบ');
d.onclick=function(){setHist(getHist().filter(function(y){return y!==x}));sgRender();$('q').focus()};
r.appendChild(b);r.appendChild(d);sg.appendChild(r)});
var c=document.createElement('button');c.className='lnk';c.textContent='ล้างประวัติทั้งหมด';
c.onclick=function(){setHist([]);sg.hidden=true};
sg.appendChild(c);sg.hidden=false}
$('q').addEventListener('focus',function(){clearTimeout(bt);sgRender()});
$('q').addEventListener('input',sgRender);
$('q').addEventListener('blur',function(){bt=setTimeout(function(){sg.hidden=true},250)});

load();render();catsRender();setCat(0);
(function(){
var p=new URLSearchParams(location.search);
var tx=(p.get('url')||'')+' '+(p.get('text')||'');
if(!tx.trim())return;
var m=tx.match(/https?:\/\/\S+/),id=m&&vid(m[0]);
if(id){var t=m[0].match(/[?&]t=(\d+)/);
var ttl=p.get('title')||(p.get('text')||'').replace(/https?:\/\/\S+/g,'').trim();
openMark(id,ttl,t?+t[1]:0)}
try
