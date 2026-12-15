const STORAGE_KEY = "cantoneseCards.v1";
let words = loadWords();
let studyDeck = [];
let studyIndex = 0;
let currentView = "homeView";
let toastTimer;
let voiceRefreshTimer;

const $ = id => document.getElementById(id);
function loadWords(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
function saveWords(){localStorage.setItem(STORAGE_KEY,JSON.stringify(words));renderAll()}
function uid(){return "w_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7)}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showToast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3000)}
function showView(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===id));currentView=id;if(id==="studyView")prepareStudy(false);if(id==="libraryView")renderLibrary();if(id==="settingsView")refreshVoiceStatus();window.scrollTo(0,0)}
function categories(){return [...new Set(words.map(w=>w.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b))}
function updateCategorySelects(){const cats=categories();["studyCategory","libraryCategory"].forEach(id=>{const el=$(id),old=el.value;el.innerHTML='<option value="all">All categories</option>'+cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");if([...el.options].some(o=>o.value===old))el.value=old});$("categorySuggestions").innerHTML=cats.map(c=>`<option value="${escapeHtml(c)}">`).join("")}
function renderHome(){ $("totalCount").textContent=words.length;$("learnedCount").textContent=words.filter(w=>w.learned).length;const recent=[...words].sort((a,b)=>b.createdAt-a.createdAt).slice(0,4);const target=$("recentWords");if(!recent.length){target.className="word-list empty-state";target.innerHTML='<div class="empty-icon">字</div><p>Your library is empty.</p><span>Add your first Cantonese word to get started.</span>';return}target.className="word-list";target.innerHTML=recent.map(wordRow).join("")}
function wordRow(w){return `<div class="word-item"><div class="word-main"><div class="word-hanzi">${escapeHtml(w.hanzi)}</div><div class="word-pron">${escapeHtml(w.jyutping)}</div><div class="word-english">${escapeHtml(w.english)}</div><div class="word-meta">${escapeHtml(w.category||"Uncategorized")}${w.learned?" · ✓ Learned":""}</div></div><div class="word-actions"><button class="mini-button" data-edit="${w.id}" aria-label="Edit">✎</button><button class="mini-button delete" data-delete="${w.id}" aria-label="Delete">×</button></div></div>`}
function renderLibrary(){const q=$("searchInput").value.trim().toLowerCase(),cat=$("libraryCategory").value,sort=$("sortSelect").value;let list=words.filter(w=>(cat==="all"||w.category===cat)&&(!q||[w.hanzi,w.jyutping,w.english,w.category].join(" ").toLowerCase().includes(q)));if(sort==="az")list.sort((a,b)=>a.english.localeCompare(b.english));else if(sort==="hanzi")list.sort((a,b)=>a.hanzi.localeCompare(b.hanzi));else list.sort((a,b)=>b.createdAt-a.createdAt);$("libraryCount").textContent=`${list.length} WORD${list.length===1?"":"S"}`;$("libraryList").innerHTML=list.length?list.map(wordRow).join(""):'<div class="empty-state"><div class="empty-icon">字</div><p>No matching words.</p><span>Add a word or adjust your search.</span></div>'}
function renderAll(){updateCategorySelects();renderHome();if(currentView==="libraryView")renderLibrary();if(currentView==="studyView")prepareStudy(false)}
function openAdd(word=null){$("wordForm").reset();$("wordId").value=word?.id||"";$("formTitle").textContent=word?"Edit word":"Add a word";$("saveWordBtn").textContent=word?"Save changes":"Save word";$("cancelEditBtn").classList.toggle("hidden",!word);$("hanziInput").value=word?.hanzi||"";$("jyutpingInput").value=word?.jyutping||"";$("englishInput").value=word?.english||"";$("categoryInput").value=word?.category||"";showView("addView");setTimeout(()=>$("hanziInput").focus(),150)}
$("wordForm").addEventListener("submit",e=>{e.preventDefault();const id=$("wordId").value;const existing=words.find(w=>w.id===id);const item={id:id||uid(),hanzi:$("hanziInput").value.trim(),jyutping:$("jyutpingInput").value.trim(),english:$("englishInput").value.trim(),category:$("categoryInput").value.trim(),learned:existing?.learned||false,createdAt:existing?.createdAt||Date.now()};if(!item.hanzi||!item.jyutping||!item.english)return;if(existing)words=words.map(w=>w.id===id?item:w);else words.unshift(item);saveWords();showToast(existing?"Word updated":"Word saved");showView("libraryView")});
$("cancelEditBtn").addEventListener("click",()=>showView("libraryView"));
document.addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const w=words.find(x=>x.id===edit.dataset.edit);if(w)openAdd(w)}if(del){const w=words.find(x=>x.id===del.dataset.delete);if(w&&confirm(`Delete “${w.hanzi} — ${w.english}”?`)){words=words.filter(x=>x.id!==w.id);saveWords();showToast("Word deleted")}}});
function prepareStudy(shuffle){const cat=$("studyCategory").value;studyDeck=words.filter(w=>cat==="all"||w.category===cat);if(shuffle)studyDeck.sort(()=>Math.random()-.5);else studyDeck.sort((a,b)=>a.createdAt-b.createdAt);studyIndex=Math.min(studyIndex,Math.max(0,studyDeck.length-1));renderStudy()}
function renderStudy(){const empty=!studyDeck.length;$("flashcard").classList.toggle("hidden",empty);$("studyControls").classList.toggle("hidden",empty);$("studyEmpty").classList.toggle("hidden",!empty);if(empty){$("studyCounter").textContent="0 / 0";return}const w=studyDeck[studyIndex];$("studyCounter").textContent=`${studyIndex+1} / ${studyDeck.length}`;$("cardHanzi").textContent=w.hanzi;$("cardJyutping").textContent=w.jyutping;$("cardEnglish").textContent=w.english;$("cardCategory").textContent=w.category||"Uncategorized";$("flashcard").classList.remove("flipped");$("learnedBtn").textContent=w.learned?"✓ Learned":"✓ I know this";$("learnedBtn").classList.toggle("is-learned",w.learned)}
function flipCard(){if(studyDeck.length)$("flashcard").classList.toggle("flipped")}
$("flashcard").addEventListener("click",e=>{if(e.target.closest("#speakBtn"))return;flipCard()});$("flashcard").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flipCard()}});
function nextCard(dir){if(!studyDeck.length)return;studyIndex=(studyIndex+dir+studyDeck.length)%studyDeck.length;renderStudy()}
$("prevBtn").addEventListener("click",()=>nextCard(-1));$("nextBtn").addEventListener("click",()=>nextCard(1));$("shuffleBtn").addEventListener("click",()=>{prepareStudy(true);showToast("Cards shuffled")});$("studyCategory").addEventListener("change",()=>{studyIndex=0;prepareStudy(false)});
$("learnedBtn").addEventListener("click",()=>{const w=studyDeck[studyIndex];if(!w)return;const updated={...w,learned:!w.learned};words=words.map(x=>x.id===w.id?updated:x);studyDeck=studyDeck.map(x=>x.id===w.id?updated:x);localStorage.setItem(STORAGE_KEY,JSON.stringify(words));renderHome();renderStudy();showToast(updated.learned?"Marked as learned":"Moved back to learning")});

