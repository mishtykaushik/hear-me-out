const $ = id => document.getElementById(id);
const thought = $("thought"), recordBtn = $("recordBtn"), recordOrb = $("recordOrb");
let mode = "reflect", recognition = null, recording = false, startedAt = 0, timerHandle = null, timerSeconds = 0, lastReflection = null;

function updateCount(){ $("charCount").textContent = `${thought.value.length} characters`; }
thought.addEventListener("input", updateCount);
$("clearBtn").addEventListener("click", () => { thought.value=""; updateCount(); thought.focus(); });
document.querySelectorAll(".choice").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".choice").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active"); mode=btn.dataset.mode;
  $("submitBtn").innerHTML = mode==="reflect" ? 'Help me make sense of this <span>→</span>' : 'Keep this as expression <span>→</span>';
}));

function setRecording(on){
  recording=on; recordOrb.classList.toggle("recording",on);
  $("recordTitle").textContent=on?"I'm listening…":"Start wherever you are.";
  $("recordHint").textContent=on?"Speak naturally. Tap stop when you're done.":"Tap the microphone and speak naturally.";
  recordBtn.textContent=on?"Stop speaking":"Start speaking";
  if(on){startedAt=Date.now();timerSeconds=0;timerHandle=setInterval(()=>{timerSeconds=Math.floor((Date.now()-startedAt)/1000);$("timer").textContent=`${String(Math.floor(timerSeconds/60)).padStart(2,"0")}:${String(timerSeconds%60).padStart(2,"0")}`;},250);}
  else {clearInterval(timerHandle);}
}
recordBtn.addEventListener("click",()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!recording){
    if(!SR){$("recordHint").textContent="Speech recognition isn't available in this browser. Please type your thought below.";return;}
    recognition=new SR(); recognition.continuous=true; recognition.interimResults=true; recognition.lang=navigator.language||"en-IN";
    let finalText="";
    recognition.onresult=e=>{let interim="";for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t+" ";else interim+=t;}const prefix=thought.value.trim();const combined=[prefix,finalText.trim(),interim].filter(Boolean).join(" ");thought.value=combined;updateCount();};
    recognition.onerror=()=>{$("recordHint").textContent="Microphone or speech recognition unavailable. You can type instead.";setRecording(false);};
    recognition.onend=()=>{if(recording)setRecording(false);};
    try{recognition.start();setRecording(true);}catch{setRecording(false);$("recordHint").textContent="Could not start microphone. Check browser permissions.";}
  }else{try{recognition.stop();}catch{}setRecording(false);}
});

function card(title,content){return `<div class="result-card"><h3>${escapeHtml(title)}</h3>${content}</div>`;}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderReflection(r){
  $("resultHeadline").textContent=r.headline||"A moment to untangle.";
  $("modeLabel").textContent=r.mode==="ai"?"NOBIAS.AI REFLECTION":"DEMO REFLECTION";
  let html="";
  if(r.summary)html+=card("A short summary",`<p>${escapeHtml(r.summary)}</p>`);
  if(r.themes?.length)html+=card("Themes in your words",`<div>${r.themes.map(x=>`<span class="tag">${escapeHtml(x)}</span>`).join("")}</div>`);
  if(r.whatYouSaid)html+=card("What you expressed",`<p>${escapeHtml(r.whatYouSaid)}</p>`);
  if(r.possibleConnection)html+=card("A possible connection",`<p>${escapeHtml(r.possibleConnection)}</p>`);
  if(r.questions?.length)html+=card("Questions to consider",`<p>${r.questions.map(escapeHtml).join("<br><br>")}</p>`);
  if(r.nextStep)html+=card("One gentle next step",`<p>${escapeHtml(r.nextStep)}</p>`);
  $("reflectionContent").innerHTML=html;
  $("resultDisclaimer").textContent=r.disclaimer||"This is an AI-generated reflection, not a diagnosis or professional advice.";
  $("results").classList.remove("hidden");$("results").scrollIntoView({behavior:"smooth",block:"start"});
}
$("submitBtn").addEventListener("click",async()=>{
  const text=thought.value.trim();if(!text){thought.focus();$("recordHint").textContent="Speak or type a thought first. There's no right way to begin.";return;}
  if(mode==="express"){renderReflection({mode:"demo",headline:"Thank you for expressing that.",summary:"You chose to express your thoughts without receiving advice or interpretation. You can leave them here for this session or clear them whenever you wish.",themes:["Expression without judgement"],whatYouSaid:"Your words remain in the text area for this active session.",disclaimer:"No AI interpretation was requested. This page does not save your expression to an application database."});return;}
  const btn=$("submitBtn");btn.disabled=true;btn.textContent="Making space for your thoughts…";
  try{const res=await fetch("/api/reflect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not generate reflection.");lastReflection=data;renderReflection(data);}
  catch(e){alert(e.message);}
  finally{btn.disabled=false;btn.innerHTML='Help me make sense of this <span>→</span>';}
});
$("speakBtn").addEventListener("click",()=>{
  if(!lastReflection){return;}if(!("speechSynthesis"in window)){alert("Speech playback isn't supported in this browser.");return;}
  const text=[lastReflection.headline,lastReflection.summary,lastReflection.possibleConnection,lastReflection.nextStep].filter(Boolean).join(". ");
  speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=navigator.language||"en-IN";speechSynthesis.speak(utterance);
});
$("againBtn").addEventListener("click",()=>{$("results").classList.add("hidden");thought.value="";updateCount();lastReflection=null;window.scrollTo({top:0,behavior:"smooth"});});
window.addEventListener("beforeunload",()=>{try{speechSynthesis.cancel();if(recognition)recognition.stop();}catch{}});
