
const STORAGE_KEY = 'hsk4_ios_karaoke_native_v1';

const defaultState = {
  currentDay: 1,
  unlockedUntil: 1,
  completedDays: [],
  streak: 0,
  theme: 'light',
  selectedVoice: '',
  voiceStyle: 'native',
  progress: {},
  lastStudyDate: '',
  subtitleIndex: 0
};

let state = loadState();
let currentScreen = 'todayScreen';
let mediaRecorder = null;
let recordChunks = [];
let minuteTimer = null;
let minuteStartTs = 0;
let currentUtterance = null;
let currentRecognition = null;
let fallbackTimer = null;
let currentSubtitle = null;
let currentSubtitleChars = [];
let recordingsMemory = {};

function loadState(){
  try{ return {...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')}; }
  catch(e){ return {...defaultState}; }
}
function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function dayData(dayNo){ return days[Math.max(0, Math.min(days.length - 1, dayNo - 1))]; }
function dayProgress(dayNo){
  const p = state.progress[dayNo] || {speak1:false,speak2:false,speak3:false,speak4:false,records:[],listenCount:0};
  state.progress[dayNo] = p;
  return p;
}
function qs(id){ return document.getElementById(id); }
function toast(msg){
  const el = qs('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(()=> el.classList.remove('show'), 1700);
}
function formatDateVN(d){
  return d.toLocaleDateString('vi-VN', {weekday:'long', day:'2-digit', month:'2-digit'});
}
function applyTheme(){
  document.body.classList.toggle('dark', state.theme === 'dark');
  qs('themeBtn').textContent = state.theme === 'dark' ? '☀️' : '🌙';
}
function markStudyToday(){
  const today = new Date().toISOString().slice(0,10);
  if(state.lastStudyDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0,10);
  state.streak = state.lastStudyDate === yesterday ? state.streak + 1 : 1;
  state.lastStudyDate = today;
}
function maybeUnlockNext(){
  const p = dayProgress(state.currentDay);
  if(p.speak1 && p.speak2 && p.speak3 && p.speak4){
    if(!state.completedDays.includes(state.currentDay)) state.completedDays.push(state.currentDay);
    state.unlockedUntil = Math.max(state.unlockedUntil, Math.min(days.length, state.currentDay + 1));
    markStudyToday();
    saveState();
    renderAll();
    toast('Đã mở ngày mới 🔓');
  }
}
function screen(name){
  document.querySelectorAll('.screen').forEach(el=> el.classList.toggle('active', el.id === name));
  document.querySelectorAll('.tab').forEach(el=> el.classList.toggle('active', el.dataset.screen === name));
  currentScreen = name;
  if(name === 'listenScreen') renderListen();
  if(name === 'speakScreen') renderSpeak();
  if(name === 'roadmapScreen') renderTimeline();
  if(name === 'lessonScreen') renderLesson();
}
function renderAll(){
  applyTheme();
  renderToday();
  renderLesson();
  renderListen();
  renderSpeak();
  renderTimeline();
  fillVoiceSelect();
}

function renderToday(){
  const d = dayData(state.currentDay);
  const p = dayProgress(state.currentDay);
  const completed = [p.speak1,p.speak2,p.speak3,p.speak4].filter(Boolean).length;
  const progress = Math.round((completed/4)*100);
  qs('headline').textContent = `${formatDateVN(new Date())} · ${d.level} · mục tiêu: nghe + nói thật nhiều`;
  qs('dayPill').textContent = `Ngày ${state.currentDay}`;
  qs('metaLine').textContent = `${d.vocab.length} từ · karaoke phụ đề · ghi âm · giọng nữ Mandarin`;
  qs('ring').style.setProperty('--value', progress);
  qs('ringText').textContent = `${progress}%`;
  qs('heroBar').style.width = `${progress}%`;
  qs('miniWords').textContent = d.vocab.length;
  qs('miniRounds').textContent = `${completed}/4`;
  qs('miniRecords').textContent = (p.records || []).length;
  qs('miniStreak').textContent = state.streak;

  qs('previewGrid').innerHTML = d.vocab.slice(0,4).map(v=> `
    <div class="vocab-card">
      <img src="${v.image}" alt="${escapeHtml(v.meaning)}" loading="lazy" />
      <div class="body">
        <div style="font-weight:800;font-size:26px">${v.hanzi}</div>
        <div class="tiny sub">${v.pinyin}</div>
        <div style="margin-top:6px;font-weight:700">${v.meaning}</div>
      </div>
    </div>
  `).join('');

  qs('featureGrid').innerHTML = [
    ['🎤 Phụ đề karaoke', 'Đọc đến đâu tô màu đến đấy'],
    ['🔴 Ghi âm thật', 'Lưu và nghe lại giọng bạn'],
    ['🗣️ Native Voice+', 'Ưu tiên nữ Mandarin, rõ, to'],
    ['🚫 Chặn Yue', 'Loại giọng Quảng Đông khỏi HSK']
  ].map(([a,b])=> `<div class="check-item done"><div style="font-weight:800">${a}</div><div class="tiny" style="margin-top:8px">${b}</div></div>`).join('');
}

function renderLesson(){
  const d = dayData(state.currentDay);
  qs('lessonStack').innerHTML = d.vocab.map((v, idx)=> `
    <div class="card">
      <img class="lesson-image" src="${v.image}" alt="${escapeHtml(v.meaning)}" loading="lazy" />
      <div style="padding-top:16px">
        <div class="pill">Từ ${idx+1}</div>
        <div class="hanzi" style="margin-top:12px">${v.hanzi}</div>
        <div class="pinyin">${v.pinyin}</div>
        <div class="meaning">${v.meaning}</div>
        <div class="example">
          <div style="font-weight:700">${v.exampleZh}</div>
          <div class="sub" style="margin-top:8px">${v.exampleVi}</div>
          <div class="tiny sub" style="margin-top:8px">${v.usage || ''}</div>
        </div>
        <div class="audio-actions">
          <button class="btn soft" onclick="playModelVoice(${idx})">▶ Nghe câu</button>
          <button class="btn plain" onclick="setSubtitleFromIndex(${idx})">🎤 Nói theo phụ đề</button>
        </div>
      </div>
    </div>
  `).join('');
}

function subtitleCandidatesForToday(){
  const d = dayData(state.currentDay);
  return [
    {zh:d.vocab[0].exampleZh, vi:d.vocab[0].exampleVi, source:'Từ 1'},
    {zh:d.vocab[1].exampleZh, vi:d.vocab[1].exampleVi, source:'Từ 2'},
    {zh:d.grammar.example, vi:d.grammar.note, source:'Ngữ pháp'},
    {zh:d.listening.shadowing.zh, vi:d.listening.shadowing.vi, source:'Shadowing'},
    {zh:d.listening.quick.zh, vi:d.listening.quick.vi, source:'Nghe nhanh'}
  ];
}
function currentSubtitleObj(){
  const arr = subtitleCandidatesForToday();
  const idx = Math.max(0, Math.min(arr.length - 1, state.subtitleIndex || 0));
  return arr[idx];
}
function setSubtitleFromIndex(index){
  state.subtitleIndex = index % subtitleCandidatesForToday().length;
  saveState();
  renderSubtitle();
  screen('speakScreen');
}
window.setSubtitleFromIndex = setSubtitleFromIndex;

function tokenizeForHighlight(text){
  return Array.from(text || '');
}
function renderSubtitle(mode='pending', spokenCount=0, activeIndex=-1){
  currentSubtitle = currentSubtitleObj();
  currentSubtitleChars = tokenizeForHighlight(currentSubtitle.zh);
  const html = currentSubtitleChars.map((ch, idx)=>{
    let cls = 'char';
    if(mode === 'spoken' && idx < spokenCount) cls += ' spoken';
    else if(idx === activeIndex) cls += ' active';
    else if((mode === 'spoken' && idx >= spokenCount) || mode === 'pending') cls += ' pending';
    return `<span class="${cls}" data-idx="${idx}">${escapeHtml(ch)}</span>`;
  }).join('');
  qs('subtitleLine').innerHTML = html;
  qs('subtitleMeaning').textContent = `${currentSubtitle.vi} · ${currentSubtitle.source}`;
  const pct = currentSubtitleChars.length ? Math.round((Math.max(spokenCount, activeIndex+1)/currentSubtitleChars.length)*100) : 0;
  qs('karaokeProgressBadge').textContent = `${Math.min(100,Math.max(0,pct))}%`;
}
function resetSubtitle(){
  stopAllAudio();
  renderSubtitle('pending',0,-1);
  qs('karaokeModeBadge').textContent = 'Chế độ: mẫu';
}

function getChineseVoices(){
  if(!('speechSynthesis' in window)) return [];
  const all = speechSynthesis.getVoices() || [];
  return all
    .filter(v => /zh|mandarin|chinese/i.test(`${v.lang} ${v.name}`))
    .filter(v => !/yue|cantonese|quảng đông/i.test(`${v.lang} ${v.name}`))
    .sort((a,b)=> scoreVoice(b)-scoreVoice(a));
}
function scoreVoice(v){
  const s = `${v.name} ${v.lang}`;
  let score = 0;
  if(/zh-CN|cmn-Hans-CN|mandarin/i.test(s)) score += 70;
  if(/ting|tingting|sin-ji|female|siri|xiaoxiao|xiaoyi|huihui|mei/i.test(s)) score += 30;
  if(/enhanced|premium|natural|super-quality|cao cấp/i.test(s)) score += 18;
  if(/yue|cantonese|zh-HK/i.test(s)) score -= 100;
  return score;
}
function fillVoiceSelect(){
  const select = qs('voiceSelect');
  const voices = getChineseVoices();
  if(!voices.length){
    select.innerHTML = `<option value="">Không thấy giọng Mandarin phù hợp</option>`;
    qs('voiceHint').textContent = 'Không tìm thấy giọng nữ Mandarin trên thiết bị';
    return;
  }
  if(!state.selectedVoice || !voices.some(v=>v.name===state.selectedVoice)){
    state.selectedVoice = voices[0].name;
    saveState();
  }
  select.innerHTML = voices.map(v=> `<option value="${escapeHtml(v.name)}">${escapeHtml(v.name)} · ${escapeHtml(v.lang)}</option>`).join('');
  select.value = state.selectedVoice;
  const picked = voices.find(v=>v.name===state.selectedVoice) || voices[0];
  qs('voiceHint').textContent = `Đang dùng: ${picked.name}`;
}
function selectedVoiceObj(){
  return getChineseVoices().find(v=> v.name === state.selectedVoice) || getChineseVoices()[0] || null;
}

function buildSegments(text){
  return String(text).split(/(?<=[，。！？；])/).filter(Boolean).map(t=>t.trim());
}
function voiceStyleConfig(){
  return state.voiceStyle === 'clear'
    ? {rate:0.84, pitch:1.02, pause:170}
    : {rate:0.92, pitch:1.07, pause:230};
}
function stopAllAudio(){
  try{ speechSynthesis.cancel(); }catch(e){}
  if(currentUtterance) currentUtterance = null;
  if(currentRecognition){ try{ currentRecognition.stop(); }catch(e){} currentRecognition = null; }
  if(fallbackTimer){ clearInterval(fallbackTimer); fallbackTimer = null; }
  if(mediaRecorder && mediaRecorder.state !== 'inactive'){ try{ mediaRecorder.stop(); }catch(e){} }
}
function speakExpressive(text, opts={}){
  if(!('speechSynthesis' in window)){ toast('Thiết bị không hỗ trợ phát giọng'); return; }
  stopAllAudio();
  const voice = selectedVoiceObj();
  const cfg = voiceStyleConfig();
  const segments = buildSegments(text);
  let segIndex = 0;
  let fullOffset = 0;
  qs('karaokeModeBadge').textContent = opts.modeLabel || (state.voiceStyle === 'native' ? 'Chế độ: sống động' : 'Chế độ: rõ từng chữ');

  const run = ()=>{
    if(segIndex >= segments.length){
      renderSubtitle('spoken', currentSubtitleChars.length, -1);
      return;
    }
    const seg = segments[segIndex];
    const u = new SpeechSynthesisUtterance(seg);
    u.lang = 'zh-CN';
    u.rate = cfg.rate + (state.voiceStyle === 'native' ? (segIndex % 2 === 0 ? 0.01 : -0.01) : 0);
    u.pitch = cfg.pitch + (state.voiceStyle === 'native' ? (segIndex % 2 === 0 ? 0.02 : -0.01) : 0);
    u.volume = 1;
    if(voice) u.voice = voice;
    currentUtterance = u;

    let boundarySupported = false;
    u.onboundary = (event)=>{
      if(typeof event.charIndex === 'number'){
        boundarySupported = true;
        const idx = Math.min(currentSubtitleChars.length - 1, fullOffset + event.charIndex);
        renderSubtitle('pending',0,idx);
      }
    };
    u.onstart = ()=>{
      if(!boundarySupported){
        startFallbackHighlight(seg, fullOffset, u.rate || cfg.rate);
      }
    };
    u.onend = ()=>{
      if(fallbackTimer){ clearInterval(fallbackTimer); fallbackTimer = null; }
      fullOffset += seg.length;
      renderSubtitle('spoken', Math.min(fullOffset, currentSubtitleChars.length), -1);
      segIndex += 1;
      setTimeout(run, cfg.pause);
    };
    speechSynthesis.speak(u);
  };
  run();
}
function startFallbackHighlight(seg, offset, rate){
  if(fallbackTimer) clearInterval(fallbackTimer);
  const length = Math.max(1, Array.from(seg).length);
  const totalMs = Math.max(600, length * (170 / Math.max(0.7, rate)));
  const started = Date.now();
  fallbackTimer = setInterval(()=>{
    const elapsed = Date.now() - started;
    const localIdx = Math.min(length - 1, Math.floor((elapsed / totalMs) * length));
    renderSubtitle('pending',0,offset + localIdx);
    if(elapsed >= totalMs){
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
  }, 60);
}

function normalizeChinese(text){
  return String(text || '').replace(/[^\u4e00-\u9fffA-Za-z0-9]/g,'');
}
function markRecognized(recText){
  const target = normalizeChinese(currentSubtitleObj().zh);
  const got = normalizeChinese(recText);
  let matchCount = 0;
  for(let i=0;i<Math.min(target.length, got.length);i++){
    if(target[i] === got[i]) matchCount++;
    else break;
  }
  renderSubtitle('spoken', matchCount, -1);
  qs('karaokeProgressBadge').textContent = `${Math.round((matchCount/Math.max(1,target.length))*100)}%`;
}
function startRecognition(){
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRecognition){
    qs('recognitionNote').textContent = 'Safari iPhone thường không hỗ trợ nhận diện giọng nói web đầy đủ. App vẫn cho bạn đọc theo karaoke + ghi âm; còn tô màu theo đúng giọng bạn sẽ hoạt động tốt hơn trên Chrome/Edge desktop.';
    toast('Máy này chưa hỗ trợ nhận diện giọng nói web');
    return;
  }
  stopAllAudio();
  try{
    const rec = new SpeechRecognition();
    currentRecognition = rec;
    rec.lang = 'zh-CN';
    rec.interimResults = true;
    rec.continuous = true;
    qs('karaokeModeBadge').textContent = 'Chế độ: giọng của bạn';
    rec.onresult = (event)=>{
      let transcript = '';
      for(let i=event.resultIndex;i<event.results.length;i++) transcript += event.results[i][0].transcript;
      markRecognized(transcript);
    };
    rec.onerror = ()=> qs('recognitionNote').textContent = 'Nhận diện giọng nói đang bị hạn chế trên trình duyệt này.';
    rec.onend = ()=> {
      if(currentRecognition === rec) currentRecognition = null;
    };
    rec.start();
    qs('recognitionNote').textContent = 'Đang nghe giọng bạn... đọc to và rõ theo phụ đề.';
    toast('Bắt đầu tô màu theo giọng bạn');
  }catch(e){
    qs('recognitionNote').textContent = 'Không khởi động được nhận diện giọng nói trên thiết bị này.';
  }
}

function renderListen(){
  const d = dayData(state.currentDay);
  const blocks = [
    ['Nghe nhanh', d.listening.quick],
    ['Nghe rồi bắt từ khóa', d.listening.dictation],
    ['Shadowing', d.listening.shadowing]
  ];
  qs('listenSteps').innerHTML = blocks.map(([title, block], idx)=> `
    <div class="audio-card">
      <div class="audio-head">
        <div class="audio-index">${idx+1}</div>
        <div style="flex:1">
          <div class="tiny sub">${title}</div>
          <div class="zh" style="margin-top:6px">${block.zh}</div>
          <div class="sub" style="margin-top:10px">${block.vi}</div>
          <div class="pill" style="margin-top:10px">${block.focus}</div>
        </div>
      </div>
      <div class="audio-actions">
        <button class="btn primary" onclick="speakCustom('${jsEscape(block.zh)}')">▶ Phát giọng</button>
        <button class="btn gold" onclick="speakCustom('${jsEscape(block.zh)}','clear')">🔊 Rõ từng chữ</button>
        <button class="btn plain" onclick="setCustomSubtitle('${jsEscape(block.zh)}','${jsEscape(block.vi)}','${jsEscape(title)}')">🎤 Nói theo phụ đề</button>
      </div>
    </div>
  `).join('');
}
window.speakCustom = function(text, style){
  const prev = state.voiceStyle;
  if(style) state.voiceStyle = style;
  speakExpressive(text, {modeLabel: style === 'clear' ? 'Chế độ: rõ từng chữ' : 'Chế độ: sống động'});
  if(style) state.voiceStyle = prev;
}
window.playModelVoice = function(vocabIdx){
  const d = dayData(state.currentDay);
  const text = d.vocab[vocabIdx].exampleZh;
  setCustomSubtitle(text, d.vocab[vocabIdx].exampleVi, `Từ ${vocabIdx+1}`);
  speakExpressive(text);
}
window.setCustomSubtitle = function(zh, vi, source){
  recordingsMemory._custom = {zh, vi, source};
  qs('subtitleMeaning').textContent = `${vi} · ${source}`;
  currentSubtitle = {zh, vi, source};
  currentSubtitleChars = tokenizeForHighlight(zh);
  renderSubtitle('pending',0,-1);
  screen('speakScreen');
}
function getActiveSubtitleObj(){
  return recordingsMemory._custom || currentSubtitleObj();
}

function renderSpeak(){
  const d = dayData(state.currentDay);
  const p = dayProgress(state.currentDay);
  qs('speakTopic').textContent = d.speaking.topic;
  qs('speakHints').textContent = `Gợi ý: ${d.speaking.hint.join(' · ')}`;
  qs('speakFlowGrid').innerHTML = [
    ['Vòng 1', 'Đọc to 3 từ mới đầu tiên', p.speak1],
    ['Vòng 2', 'Nhại lại 3 câu mẫu, mỗi câu 3 lần', p.speak2],
    ['Vòng 3', 'Tự tạo 3 câu mới và ghi âm', p.speak3],
    ['Vòng 4', 'Nói tự do 1 phút', p.speak4]
  ].map(([a,b,c])=> `
    <div class="check-item ${c?'done':''}">
      <div class="tiny sub">${a}</div>
      <div style="font-weight:800;margin-top:6px">${b}</div>
      <div class="tiny" style="margin-top:8px">${c?'✅ Đã xong':'Chưa xong'}</div>
    </div>
  `).join('');

  const list = [
    d.vocab[0].exampleZh,
    d.vocab[1].exampleZh,
    d.grammar.example
  ];
  qs('sampleSentences').innerHTML = list.map((sentence, idx)=> `
    <div class="audio-card">
      <div class="tiny sub">Câu ${idx+1}</div>
      <div class="zh" style="font-size:24px;margin-top:6px">${sentence}</div>
      <div class="audio-actions">
        <button class="btn primary" onclick="speakCustom('${jsEscape(sentence)}')">▶ Nghe</button>
        <button class="btn plain" onclick="repeatSpeak('${jsEscape(sentence)}',3)">🔁 Nhại 3 lần</button>
      </div>
    </div>
  `).join('');

  const recs = p.records || [];
  qs('recordings').innerHTML = recs.length ? recs.map((url, i)=> `
    <div class="recording-item">
      <div class="tiny sub">Bản ghi ${i+1}</div>
      <audio controls style="width:100%;margin-top:8px" src="${url}"></audio>
    </div>
  `).join('') : `<div class="sub">Chưa có bản ghi nào hôm nay.</div>`;

  qs('recognitionNote').textContent = (window.SpeechRecognition || window.webkitSpeechRecognition)
    ? 'Máy này có thể thử tô màu theo giọng bạn trực tiếp.'
    : 'Máy này chưa hỗ trợ nhận diện giọng nói web ổn định; hãy dùng “Đọc & ghi âm” để shadowing với phụ đề karaoke.';
  renderSubtitle('pending',0,-1);
}

function renderTimeline(){
  const start = Math.max(1, state.currentDay - 2);
  const end = Math.min(days.length, start + 8);
  qs('timeline').innerHTML = Array.from({length: end-start+1}, (_,k)=> start+k).map(dayNo=>{
    const d = dayData(dayNo);
    const lock = dayNo > state.unlockedUntil;
    const done = state.completedDays.includes(dayNo);
    const label = done ? '✅ Xong' : dayNo === state.currentDay ? '🔥 Hôm nay' : lock ? '🔒 Khóa' : 'Mở';
    return `<div class="day ${lock?'lock':''} ${dayNo===state.currentDay?'today':''}">
      <div><strong>Ngày ${dayNo}</strong><div class="tiny sub">${d.level} · ${d.speaking.topic}</div></div>
      <span>${label}</span>
    </div>`;
  }).join('');
}

function repeatSpeak(text, count=3){
  let done = 0;
  const go = ()=>{
    if(done >= count) return;
    done++;
    speakExpressive(text);
    setTimeout(go, 1700);
  };
  go();
}
window.repeatSpeak = repeatSpeak;

async function startRecording(withAutoStopMs){
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    toast('Thiết bị này không hỗ trợ ghi âm');
    return;
  }
  try{
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    const mimeType = MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' :
                     MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
    mediaRecorder = new MediaRecorder(stream, mimeType ? {mimeType} : undefined);
    recordChunks = [];
    mediaRecorder.ondataavailable = e => { if(e.data && e.data.size) recordChunks.push(e.data); };
    mediaRecorder.onstop = ()=>{
      const blob = new Blob(recordChunks, {type: mimeType || 'audio/webm'});
      const url = URL.createObjectURL(blob);
      const p = dayProgress(state.currentDay);
      p.records = p.records || [];
      p.records.unshift(url);
      saveState();
      qs('recordState').textContent = 'Đã lưu bản ghi';
      renderSpeak();
      stream.getTracks().forEach(t=> t.stop());
    };
    mediaRecorder.start();
    qs('recordState').textContent = 'Đang ghi âm...';
    if(withAutoStopMs){
      setTimeout(()=> { if(mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop(); }, withAutoStopMs);
    }
  }catch(e){
    toast('Bạn cần cho phép micro trong Safari');
  }
}
function stopRecording(){
  if(mediaRecorder && mediaRecorder.state !== 'inactive'){
    mediaRecorder.stop();
    toast('Đã dừng ghi âm');
  }
}

async function karaokeReadAndRecord(){
  const subtitle = getActiveSubtitleObj();
  currentSubtitle = subtitle;
  currentSubtitleChars = tokenizeForHighlight(subtitle.zh);
  renderSubtitle('pending',0,-1);
  qs('karaokeModeBadge').textContent = 'Chế độ: đọc & ghi âm';
  await startRecording(Math.max(2000, subtitle.zh.length * 360));
  speakExpressive(subtitle.zh, {modeLabel:'Chế độ: sống động'});
  toast('Đọc theo phụ đề và app đang ghi âm');
}

function completeSpeakStage(no){
  const p = dayProgress(state.currentDay);
  p[`speak${no}`] = true;
  saveState();
  renderAll();
  toast(`Xong vòng ${no} ✅`);
  maybeUnlockNext();
}
function runSpeakFlow(){
  const d = dayData(state.currentDay);
  screen('speakScreen');
  setSubtitleFromIndex(0);
  const p = dayProgress(state.currentDay);
  if(!p.speak1){
    toast('Bắt đầu vòng 1: đọc to 3 từ đầu tiên');
    completeSpeakStage(1);
  }
}

function startMinute(){
  clearInterval(minuteTimer);
  minuteStartTs = Date.now();
  qs('minuteLabel').textContent = 'Đang nói... 60 giây';
  qs('minuteBar').style.width = '0%';
  minuteTimer = setInterval(()=>{
    const sec = Math.min(60, Math.floor((Date.now() - minuteStartTs)/1000));
    qs('minuteLabel').textContent = `Đang nói... ${60-sec}s còn lại`;
    qs('minuteBar').style.width = `${(sec/60)*100}%`;
    if(sec >= 60){
      clearInterval(minuteTimer);
      qs('minuteLabel').textContent = 'Đủ 1 phút rồi. Bấm hoàn thành.';
      qs('minuteBar').style.width = '100%';
    }
  }, 200);
}

function exportState(){
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hsk4-native-karaoke-progress.json';
  a.click();
}
function importState(file){
  const reader = new FileReader();
  reader.onload = ()=>{
    try{
      state = {...defaultState, ...JSON.parse(reader.result)};
      saveState(); renderAll(); toast('Đã nhập dữ liệu');
    }catch(e){ toast('File dữ liệu không hợp lệ'); }
  };
  reader.readAsText(file);
}
function resetState(){
  if(confirm('Reset toàn bộ tiến độ?')){
    state = {...defaultState};
    saveState(); renderAll(); toast('Đã reset');
  }
}
function escapeHtml(str=''){
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}
function jsEscape(str=''){
  return String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
}

document.addEventListener('click', (e)=>{
  const tab = e.target.closest('.tab');
  if(tab) screen(tab.dataset.screen);
  if(e.target.closest('.nav-back')) screen('todayScreen');
});

qs('themeBtn').addEventListener('click', ()=>{
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState(); applyTheme();
});
qs('btnOpenSpeak').addEventListener('click', ()=> screen('speakScreen'));
qs('btnOpenListen').addEventListener('click', ()=> screen('listenScreen'));
qs('btnLesson').addEventListener('click', ()=> screen('lessonScreen'));
qs('btnStartSpeakFlow').addEventListener('click', runSpeakFlow);
qs('btnRefreshSubtitles').addEventListener('click', ()=>{
  state.subtitleIndex = (state.subtitleIndex + 1) % subtitleCandidatesForToday().length;
  saveState();
  renderSubtitle();
  toast('Đã đổi câu phụ đề');
});
qs('btnPlayModel').addEventListener('click', ()=> {
  currentSubtitle = getActiveSubtitleObj();
  currentSubtitleChars = tokenizeForHighlight(currentSubtitle.zh);
  renderSubtitle('pending',0,-1);
  speakExpressive(currentSubtitle.zh);
});
qs('btnKaraokeRead').addEventListener('click', karaokeReadAndRecord);
qs('btnStartRecognition').addEventListener('click', startRecognition);
qs('btnStopAll').addEventListener('click', ()=> { stopAllAudio(); stopRecording(); resetSubtitle(); toast('Đã dừng'); });
qs('btnMinuteStart').addEventListener('click', startMinute);
qs('btnMinuteDone').addEventListener('click', ()=> completeSpeakStage(4));
qs('markStage2').addEventListener('click', ()=> completeSpeakStage(2));
qs('markStage3').addEventListener('click', ()=> completeSpeakStage(3));
qs('btnNativeStyle').addEventListener('click', ()=> { state.voiceStyle='native'; saveState(); toast('Giọng sống động'); });
qs('btnClearStyle').addEventListener('click', ()=> { state.voiceStyle='clear'; saveState(); toast('Giọng rõ từng chữ'); });
qs('voiceSelect').addEventListener('change', (e)=>{ state.selectedVoice = e.target.value; saveState(); fillVoiceSelect(); });
qs('btnExport').addEventListener('click', exportState);
qs('importFile').addEventListener('change', (e)=>{ if(e.target.files[0]) importState(e.target.files[0]); });
qs('btnReset').addEventListener('click', resetState);

document.addEventListener('DOMContentLoaded', ()=>{
  applyTheme();
  if('speechSynthesis' in window){
    if(speechSynthesis.onvoiceschanged !== undefined){
      speechSynthesis.onvoiceschanged = ()=> fillVoiceSelect();
    }
  }
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
  renderAll();
});
