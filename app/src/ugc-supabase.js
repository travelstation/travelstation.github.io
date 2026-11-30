/* ---------- 여행자 사진 공유 (Supabase) ---------- */
const SB_URL='https://fwxmiqrtzcjlnyuvlbxw.supabase.co',SB_KEY='sb_publishable_BCFYm7FXxsuuWh4cFyeFuQ_5Bc0e85L';
const CONTACT_EMAIL=(window.APP_CONFIG||{}).contactEmail||'';
const TAGK=['sea','green','snow','city','old','food','rest','warm'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sb=null,ME=null,PROFILE=null,dbState='loading',POSTS=[],NICK={},MYH=new Set(),MYR=new Set(),BLOCKED=new Set(),lastLoad=0;
const visPosts=()=>POSTS.filter(p=>!BLOCKED.has(p.uid));
const hearts=k=>(POSTS.find(p=>p.key===k)||{}).hearts||0;
const canUp=()=>!!sb&&dbState==='ok';
const photoUrl=path=>sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
function cleanPost(r){return{id:r.id,key:r.id,uid:r.user_id,dest:D.some(d=>d.id===r.dest)?r.dest:'etc',place:String(r.place||'').slice(0,30),text:String(r.body||'').slice(0,60),tags:(r.tags||[]).filter(t=>TAGK.includes(t)),path:r.photo_path,hearts:r.heart_count||0,ts:Date.parse(r.created_at)||0}}
async function loadPosts(force){if(!sb)return;if(!force&&Date.now()-lastLoad<30000)return;lastLoad=Date.now();
  const tm=setTimeout(()=>{if(dbState==='loading'){dbState='slow';refreshUGC()}},10000);
  const {data,error}=await sb.from('posts').select('id,user_id,dest,place,body,tags,photo_path,heart_count,created_at').order('created_at',{ascending:false}).limit(300);
  clearTimeout(tm);if(error){dbState=POSTS.length?'ok':'off';refreshUGC();return}
  POSTS=data.map(cleanPost);dbState='ok';
  const ids=[...new Set(POSTS.map(p=>p.uid))].filter(i=>!(i in NICK));
  if(ids.length){const r=await sb.from('profiles').select('user_id,nickname').in('user_id',ids);(r.data||[]).forEach(x=>{NICK[x.user_id]=x.nickname})}
  refreshUGC()}
async function initSB(){if(!window.supabase){dbState='off';refreshUGC();return}
  try{sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
    const {data:{session}}=await sb.auth.getSession();if(session)await afterLogin(session.user);
    await loadPosts(true)}catch(e){dbState='off';refreshUGC()}}
async function afterLogin(user){ME=user.id;
  const [p,h,r,b]=await Promise.all([sb.from('profiles').select('nickname').eq('user_id',ME).maybeSingle(),sb.from('hearts').select('post_id').eq('user_id',ME),sb.from('reports').select('post_id').eq('user_id',ME),sb.from('blocks').select('blocked_id').eq('user_id',ME)]);
  PROFILE=p.data||null;MYH=new Set((h.data||[]).map(x=>x.post_id));MYR=new Set((r.data||[]).map(x=>x.post_id));BLOCKED=new Set((b.data||[]).map(x=>x.blocked_id))}
// 사진 올리기·좋아요·신고·차단을 처음 할 때만 익명 계정을 만들고, 닉네임과 약관 동의를 받아요
async function ensureMember(){if(!sb)throw new Error('off');
  if(!ME){const {data,error}=await sb.auth.signInAnonymously();if(error)throw error;await afterLogin(data.user)}
  if(!PROFILE){const ok=await askJoin();if(!ok)return false}
  return true}
function askJoin(){return new Promise(res=>{const o=$('joinOver');$('jNick').value='';$('jAge').checked=$('jTerms').checked=$('jPriv').checked=false;$('jErr').textContent='';o.hidden=false;o.scrollTop=0;
  $('jCancel').onclick=()=>{o.hidden=true;res(false)};
  $('jOk').onclick=async()=>{const n=$('jNick').value.trim();if(n.length<1||n.length>12){$('jErr').textContent='닉네임은 1~12자로 정해 주세요.';return}
    if(!$('jAge').checked||!$('jTerms').checked||!$('jPriv').checked){$('jErr').textContent='필수 항목에 모두 동의해 주세요.';return}
    $('jOk').disabled=true;const {error}=await sb.from('profiles').insert({user_id:ME,nickname:n});$('jOk').disabled=false;
    if(error){$('jErr').textContent='저장하지 못했어요. 잠시 후 다시 시도해 주세요.';return}
    PROFILE={nickname:n};NICK[ME]=n;o.hidden=true;res(true)}})}
async function member(){try{return await ensureMember()}catch(e){toast('지금은 연결할 수 없어요. 인터넷 연결을 확인해 주세요.');return false}}
function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{el.hidden=true},2600)}
function dbMsg(){return dbState==='off'?'지금은 여행자 사진을 불러올 수 없어요. 인터넷 연결을 확인해 주세요.':dbState==='loading'?'여행자 사진을 불러오는 중이에요…':dbState==='slow'?'사진을 불러오는 데 시간이 걸리고 있어요.':''}
function commScore(d){let s=0;for(const p of visPosts())if(p.dest===d.id){const ov=p.tags.reduce((a,t)=>a+(u[t]||0),0);s+=(1+p.hearts*.5)*(.2+ov*.1)}return Math.min(3,s)}
function topComm(id){const p=visPosts().filter(p=>p.dest===id).sort((a,b)=>b.hearts-a.hearts||b.ts-a.ts)[0];return p?{...p,url:photoUrl(p.path)}:null}
function postHTML(p){const mine=p.uid===ME,on=MYH.has(p.id),rep=MYR.has(p.id);
  return `<article class="post"><div class="pimg sm"><img src="${esc(photoUrl(p.path))}" alt="${esc(p.place)} 사진" loading="lazy"></div><div class="pb"><b>${esc(p.place)}</b>${p.text?`<p>${esc(p.text)}</p>`:''}${p.tags.length?`<p class="tg">${p.tags.map(t=>'#'+TW[t]).join(' ')}</p>`:''}
  <div class="pa"><button type="button" class="heart${on?' on':''}" data-heart="${p.id}" aria-pressed="${on}">♥ ${p.hearts}</button><span class="by">${esc(NICK[p.uid]||'여행자')}${mine?' (나)':''}</span>
  ${mine?`<button type="button" class="lnk" data-del="${p.id}">삭제</button>`:`<button type="button" class="lnk" data-more="${p.id}" aria-label="신고 또는 차단">${rep?'신고함 · ':''}더보기</button>`}</div></div></article>`}
