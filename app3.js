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
var ft=document.createElement('button');
ft.id='ft';
ft.className='lnk';
ft.hidden=true;
ft.textContent='ตัวกรอง';
var fl=document.createElement('div');
fl.id='fl';
fl.className='pad';
fl.hidden=true;
$('hm').after(ft);
ft.after(fl);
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
var sg=document.createElement('div');
sg.id='sg';
sg.hidden=true;
document.querySelector('.top').appendChild(sg);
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
load();
render();
catsRender();
setCat(0);
(function(){
var p=new URLSearchParams(location.search);
var tx=(p.get('url')||'')+' '+(p.get('text')||'');
if(!tx.trim())return;
var m=tx.match(/https?:\/\/\S+/),id=m&&vid(m[0]);
if(id){var t=m[0].match(/[?&]t=(\d+)/);
var ttl=p.get('title')||(p.get('text')||'').replace(/https?:\/\/\S+/g,'').trim();
openMark(id,ttl,t?+t[1]:0)}
try{history.replaceState(null,'',location.pathname)}catch(e){}
})();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});