// iOS Safari may expose Cantonese under several identifiers, including yue-HK
// and zh-Hant-HK. Match explicit Cantonese identifiers without treating
// generic Mandarin/Chinese voices as Cantonese.
function isCantoneseVoice(v){
  const lang=String(v.lang||"").replace(/_/g,"-").toLowerCase();
  const name=String(v.name||"").toLowerCase();
  const explicitName=/cantonese|hong kong|廣東話|广东话|粵語|粤语/.test(name);
  const yueLocale=/^yue(?:-|$)/.test(lang);
  const hongKongChinese=/^zh-(?:hant-)?hk(?:-|$)/.test(lang);
  return yueLocale||hongKongChinese||explicitName;
}
function getCantoneseVoice(){
  if(!("speechSynthesis" in window))return null;
  const voices=window.speechSynthesis.getVoices()||[];
  const matches=voices.filter(isCantoneseVoice);
  // Prefer an explicitly Cantonese-named or yue voice, then Hong Kong Chinese.
  return matches.find(v=>/cantonese|廣東話|广东话|粵語|粤语/.test(v.name||""))
    ||matches.find(v=>/^yue(?:-|$)/i.test(v.lang||""))
    ||matches.find(v=>/^zh-(?:hant-)?hk(?:-|$)/i.test((v.lang||"").replace(/_/g,"-")))
    ||matches[0]||null;
}
function refreshVoiceStatus(){
  if(!("speechSynthesis" in window)){$("voiceStatus").textContent="Speech playback is not supported in this browser.";return}
  const voices=window.speechSynthesis.getVoices()||[];
  const voice=getCantoneseVoice();
  if(voice){
    $("voiceStatus").textContent=`Cantonese voice ready: ${voice.name} (${voice.lang}).`;
  }else{
    const available=voices.length?voices.map(v=>`${v.name||"Unnamed"} (${v.lang||"no language code"})`).join(" · "):"Safari has not exposed any system voices yet.";
    $("voiceStatus").textContent=`No Cantonese voice detected. Voices visible to Safari: ${available}`;
  }
}
if("speechSynthesis" in window){
  window.speechSynthesis.onvoiceschanged=()=>{clearTimeout(voiceRefreshTimer);refreshVoiceStatus()};
  // iOS may populate voices after page load; retry for a short period.
  let voiceChecks=0;
  const checkVoices=()=>{refreshVoiceStatus();if(!getCantoneseVoice()&&voiceChecks++<8)voiceRefreshTimer=setTimeout(checkVoices,700)};
  voiceRefreshTimer=setTimeout(checkVoices,300);
}
async function speak(text){
  if(!("speechSynthesis" in window)){showToast("Speech is not supported in this browser");return}
  const synth=window.speechSynthesis;
  synth.cancel();
  // Give iOS a moment to load voices after the first user interaction.
  let voice=getCantoneseVoice();
  if(!voice){await new Promise(resolve=>setTimeout(resolve,500));voice=getCantoneseVoice()}
  if(!voice){refreshVoiceStatus();showToast("No Cantonese voice found. Download Cantonese (Hong Kong) in iPhone Settings.");return}
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.voice=voice;
  utterance.lang=voice.lang||"zh-HK";
  utterance.rate=.82;
  utterance.pitch=1;
  utterance.onerror=event=>{showToast(`Audio could not play (${event.error||"voice error"}). Check the iPhone voice download and try again.`)};
  synth.speak(utterance);
}
$("speakBtn").addEventListener("click",e=>{e.stopPropagation();const w=studyDeck[studyIndex];if(w)speak(w.hanzi)});
$("testVoiceBtn").addEventListener("click",()=>{refreshVoiceStatus();speak("你好，多謝。")});$("settingsBtn").addEventListener("click",()=>showView("settingsView"));
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.tab==="addView")openAdd();else showView(b.dataset.tab)}));document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("startStudyBtn").addEventListener("click",()=>showView("studyView"));$("addFromHomeBtn").addEventListener("click",()=>openAdd());$("addFromLibraryBtn").addEventListener("click",()=>openAdd());$("viewAllBtn").addEventListener("click",()=>showView("libraryView"));$("addFirstCardBtn").addEventListener("click",()=>openAdd());
$("searchInput").addEventListener("input",renderLibrary);$("libraryCategory").addEventListener("change",renderLibrary);$("sortSelect").addEventListener("change",renderLibrary);
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({format:"cantonese-cards-v1",exportedAt:new Date().toISOString(),words},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="cantonese-vocabulary-backup.json";a.click();URL.revokeObjectURL(url);showToast("Vocabulary exported")});
$("importInput").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());const incoming=Array.isArray(data)?data:data.words;if(!Array.isArray(incoming))throw new Error("Invalid file");const normalized=incoming.map(w=>({id:uid(),hanzi:String(w.hanzi||w.chinese||"").trim(),jyutping:String(w.jyutping||w.pinyin||"").trim(),english:String(w.english||w.meaning||"").trim(),category:String(w.category||""),learned:!!w.learned,createdAt:Number(w.createdAt)||Date.now()})).filter(w=>w.hanzi&&w.jyutping&&w.english);if(!normalized.length)throw new Error("No valid words found");if(confirm(`Import ${normalized.length} words? Existing words will be kept.`)){words=[...normalized,...words];saveWords();showToast(`${normalized.length} words imported`);showView("libraryView")}}catch(err){alert("Couldn't import this file. Please choose a Cantonese Cards JSON backup.")}e.target.value=""});
$("resetProgressBtn").addEventListener("click",()=>{if(confirm("Reset learned status for every word? Your vocabulary will remain saved.")){words=words.map(w=>({...w,learned:false}));saveWords();showToast("Learning progress reset")}});
if("serviceWorker"in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
renderAll();