function bindFeed(root){
  root.querySelectorAll('[data-heart]').forEach(b=>b.onclick=async()=>{if(!(await member()))return;sfx('tap');const id=b.dataset.heart,p=POSTS.find(x=>x.id===id);if(!p)return;
    const on=MYH.has(id);on?MYH.delete(id):MYH.add(id);p.hearts+=on?-1:1;refreshUGC();
    const r=on?await sb.from('hearts').delete().eq('post_id',id).eq('user_id',ME):await sb.from('hearts').insert({post_id:id,user_id:ME});
    if(r.error){on?MYH.add(id):MYH.delete(id);p.hearts+=on?1:-1;refreshUGC()}});
  root.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{sfx('tap');openMore(b.dataset.more)});
  root.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='정말 삭제할까요?';return}
    const p=POSTS.find(x=>x.id===b.dataset.del);if(!p)return;const r=await sb.from('posts').delete().eq('id',p.id);if(r.error){toast('삭제하지 못했어요.');return}
    await sb.storage.from('photos').remove([p.path]);POSTS=POSTS.filter(x=>x.id!==p.id);toast('사진을 삭제했어요.');refreshUGC()})}
function openMore(id){const p=POSTS.find(x=>x.id===id);if(!p)return;const o=$('moreOver');$('mWho').textContent=(NICK[p.uid]||'여행자')+'님의 사진';
  $('mReasons').innerHTML=['부적절하거나 불쾌한 사진','스팸·광고','저작권 침해(남의 사진)','개인정보·얼굴 노출','기타'].map((r,i)=>`<label class="rad"><input type="radio" name="rr" value="${esc(r)}"${i?'':' checked'}><span>${r}</span></label>`).join('');
  $('mReport').disabled=MYR.has(id);$('mReport').textContent=MYR.has(id)?'이미 신고했어요':'신고하기';o.hidden=false;
  $('mReport').onclick=async()=>{if(!(await member()))return;const reason=(o.querySelector('input[name=rr]:checked')||{}).value||'';
    const r=await sb.from('reports').insert({post_id:id,user_id:ME,reason});if(r.error&&r.error.code!=='23505'){toast('신고하지 못했어요. 잠시 후 다시 시도해 주세요.');return}
    MYR.add(id);o.hidden=true;toast('신고를 받았어요. 검토 후 조치할게요.');refreshUGC()};
  $('mBlock').onclick=async()=>{if(!(await member()))return;if(p.uid===ME)return;
    const r=await sb.from('blocks').insert({user_id:ME,blocked_id:p.uid});if(r.error&&r.error.code!=='23505'){toast('차단하지 못했어요.');return}
    BLOCKED.add(p.uid);o.hidden=true;toast('차단했어요. 이 사용자의 사진은 더 이상 보이지 않아요.');refreshUGC()};
  $('mClose').onclick=()=>{o.hidden=true}}
