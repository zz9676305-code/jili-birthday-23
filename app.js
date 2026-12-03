'use strict';
const app=document.querySelector('#app'), modal=document.querySelector('#modal'), music=document.querySelector('#music'), sound=document.querySelector('#audio'), folder=document.querySelector('#folder');
const data=window.BIRTHDAY, years=Object.keys(data.years), levels=['问答小测试','生日祝福','我们的故事','专属来信'], en=['Q&A','BLESSING','STORY','LETTER'];
const pets=['伯恩山犬','萨摩耶','金毛','马尔济斯','加菲猫','橘猫','三花猫','布偶猫'],pairs=[[0,5],[2,6],[3,7],[1,4]];
const icons={
 sound:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15 8q5 4 0 8m3-11q8 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
 quiz:'<path fill="#dac0f5" d="M2 4h16v12H9l-4 4v-4H2z"/><path d="M8 9q0-4 4-3 3 2-1 4v1m0 2v.5"/>',
 wish:'<path fill="#ffdd95" d="m12 2 3.1 6.2 6.9 1-5 4.9 1.1 6.9-6.1-3.3L5.9 21 7 14.1 2 9.2l6.9-1z"/>',
 story:'<path fill="#c8e5dc" d="M2 6h20v15H2z"/><path fill="#fff4c6" d="m3 17 6-7 5 6 3-3 4 5"/><circle cx="17" cy="10" r="1"/>',
 letter:'<rect x="2" y="5" width="20" height="15" rx="2" fill="#f7c9d6"/><path d="m3 7 9 7 9-7"/>'
};
function svg(key,cls=''){return '<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[key]+'</svg>'}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
const key='jili23-birthday-v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
const state={done:Math.max(0,Math.min(4,Number(saved.done)||0)),answers:Array.isArray(saved.answers)?saved.answers.slice(0,3):[],wishes:[...new Set((Array.isArray(saved.wishes)?saved.wishes:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<12))],silent:saved.silent===true};
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
let screen='home',question=0,slide=0,playing=false,slides=[],slideTimer,loadTimer,audioContext,toastTimer;
let photos=[];
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3600)}
function soundUI(){const on=!music.paused&&!state.silent;const label=on?'暂停背景音乐《才二十三》':'播放背景音乐《才二十三》';sound.innerHTML=svg(on?'sound':'mute');sound.setAttribute('aria-label',label);sound.setAttribute('aria-pressed',String(on));sound.title=label;sound.classList.toggle('playing',on)}
async function playMusic(){if(state.silent)return;try{music.volume=.52;await music.play()}catch{}soundUI()}
sound.onclick=()=>{if(!music.paused){music.pause();state.silent=true}else{state.silent=false;playMusic()}save();soundUI()};
music.onplay=soundUI;music.onpause=soundUI;soundUI();
function chime(correct){if(state.silent)return;try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume().catch(()=>{});const now=audioContext.currentTime;(correct?[523.25,659.25,783.99]:[330,262]).forEach((freq,i)=>{const o=audioContext.createOscillator(),gain=audioContext.createGain(),t=now+i*.1;o.type='triangle';o.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.10,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(gain).connect(audioContext.destination);o.start(t);o.stop(t+.19)})}catch{}}
function pet(id,caption=false,locked=false){return '<figure class="'+(locked?'unseen':'')+'"><img alt="'+pets[id]+'" src="assets/pet-'+id+'.png">'+(caption?'<figcaption>'+pets[id]+'</figcaption>':'')+'</figure>'}
function group(ids,caption=false){return '<div class="mascots">'+ids.map(i=>pet(i,caption)).join('')+'</div>'}
function btn(text,action,cls='main-button',off=false){return '<button class="'+cls+'" data-act="'+action+'" '+(off?'disabled':'')+'>'+text+'</button>'}
function panel(k,title,content,extra=''){const label=Number.isInteger(k)?'LEVEL 0'+(k+1)+' · '+en[k]:k;return '<section class="panel '+extra+'"><div class="panel-top"><span class="eyebrow">'+label+'</span>'+btn('‹ 关卡地图','map','back')+'</div><h2>'+title+'</h2>'+content+'</section>'}
function leave(){clearTimeout(openingTimer);clearInterval(loadTimer);clearTimeout(slideTimer);playing=false;if(modal.open)modal.close()}
function page(name,html){if(screen!==name){leave();window.scrollTo(0,0)}screen=name;document.body.dataset.screen=name;app.innerHTML=html}
function home(){page('home','<section class="home"><div class="titles"><p class="recipient">♡ FOR 卞吉利 ♡</p><h1 aria-label="Happy Birthday!!"><img class="happy" src="assets/happy.png" alt=""><img class="birthday" src="assets/birthday.png" alt=""></h1></div><button class="enter" data-act="enter" aria-label="ENTER，进入生日派对">ENTER <span class="triangle" aria-hidden="true"></span></button></section>')}
function loading(){playMusic();page('loading','<section class="panel loading"><span class="eyebrow">♡ 1206 ♡</span>'+group([1,4])+'<h2 style="font:700 22px monospace">Loading memories...</h2><div class="meter"><i id="loadbar"></i></div><strong id="loadval">0%</strong></section>');const start=performance.now();loadTimer=setInterval(()=>{const f=Math.min(1,(performance.now()-start)/1400);document.querySelector('#loadbar').style.width=f*100+'%';document.querySelector('#loadval').textContent=Math.floor(f*1206)+'%';if(performance.now()-start>2000)map()},45)}
function map(){page('map','<section class="panel"><div class="panel-top"><span class="eyebrow">✦ LEVEL SELECT</span><span class="steps">'+state.done+' / 4</span></div><h2>生日关卡地图</h2><div class="level-grid">'+levels.map((name,i)=>'<button class="level" data-level="'+i+'" '+(i>state.done?'disabled':'')+'><span class="icon">'+svg(['quiz','wish','story','letter'][i])+'</span><span><small>0'+(i+1)+' · '+en[i]+'</small><strong>'+name+'</strong></span>'+(i>state.done?svg('lock','lock'):'')+'</button>').join('')+'</div><div class="collectline"><b>猫狗伙伴</b><span class="steps">'+state.done*2+' / 8</span></div><div class="mascots">'+pairs.flatMap((pair,l)=>pair.map(i=>pet(i,false,l>=state.done))).join('')+'</div>'+(state.done===4?'<div class="center" style="margin-top:20px">'+btn('重温结语','final','secondary')+'</div>':'')+'</section>')}
function openLevel(i){if(i>state.done)return;if(i===0){question=0;quiz()}if(i===1)wishes();if(i===2)startStory();if(i===3)letter()}
function quiz(){const q=data.quiz[question],answer=state.answers[question],answered=Number.isInteger(answer);page('quiz',panel(0,'默契小测试','<div class="progress-line"><span class="steps">QUESTION 0'+(question+1)+' / 03</span></div><h3>'+esc(q.q)+'</h3><div class="questions">'+q.opts.map((x,i)=>'<button class="option '+(answer===i?'selected':'')+'" aria-pressed="'+(answer===i)+'" data-answer="'+i+'"><span>'+String.fromCharCode(65+i)+'</span>'+esc(x)+'</button>').join('')+'</div>'+(answered?'<div class="feedback" role="status"><strong>'+(q.correct.includes(answer)?'✦ 答对啦！':'♡ 小Z想说')+'</strong>'+esc(q.feedback[answer])+'</div>':'')+'<div class="bottom-nav">'+btn('上一题','qprev','secondary',question===0)+btn(question<2?'下一题':'完成问答','qnext','main-button',!answered)+'</div>'))}
const starSvg=col=>'<svg aria-hidden="true" viewBox="0 0 64 64"><path fill="'+col+'" stroke="#a37591" stroke-width="2.2" stroke-linejoin="round" d="m32 3 9 17 19 4-13 15 2 20-17-9-18 9 3-20L3 24l20-4z"/><path fill="none" stroke="#fff6d8" stroke-width="2" d="m11 26 15-3 6-13"/></svg>';
function wishes(){const n=state.wishes.length;page('wishes',panel(1,'祝福收藏册','<div class="progress-line"><span>点亮星星，读小Z送你的祝福。</span><b class="steps">'+n+' / 12</b></div><div class="stars-grid">'+data.wishes.map((_,i)=>{const got=state.wishes.includes(i);return '<button class="wishstar" data-wish="'+i+'" aria-label="祝福 '+(i+1)+(got?'，已收藏':'，待收藏')+'">'+starSvg(got?'#f2bfd7':'#ffde91')+'<span>'+String(i+1).padStart(2,'0')+'</span></button>'}).join('')+'</div><div class="center">'+(n===12?btn('祝福已集齐 · 完成本关','wend'):'<span class="meta">♡ '+n+' / 12 ♡</span>')+'</div>'))}
function showWish(i){const got=state.wishes.includes(i);modal.innerHTML='<div class="panel-top"><span class="eyebrow">✦ WISH '+String(i+1).padStart(2,'0')+' / 12</span>'+btn('关闭','close','back')+'</div><p class="wish-text">'+esc(data.wishes[i])+'</p><div class="modal-nav"><button data-collect="'+i+'" class="main-button">'+(got?'♡ 已收藏':'♡ 收藏这份祝福')+'</button></div>';if(!modal.open)modal.showModal()}
function complete(i){state.done=Math.max(state.done,i+1);save();if(i===3){final();return}page('reward',panel('LEVEL 0'+(i+1)+' · COMPLETE',i===1?'祝福已全部收集！':levels[i]+'已完成','<p class="sub">两位新伙伴来陪你过生日啦。</p>'+group(pairs[i],true)+btn('继续前往下一关','next-'+(i+1)),'center reward'))}
const filenameOrder = new Intl.Collator('zh-CN', {numeric:true, sensitivity:'base'});
const photoInterval = 2500;
const imageExtension = /\.(?:jpe?g|png|webp|gif|avif|bmp|jfif)$/i;
const yearFolder = /^(202[2-6])(?:年)?(?:$|[\s._-]*(?:上半年|下半年|上半年度|下半年度|上学期|下学期|H[12]|[12]H)$)/i;

