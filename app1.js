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