function renderUGC(tb,d){const ps=visPosts().filter(p=>p.dest===d.id).sort((a,b)=>b.hearts-a.hearts||b.ts-a.ts);
  const sim=visPosts().filter(p=>p.dest==='etc').map(p=>[p,p.tags.reduce((a,t)=>a+(u[t]||0),0)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]);
  const msg=dbMsg()||(ps.length?`여행자 ${ps.length}명이 ${d.n} 사진을 추천했어요.`:`아직 ${d.n} 사진이 없어요. 첫 번째로 추천해 주세요!`);
  tb.innerHTML=`<div class="ugchead"><p>${esc(msg)}</p>${canUp()?'<button type="button" class="mini" id="ugUp">이곳 사진 올리기</button>':''}</div><div class="feed">${ps.map(postHTML).join('')}</div>${sim.length?`<h4 class="simh">비슷한 느낌의 숨은 여행지</h4><div class="feed">${sim.map(postHTML).join('')}</div>`:''}`;
  bindFeed(tb);const b=$('ugUp');if(b)b.onclick=()=>{sfx('tap');openUp(d.id)};loadPosts()}
function renderAlbum(){const f=$('alFilter').value,sort=$('alSort').value;let ps=visPosts().filter(p=>!f||p.dest===f);
  ps=sort==='new'?ps.sort((a,b)=>b.ts-a.ts):ps.sort((a,b)=>b.hearts-a.hearts||b.ts-a.ts);
  $('alSub').textContent=dbMsg()||(visPosts().length?`여행자들이 올린 사진 ${visPosts().length}장`:'아직 올라온 사진이 없어요. 첫 사진의 주인공이 되어 주세요!');
  $('alUp').hidden=!canUp();$('feed').innerHTML=ps.map(postHTML).join('')||(dbState==='ok'&&visPosts().length?'<p class="note">이 조건에 맞는 사진이 없어요.</p>':'');bindFeed($('feed'))}