function albumLocation(path, fallbackYear, name) {
  const parts = path.replaceAll('\\','/').split('/');
  const dirs = parts.slice(0,-1);
  const yearIndex = dirs.findIndex(part => yearFolder.test(part));
  const year = yearIndex >= 0 ? dirs[yearIndex].match(yearFolder)[1] : String(fallbackYear || '');
  let half = 0;
  if (year === '2025') {
    const labels = [...dirs.slice(Math.max(0,yearIndex)).reverse(), name];
    for (const label of labels) {
      if (/上半[年岁]|上学期|(?:^|[^a-z0-9])(?:h1|1h)(?:$|[^a-z0-9])/i.test(label)) {half=1;break}
      if (/下半[年岁]|下学期|(?:^|[^a-z0-9])(?:h2|2h)(?:$|[^a-z0-9])/i.test(label)) {half=2;break}
      const month = label.match(/2025(?:年|[.\s_-])?(0[1-9]|1[0-2]|[1-9](?=月|[.\s_-]))/) || label.match(/(?:^|\D)(0?[1-9]|1[0-2])月/);
      if (month) {half=Number(month[1])<=6?1:2;break}
    }
  }
  return {year,half,path,name};
}

function rebuild() {
  slides = [];
  for (const year of years) {
    const list = photos.filter(p=>p.year===year).sort((a,b)=>
      (a.half||3)-(b.half||3) || filenameOrder.compare(a.name,b.name) || filenameOrder.compare(a.path,b.path));
    if (list.length) list.forEach((p,i)=>slides.push({...p,index:i+1,total:list.length}));
    else slides.push({year,total:0});
  }
}
function startStory(){rebuild();slide=0;page('story','');playing=true;drawStory();scheduleSlide()}
function scheduleSlide() {
  clearTimeout(slideTimer);
  if (!playing || screen!=='story' || document.hidden) return;
  slideTimer = setTimeout(()=>{
    if (slide===slides.length-1) playing=false;
    else slide++;
    drawStory();
    scheduleSlide();
  },photoInterval);
}
function moveSlide(n){slide=Math.max(0,Math.min(slides.length-1,n));drawStory();scheduleSlide()}
function drawStory() {
  const s=slides[slide];
  const previous=document.querySelector('#photo');
  const previousURL=previous?.complete && previous.naturalWidth ? previous.getAttribute('src') : '';
  const yearTitle=s.year+' 年'+(s.half?' · '+(s.half===1?'上半年':'下半年'):'');
  const image=s.url
    ? '<img id="photo" alt="'+esc(yearTitle+' · '+s.name)+'" src="'+esc(s.url)+'">'
    : '<span class="year-label">'+s.year+'</span>';
  const photo='<div class="photo-wrap '+(s.url?'':'empty')+'">'+image+'</div>';
  const nav='<div class="year-nav">'+years.map(y=>'<button class="year-chip '+(s.year===y?'active':'')+'" data-year="'+y+'">'+y+'</button>').join('')+'</div>';
  const caption='<div class="progress-line"><b>'+yearTitle+'</b><span class="steps">'+(s.total?s.index+' / '+s.total:'年度回忆')+'</span></div><p class="memory">'+esc(data.years[s.year])+'</p>';
  const controls='<div class="toolbar">'+btn('上一张','sprev','secondary',slide===0)+btn(playing?'Ⅱ 暂停':'▷ 播放','stoggle','secondary')+btn('下一张','snext','secondary',slide===slides.length-1)+'</div>';
  const tools='<div class="photo-tools">'+((window.BIRTHDAY_PHOTOS || []).length ? '' : btn(photos.length?'更换照片文件夹':'选择 photo 文件夹','folder','link-button'))+(slide===slides.length-1?btn('看完相册','send'):'')+'</div>';
  page('story',panel(2,'我们的故事',photo+nav+caption+controls+tools+(!photos.length?'<p class="photo-hint">当前展示年度扉页。选择电脑里的 photo 文件夹，就能看到你们的照片。</p>':'')));
  const img=document.querySelector('#photo');
  if (img) {
    if (previousURL && previousURL!==s.url) {
      const ghost = previous.cloneNode();
      ghost.removeAttribute('id'); ghost.alt=''; ghost.className='photo-out';
      img.before(ghost);
      const remove=()=>ghost.remove();
      ghost.addEventListener('animationend',remove,{once:true});
      setTimeout(remove,550);
    }
    img.onerror=()=>{img.parentNode.classList.add('empty');img.outerHTML='<span class="photo-hint">这张照片暂时无法显示</span>'};
  }
  if (playing && slides[slide+1]?.url) {const next=new Image();next.src=slides[slide+1].url}
}
function getDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('jili23-album-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('album');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function albumDB(action,items){const db=await getDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('album',action==='read'?'readonly':'readwrite'),store=tx.objectStore('album'),req=action==='read'?store.get('photos'):store.put(items,'photos');tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
let albumGeneration=0;
function installFiles(items) {
  photos.filter(p=>p.url.startsWith('blob:')).forEach(p=>URL.revokeObjectURL(p.url));
  photos=items.map(p=>({...albumLocation(p.path||p.file.webkitRelativePath||p.name,p.year,p.name),url:URL.createObjectURL(p.file)}));
}
photos = (window.BIRTHDAY_PHOTOS || []).map(p=>{
  let path=p.path;
  if (!path) {try{path=decodeURIComponent(p.url)}catch{path=p.name}}
  return {...albumLocation(path,p.year,p.name),url:p.url};
}).filter(p=>years.includes(p.year));
folder.onchange=async()=>{
  const files=Array.from(folder.files);folder.value='';
  if(!files.length)return;
  const selected=[];
  for (const file of files) {
    if (!imageExtension.test(file.name)) continue;
    const info=albumLocation(file.webkitRelativePath,'',file.name);
    if(years.includes(info.year)) selected.push({...info,file});
  }
  if(!selected.length){toast('请选择含有 2022 至 2026 年份子文件夹的 photo 文件夹。');return}
  albumGeneration++;installFiles(selected);
  if(screen==='story')startStory();
  toast('已载入 '+photos.length+' 张照片');
  try{await albumDB('write',selected)}catch{toast('本次已载入照片，下次打开可重新选择文件夹。')}
};
if(!photos.length&&window.indexedDB){const generation=albumGeneration;albumDB('read').then(items=>{if(!items?.length||generation!==albumGeneration)return;installFiles(items);if(screen==='story')startStory()}).catch(()=>{})}
let openingTimer;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function letter() {
  page('envelope',panel(3,'专属来信',`
    <div class="mail-stage">
      <button class="envelope" type="button" data-act="unseal" aria-label="打开生日信，向上滑或点击">
        <span class="env-shadow"></span>
        <span class="env-body"></span>
        <span class="env-note"><i>♡</i></span>
        <span class="env-pocket"></span>
        <span class="env-flap"></span>
        <span class="wax"><span>♡</span></span>
        <span class="env-address">To 卞吉利</span>
      </button>
      <div class="gesture" aria-hidden="true"><span>⌃</span></div>
      <p class="gesture-hint">向上滑，拆开小Z的来信</p>
    </div>`,'mail-panel'));
  const envelope=app.querySelector('.envelope');
  let startY, distance=0, pointer, dragged=false;
  envelope.addEventListener('pointerdown',event=>{
    if (event.button!==0 || pointer!=null) return;
    pointer=event.pointerId; startY=event.clientY; distance=0; dragged=false;
    envelope.setPointerCapture(pointer);
  });
  envelope.addEventListener('pointermove',event=>{
    if (pointer!==event.pointerId) return;
    distance=startY-event.clientY;
    if (Math.abs(distance)>8) dragged=true;
    envelope.style.setProperty('--pull',Math.min(28,Math.max(0,distance*.35))+'px');
  });
  function release(event) {
    if (event.pointerId!==pointer) return;
    pointer=null;
    envelope.style.removeProperty('--pull');
    if (event.type==='pointerup' && distance>=38) unseal();
  }
  envelope.addEventListener('pointerup',release);
  envelope.addEventListener('pointercancel',release);
  envelope.addEventListener('click',event=>{if(dragged&&event.detail){event.stopPropagation();dragged=false}});
  envelope.addEventListener('wheel',event=>{if(event.deltaY<-12){event.preventDefault();unseal()}},{passive:false});
}
function unseal() {
  const stage=app.querySelector('.mail-stage');
  if (!stage || stage.classList.contains('opening')) return;
  stage.classList.add('opening');
  stage.querySelector('.envelope').disabled=true;
  openingTimer=setTimeout(()=>{
    if (screen!=='envelope') return;
    const lines=data.letter;
    const linesHTML=lines.slice(0,-2).map((line,i)=>'<p style="--order:'+(i+1)+'">'+esc(line)+'</p>').join('');
    page('letter',panel(3,'专属来信','<article class="letter" tabindex="-1" aria-label="小Z的生日信"><span class="paper-corner" aria-hidden="true">✦</span><p class="dear">TO：My Dear</p>'+linesHTML+
      '<div class="birthday-line" style="--order:6">'+esc(lines.at(-2))+'</div><p class="signature" style="--order:7">'+esc(lines.at(-1))+'</p></article><div class="bottom-nav">'+btn('收下这封信','lend')+'</div>','opened-letter'));
    app.querySelector('.letter').focus({preventScroll:true});
  },reducedMotion.matches?0:1020);
}
function final() {
  page('final', `<section class="ending">
    <article class="ending-message">
      <h2>地球online：</h2>
      <p>亲爱的玩家，恭喜你成功开启第23章，请继续向前探索主线，解锁更多剧情，触发特殊彩蛋。</p>
      <p>祝您游戏愉快，生活顺利！</p>
    </article>
    <button class="circle ending-back" data-act="map" aria-label="返回关卡地图"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m10 5-7 7 7 7m-7-7h11a5 5 0 0 1 5 5"/></svg></button>
  </section>`);
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.act;
 if('level'in b.dataset){openLevel(+b.dataset.level);return}
 if('answer'in b.dataset){const i=+b.dataset.answer;state.answers[question]=i;save();const q=data.quiz[question],correct=q.correct.includes(i);chime(correct);quiz();modal.innerHTML='<div class="panel-top"><span class="eyebrow">Q&A · 0'+(question+1)+' / 03</span>'+btn('关闭','close','back')+'</div><h3>'+(correct?'✦ 答对啦！':'♡ 小Z想说')+'</h3><p class="wish-text">'+esc(q.feedback[i])+'</p><div class="center">'+btn('收下这句悄悄话','close')+'</div>';modal.showModal();return}
 if('wish'in b.dataset){showWish(+b.dataset.wish);return}
 if('year'in b.dataset){moveSlide(slides.findIndex(s=>s.year===b.dataset.year));return}
 if(a==='unseal')unseal();if(a==='enter')loading();if(a==='map')map();if(a==='qprev'&&question>0){question--;quiz()}if(a==='qnext'&&Number.isInteger(state.answers[question])){if(question===2)complete(0);else{question++;quiz()}}
 if(a==='wend'&&state.wishes.length===12)complete(1);if(a?.startsWith('next-'))openLevel(+a.slice(5));if(a==='sprev')moveSlide(slide-1);if(a==='snext')moveSlide(slide+1);
 if(a==='stoggle'){if(!playing&&slide===slides.length-1)slide=0;playing=!playing;drawStory();scheduleSlide()}if(a==='folder'){playing=false;drawStory();scheduleSlide();folder.click()}
 if(a==='send'&&slide===slides.length-1)complete(2);if(a==='lend')complete(3);if(a==='final')final()});
modal.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.act==='close'){modal.close();return}if(b&&'collect'in b.dataset){const i=+b.dataset.collect;if(!state.wishes.includes(i)){state.wishes.push(i);save();chime(true)}modal.close();wishes();app.querySelector('[data-wish="'+i+'"]')?.focus();const star=app.querySelector('[data-wish="'+i+'"]');star?.classList.add('just-lit');if(state.wishes.length===12)toast('♡ 12 / 12 · 祝福已全部收集！')}});
document.querySelector('#brand').onclick=()=>home();document.addEventListener('visibilitychange',scheduleSlide);
const dust=document.querySelector('.stardust');for(let i=0;i<21;i++){const s=document.createElement('i');s.textContent=i%4?'✦':'✧';s.style.cssText='left:'+((i*37+8)%99)+'%;top:'+((i*21+7)%94)+'%;font-size:'+(7+i%5*2)+'px;animation-delay:-'+i%4+'s';dust.append(s)}
home();
