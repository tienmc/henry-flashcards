const KEY='lexi-vocab-v1';
const seed=[
 {id:'s1',word:'intention',meaning:'ý định, mục đích',phonetic:'/ɪnˈten.ʃən/',example:'I had no intention of hurting you.',deck:'General',known:false},
 {id:'s2',word:'willing to',meaning:'sẵn lòng làm gì',phonetic:'/ˈwɪl.ɪŋ tuː/',example:'She is willing to help us.',deck:'General',known:false},
 {id:'s3',word:'cease',meaning:'chấm dứt, ngừng lại',phonetic:'/siːs/',example:'The company decided to cease production.',deck:'General',known:false},
 {id:'s4',word:'ridiculous',meaning:'lố bịch, nực cười',phonetic:'/rɪˈdɪk.jə.ləs/',example:'It sounds ridiculous in hindsight.',deck:'General',known:false},
 {id:'s5',word:'lend',meaning:'cho mượn, cho vay',phonetic:'/lend/',example:'Could you lend me some money?',deck:'General',known:false},
 {id:'s6',word:'panic',meaning:'hoảng loạn, hoảng sợ',phonetic:'/ˈpæn.ɪk/',example:'Try not to panic.',deck:'General',known:false},
 {id:'s7',word:'unbiased',meaning:'không thiên vị, khách quan',phonetic:'/ʌnˈbaɪ.əst/',example:'We need an unbiased opinion.',deck:'Academic',known:false},
 {id:'s8',word:'consistent',meaning:'nhất quán, ổn định',phonetic:'/kənˈsɪs.tənt/',example:'The results are consistent with our theory.',deck:'Academic',known:false}
];
let state=load(),activeDeck='All',view='study',queue=[],index=0,revealed=false,query='';
function load(){try{let x=JSON.parse(localStorage.getItem(KEY));return x&&Array.isArray(x.words)?x:{words:seed, decks:['General','Academic']}}catch{return {words:seed,decks:['General','Academic']}}}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(state));render();return true}
 catch(err){console.error('Henry save failed',err);toast('Không thể lưu: bộ nhớ trình duyệt có thể đã đầy');return false}
}
function uid(){return 'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function filtered(){return state.words.filter(w=>(activeDeck==='All'||w.deck===activeDeck)&&(view!=='review'||!w.known)&&(!query||[w.word,w.meaning,w.example].join(' ').toLowerCase().includes(query.toLowerCase())))}
function render(){renderStats();renderDecks();renderView();fillDeckSelect()}
function renderStats(){document.querySelector('#totalStat').textContent=state.words.length;document.querySelector('#knownStat').textContent=state.words.filter(w=>w.known).length;document.querySelector('#reviewStat').textContent=state.words.filter(w=>!w.known).length}
function renderDecks(){let decks=['All',...state.decks];document.querySelector('#deckList').innerHTML=decks.map(d=>`<button class="deck ${activeDeck===d?'active':''}" data-deck="${esc(d)}"><span>${d==='All'?'▦': '▣'} ${d==='All'?'Tất cả từ':esc(d)}</span><span>${d==='All'?state.words.length:state.words.filter(w=>w.deck===d).length}</span></button>`).join('')}
function renderView(){document.querySelector('#studyView').hidden=view!=='study';document.querySelector('#listView').hidden=view==='study';document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));if(view==='study'){let words=filtered();if(!queue.length||queue.some(id=>!words.find(w=>w.id===id))){queue=words.map(w=>w.id);index=Math.min(index,Math.max(0,queue.length-1))}renderCard()}else renderList()}
function renderCard(){let words=queue.map(id=>state.words.find(w=>w.id===id)).filter(Boolean),w=words[index];document.querySelector('#deckName').textContent=activeDeck==='All'?'Tất cả từ':activeDeck;document.querySelector('#counter').textContent=words.length?`${index+1} / ${words.length}`:'0 / 0';document.querySelector('#progressBar').style.width=words.length?`${(index+1)/words.length*100}%`:'0';document.querySelector('#flashcard').style.opacity=w?'1':'.65';document.querySelector('#cardLabel').textContent=revealed?'BACK · MEANING':'FRONT · ENGLISH';document.querySelector('#cardContent').innerHTML=w?(revealed?`<div class="meaning">${esc(w.meaning)}</div>${w.example?`<p class="example">${esc(w.example)}</p>`:''}<div class="hint">Nhấn để quay lại mặt trước</div>`:`<h2 class="word">${esc(w.word)}</h2><div class="phonetic">${esc(w.phonetic||'')}</div><div class="hint">Nhấn để xem nghĩa</div>`):`<div class="empty"><strong>Chưa có từ vựng nào</strong>Hãy thêm từ đầu tiên để bắt đầu học nhé!</div>`;['knowBtn','missBtn','prevBtn','nextBtn'].forEach(id=>document.getElementById(id).disabled=!w)}
function renderList(){let arr=filtered();document.querySelector('#wordList').innerHTML=arr.length?arr.map(w=>`<div class="word-row"><div><strong>${esc(w.word)}</strong><small>${esc(w.phonetic||'')}</small></div><div>${esc(w.meaning)}<small>${esc(w.deck)} · ${w.known?'Đã nhớ':'Cần ôn'}</small></div><div class="row-actions"><button class="icon-btn" data-edit="${w.id}">Sửa</button><button class="icon-btn" data-delete="${w.id}">Xóa</button></div></div>`).join(''):'<div class="empty"><strong>Không tìm thấy từ nào</strong>Thử đổi từ khóa hoặc thêm từ mới nhé.</div>'}
function fillDeckSelect(){document.querySelector('#fDeck').innerHTML=state.decks.map(d=>`<option value="${esc(d)}">${esc(d)}</option>`).join('')}
function toast(s){let el=document.querySelector('#toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1900)}
function flip(){if(!queue.length)return;revealed=!revealed;renderCard()}
function move(n){if(!queue.length)return;index=(index+n+queue.length)%queue.length;revealed=false;renderCard()}
function rate(known){let w=state.words.find(x=>x.id===queue[index]);if(!w)return;w.known=known;save();let remain=queue.map(id=>state.words.find(x=>x.id===id)).filter(x=>x&&!x.known);if(view==='review'&&!known===false){queue=remain.map(x=>x.id);index=Math.min(index,queue.length-1)}else move(1);toast(known?'Đã đánh dấu là đã nhớ':'Đã đưa vào danh sách cần ôn')}
function openModal(w){document.querySelector('#modalTitle').textContent=w?'Chỉnh sửa từ vựng':'Thêm từ vựng';document.querySelector('#editId').value=w?.id||'';document.querySelector('#fWord').value=w?.word||'';document.querySelector('#fMeaning').value=w?.meaning||'';document.querySelector('#fPhonetic').value=w?.phonetic||'';document.querySelector('#fExample').value=w?.example||'';fillDeckSelect();document.querySelector('#fDeck').value=w?.deck||state.decks[0]||'General';document.querySelector('#modalBackdrop').classList.add('show');document.querySelector('#fWord').focus()}
function closeModal(){document.querySelector('#modalBackdrop').classList.remove('show')}
document.querySelector('#flashcard').addEventListener('click',flip);document.querySelector('#flashcard').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
document.querySelector('#prevBtn').onclick=()=>move(-1);document.querySelector('#nextBtn').onclick=()=>move(1);document.querySelector('#knowBtn').onclick=()=>rate(true);document.querySelector('#missBtn').onclick=()=>rate(false);
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{view=b.dataset.view;index=0;revealed=false;queue=[];renderView()});
document.querySelector('#deckList').onclick=e=>{let b=e.target.closest('[data-deck]');if(!b)return;activeDeck=b.dataset.deck;index=0;queue=[];render()};
document.querySelector('#search').oninput=e=>{query=e.target.value;index=0;queue=[];renderView()};
document.querySelector('#addTop').onclick=document.querySelector('#addInline').onclick=()=>openModal();
document.querySelector('#cancelModal').onclick=closeModal;document.querySelector('#modalBackdrop').onclick=e=>{if(e.target.id==='modalBackdrop')closeModal()};
document.querySelector('#wordForm').onsubmit=e=>{e.preventDefault();let id=document.querySelector('#editId').value;let obj={id:id||uid(),word:document.querySelector('#fWord').value.trim(),meaning:document.querySelector('#fMeaning').value.trim(),phonetic:document.querySelector('#fPhonetic').value.trim(),example:document.querySelector('#fExample').value.trim(),deck:document.querySelector('#fDeck').value,known:id?(state.words.find(w=>w.id===id)?.known||false):false};if(!obj.word||!obj.meaning)return;if(id)state.words=state.words.map(w=>w.id===id?obj:w);else state.words.push(obj);if(!state.decks.includes(obj.deck))state.decks.push(obj.deck);save();closeModal();toast(id?'Đã cập nhật từ':'Đã thêm từ mới')};
document.querySelector('#wordList').onclick=e=>{let ed=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(ed)openModal(state.words.find(w=>w.id===ed.dataset.edit));if(del){let w=state.words.find(w=>w.id===del.dataset.delete);if(w&&confirm(`Xóa từ "${w.word}"?`)){state.words=state.words.filter(x=>x.id!==w.id);queue=[];save();toast('Đã xóa từ vựng')}}};
document.querySelector('#newDeck').onclick=()=>{let name=prompt('Tên chủ đề mới:');if(!name)return;name=name.trim();if(!name)return;if(state.decks.includes(name)){toast('Chủ đề đã tồn tại');return}state.decks.push(name);activeDeck=name;save();toast('Đã tạo chủ đề mới')};
document.querySelector('#shuffleBtn').onclick=()=>{queue=filtered().map(w=>w.id).sort(()=>Math.random()-.5);index=0;revealed=false;view='study';renderView();toast('Đã trộn thứ tự flashcard')};
function downloadJSON(data,filename){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
document.querySelector('#exportBtn').onclick=()=>{downloadJSON(state,'henry-vocabulary-backup.json');toast('Đã xuất toàn bộ dữ liệu')};
document.querySelector('#exportDeckBtn').onclick=()=>{
 if(activeDeck==='All'){toast('Hãy chọn một chủ đề trước khi xuất riêng');return}
 let words=state.words.filter(w=>w.deck===activeDeck);
 downloadJSON({decks:[activeDeck],words},`${activeDeck.replace(/[^a-z0-9_-]+/gi,'_')}.json`);
 toast(`Đã sao lưu chủ đề ${activeDeck}`)
};
document.querySelector('#deleteDeckBtn').onclick=()=>{
 if(activeDeck==='All'){toast('Hãy chọn một chủ đề trước khi xóa');return}
 if(state.decks.length<=1){toast('Cần giữ lại ít nhất một chủ đề');return}
 const name=activeDeck,n=state.words.filter(w=>w.deck===name).length;
 if(!confirm(`Xóa chủ đề "${name}" cùng ${n} từ trong đó?\nKhông thể hoàn tác. Nếu cần, hãy bấm "Sao lưu chủ đề" trước.`))return;
 state.decks=state.decks.filter(d=>d!==name);
 state.words=state.words.filter(w=>w.deck!==name);
 activeDeck='All';queue=[];index=0;revealed=false;
 if(save())toast(`Đã xóa chủ đề "${name}"`);
};
document.querySelector('#importBtn').onclick=()=>document.querySelector('#importFile').click();
document.querySelector('#importFile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{
  let d=JSON.parse(await f.text());
  if(!d||!Array.isArray(d.words)||!d.words.length)throw Error('Không tìm thấy danh sách từ vựng');
  let suggested=(Array.isArray(d.decks)&&d.decks[0])||f.name.replace(/\.json$/i,'')||'Chủ đề mới';
  let topic=prompt('Lưu dữ liệu này thành chủ đề nào?\nChủ đề cũ sẽ được giữ nguyên.',suggested);
  if(!topic||!topic.trim()){e.target.value='';return}
  topic=topic.trim();
  let existing=state.decks.includes(topic);
  if(existing&&!confirm(`Chủ đề “${topic}” đã có.\nOK: cập nhật/ghép từ vào chủ đề này (không xóa từ khác).\nCancel: hủy nhập.`)){e.target.value='';return}
  if(!existing)state.decks.push(topic);
  let added=0,updated=0;
  for(const raw of d.words){
   if(!raw||!String(raw.word||'').trim())continue;
   const word=String(raw.word).trim();
   const found=state.words.find(w=>w.deck===topic&&String(w.word||'').trim().toLowerCase()===word.toLowerCase());
   if(found){
    found.meaning=raw.meaning??found.meaning;
    found.phonetic=raw.phonetic??found.phonetic??'';
    found.example=raw.example??found.example??'';
    updated++;
   }else{
    state.words.push({id:uid(),word,meaning:String(raw.meaning||''),phonetic:String(raw.phonetic||''),example:String(raw.example||''),deck:topic,known:Boolean(raw.known)});
    added++;
   }
  }
  activeDeck=topic;view='study';index=0;revealed=false;queue=[];
  if(save())toast(`Đã lưu chủ đề “${topic}”: thêm ${added}, cập nhật ${updated} từ`);
 }catch(err){alert('Không thể nhập file JSON này. Hãy kiểm tra cấu trúc file có danh sách “words”.\n'+(err.message||''))}
 e.target.value=''
};
document.addEventListener('keydown',e=>{if(document.querySelector('#modalBackdrop').classList.contains('show')){if(e.key==='Escape')closeModal();return}if(e.code==='Space'&&view==='study'){e.preventDefault();flip()}if(e.key==='ArrowRight'&&view==='study')move(1);if(e.key==='ArrowLeft'&&view==='study')move(-1)});
function network(){let el=document.querySelector('#network');el.textContent=navigator.onLine?'● Đang online':'● Đang offline';el.style.color=navigator.onLine?'#168b67':'#d45d68'}
window.addEventListener('online',network);window.addEventListener('offline',network);network();render();
if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