function refreshUGC(){if(!$('alOver').hidden)renderAlbum();if(scene==='dest'&&tab==='ugc'&&$('tb')){const st=panelEl.scrollTop;renderUGC($('tb'),cur);panelEl.scrollTop=st}}
const destOpts=()=>D.map(d=>`<option value="${d.id}">${d.n} (${d.r})</option>`).join('');
$('alFilter').innerHTML='<option value="">모든 여행지</option>'+destOpts()+'<option value="etc">숨은 여행지 (직접 입력)</option>';
$('upDest').innerHTML='<option value="">여행지를 골라 주세요</option>'+destOpts()+'<option value="etc">목록에 없어요 (직접 입력)</option>';
$('upTags').innerHTML=TAGK.map(t=>`<button type="button" class="chip" data-t="${t}" aria-pressed="false">${TW[t]}</button>`).join('');
$('upTags').querySelectorAll('.chip').forEach(c=>c.onclick=()=>{const on=c.getAttribute('aria-pressed')!=='true';c.setAttribute('aria-pressed',on);c.classList.toggle('on',on);sfx('tap')});
function openAlbum(){audioInit();sfx('page');$('alOver').hidden=false;$('alOver').scrollTop=0;renderAlbum();loadPosts()}
$('alFilter').onchange=renderAlbum;$('alSort').onchange=renderAlbum;
$('alClose').onclick=()=>{sfx('tap');$('alOver').hidden=true};$('alUp').onclick=()=>{sfx('tap');openUp('')};
let upFile=null;
async function openUp(dest){if(!(await member()))return;upFile=null;$('upFile').value='';$('upPrev').hidden=true;$('dropTxt').hidden=false;$('upDest').value=dest||'';$('placeWrap').hidden=dest!=='etc';$('upPlace').value='';$('upText').value='';$('upOk').checked=false;$('upErr').textContent='';
  $('upTags').querySelectorAll('.chip').forEach(c=>{c.classList.remove('on');c.setAttribute('aria-pressed','false')});$('upSend').disabled=false;$('upSend').textContent='올리기';$('upOver').hidden=false;$('upOver').scrollTop=0}
$('upDest').onchange=()=>{$('placeWrap').hidden=$('upDest').value!=='etc'};
$('upFile').onchange=()=>{const f=$('upFile').files[0];if(!f)return;if(!/^image\//.test(f.type)){$('upErr').textContent='사진 파일만 올릴 수 있어요.';return}upFile=f;const p=$('upPrev');p.src=URL.createObjectURL(f);p.hidden=false;$('dropTxt').hidden=true;$('upErr').textContent=''};
$('upCancel').onclick=()=>{sfx('tap');$('upOver').hidden=true};
async function shrink(f){let src,w,h;try{src=await createImageBitmap(f);w=src.width;h=src.height}catch(e){const im=new Image();im.src=URL.createObjectURL(f);await im.decode();src=im;w=im.naturalWidth;h=im.naturalHeight}
  const r=Math.min(1,1280/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*r);c.height=Math.round(h*r);c.getContext('2d').drawImage(src,0,0,c.width,c.height);
  return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('encode')),'image/jpeg',.82))}
$('upSend').onclick=async()=>{const dest=$('upDest').value,place=$('upPlace').value.trim(),text=$('upText').value.trim(),tags=[...$('upTags').querySelectorAll('.chip.on')].map(c=>c.dataset.t),err=$('upErr');
  if(!upFile){err.textContent='사진을 먼저 골라 주세요.';return}if(!dest){err.textContent='어느 여행지인지 골라 주세요.';return}if(dest==='etc'&&!place){err.textContent='장소 이름을 적어 주세요.';return}if(!$('upOk').checked){err.textContent='직접 찍은 사진인지 확인하고 동의에 체크해 주세요.';return}
  const b=$('upSend');b.disabled=true;b.textContent='올리는 중…';err.textContent='';
  try{const blob=await shrink(upFile),path=ME+'/'+Date.now()+'.jpg';
    const up=await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
    const ins=await sb.from('posts').insert({dest,place:dest==='etc'?place:D.find(d=>d.id===dest).n,body:text,tags,photo_path:path}).select('id,user_id,dest,place,body,tags,photo_path,heart_count,created_at').single();
    if(ins.error){await sb.storage.from('photos').remove([path]);throw ins.error}
    POSTS.unshift(cleanPost(ins.data));sfx('arrive');$('upOver').hidden=true;toast('사진을 올렸어요! 고마워요.');refreshUGC()}
  catch(e){b.disabled=false;b.textContent='올리기';const m=String(e&&e.message||'');
    err.textContent=m.includes('daily_limit')?'사진은 하루에 10장까지 올릴 수 있어요.':m.includes('bad_words')?'사용할 수 없는 단어가 들어 있어요. 문구를 바꿔 주세요.':m.toLowerCase().includes('size')?'사진 용량이 너무 커요.':'사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.'}};

/* ---------- 메뉴: 소리·약관·차단 관리·문의·계정 삭제 ---------- */
$('menuBtn').onclick=()=>{audioInit();sfx('page');$('sndToggle').textContent=AU.on?'소리 끄기':'소리 켜기';$('mNickLine').textContent=PROFILE?`닉네임: ${PROFILE.nickname}`:'아직 사진을 올린 적이 없어요.';$('menuOver').hidden=false};
$('menuClose').onclick=()=>{sfx('tap');$('menuOver').hidden=true};
$('sndToggle').onclick=()=>{audioInit();AU.on=!AU.on;$('sndToggle').textContent=AU.on?'소리 끄기':'소리 켜기';if(AU.ac)AU.master.gain.setTargetAtTime(AU.on?.9:0,now(),.25);if(AU.on)sfx('tap')};
document.querySelectorAll('[data-doc]').forEach(b=>b.onclick=()=>{sfx('page');$('docFrame').src=b.dataset.doc;$('docTitle').textContent=b.textContent;$('docOver').hidden=false});
$('docClose').onclick=()=>{$('docOver').hidden=true;$('docFrame').src='about:blank'};
$('contactBtn').onclick=()=>{if(CONTACT_EMAIL)location.href='mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent('[여행 정거장] 문의')};$('contactAddr').textContent=CONTACT_EMAIL||'준비 중';
$('blockedBtn').onclick=async()=>{sfx('page');const o=$('blkOver'),list=$('blkList');o.hidden=false;
  if(!BLOCKED.size){list.innerHTML='<p class="note">차단한 사용자가 없어요.</p>';return}
  const ids=[...BLOCKED],r=await sb.from('profiles').select('user_id,nickname').in('user_id',ids);(r.data||[]).forEach(x=>{NICK[x.user_id]=x.nickname});
  list.innerHTML=ids.map(i=>`<div class="blkrow"><span>${esc(NICK[i]||'여행자')}</span><button type="button" class="mini" data-unblock="${esc(i)}">차단 해제</button></div>`).join('');
  list.querySelectorAll('[data-unblock]').forEach(b=>b.onclick=async()=>{const r=await sb.from('blocks').delete().eq('user_id',ME).eq('blocked_id',b.dataset.unblock);if(!r.error){BLOCKED.delete(b.dataset.unblock);b.closest('.blkrow').remove();loadPosts(true)}})};
$('blkClose').onclick=()=>{$('blkOver').hidden=true};
$('delAcct').onclick=async()=>{const b=$('delAcct');if(!ME){toast('삭제할 계정 정보가 없어요. 이 기기의 여권 기록만 지울게요.');try{localStorage.removeItem('trip-stamps')}catch(e){}stamps=[];updPass();return}
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='정말 삭제할까요? 올린 사진도 모두 지워져요';return}
  b.disabled=true;try{const mine=POSTS.filter(p=>p.uid===ME).map(p=>p.path);const own=await sb.storage.from('photos').list(ME,{limit:1000});const paths=[...new Set([...mine,...((own.data||[]).map(f=>ME+'/'+f.name))])];if(paths.length)await sb.storage.from('photos').remove(paths);
    const r=await sb.rpc('delete_my_account');if(r.error)throw r.error;await sb.auth.signOut();
    ME=null;PROFILE=null;MYH=new Set();MYR=new Set();BLOCKED=new Set();try{localStorage.removeItem('trip-stamps')}catch(e){}stamps=[];updPass();toast('계정과 데이터를 모두 삭제했어요.');$('menuOver').hidden=true;loadPosts(true)}
  catch(e){toast('삭제하지 못했어요. 잠시 후 다시 시도하거나 문의해 주세요.')}finally{b.disabled=false;b.dataset.sure='';b.textContent='내 계정과 데이터 삭제'}};
initSB();
