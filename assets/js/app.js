const state={language:"en",mode:"modern",theme:"light",sidebarExpanded:true,catalog:null,translations:null,chapters:[],source:null,currentChapter:null};
const el={language:document.querySelector("#language-select"),modeButtons:[...document.querySelectorAll(".mode-button")],theme:document.querySelector("#theme-toggle"),nav:document.querySelector("#section-navigation"),sidebar:document.querySelector("#chapter-sidebar"),sidebarToggle:document.querySelector("#sidebar-toggle"),grid:document.querySelector("#topic-grid"),count:document.querySelector("#topic-count"),home:document.querySelector("#home-view"),reader:document.querySelector("#reader-view"),content:document.querySelector("#reader-content"),notice:document.querySelector("#translation-notice")};
async function getText(path){const r=await fetch(path);if(!r.ok)throw Error("Cannot load "+path+" ("+r.status+")");return r.text();}
async function getJson(path){const r=await fetch(path);if(!r.ok)throw Error("Cannot load "+path+" ("+r.status+")");return r.json();}
function t(key){return state.translations?.[key]??state.catalog.translations.en[key]??key;}
function applyTranslations(){document.documentElement.lang=state.language;document.querySelectorAll("[data-i18n]").forEach(x=>x.textContent=t(x.dataset.i18n));document.querySelectorAll("[data-i18n-placeholder]").forEach(x=>x.placeholder=t(x.dataset.i18nPlaceholder));}
function buildChapters(markdown){
 const normalized=String(markdown).replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
 const lines=normalized.split("\n"), found=[];
 lines.forEach((line,index)=>{
  const m=line.trim().match(/^#{2,3}\s*#?\s*(\d{1,2})[.)]\s+(.+?)\s*$/);
  if(m)found.push({number:Number(m[1]),title:m[2].trim(),line:index});
 });
 const unique=found.filter((item,index)=>index===0||item.number!==found[index-1].number);
 return unique.map((x,i)=>({id:"chapter-"+x.number,number:x.number,title:x.title,startLine:x.line,endLine:unique[i+1]?.line??lines.length,source:"README.md"}));
}
function chapterTitle(ch){const key=({1:"introductionTitle",2:"tagsTitle",3:"eventsTitle",4:"formsTitle",5:"tablesTitle",6:"listsTitle",7:"iframeTitle",8:"urlTitle",9:"svgTitle",10:"canvasTitle",11:"storageTitle",12:"html5Title"}[ch.number]);return key?t(key):ch.title;}
function chapterDescription(ch){const key=({1:"introductionDescription",2:"tagsDescription",3:"eventsDescription",4:"formsDescription",5:"tablesDescription",6:"listsDescription",7:"iframeDescription",8:"urlDescription",9:"svgDescription",10:"canvasDescription",11:"storageDescription",12:"html5Description"}[ch.number]);return key?t(key):"";}
function renderNavigation(){el.nav.innerHTML=state.chapters.map(ch=>'<a class="nav-link" href="#chapter/'+ch.id+'" data-chapter-id="'+ch.id+'" aria-label="'+chapterTitle(ch).replace(/"/g,"&quot;")+'" title="'+chapterTitle(ch).replace(/"/g,"&quot;")+'"><span class="nav-index">'+String(ch.number).padStart(2,"0")+'</span><span class="nav-title">'+chapterTitle(ch)+'</span></a>').join("");}
function setSidebarExpanded(expanded){state.sidebarExpanded=Boolean(expanded);el.sidebar.classList.toggle("is-expanded",state.sidebarExpanded);el.sidebarToggle.setAttribute("aria-expanded",String(state.sidebarExpanded));el.sidebarToggle.setAttribute("aria-label",state.sidebarExpanded?"Minimize chapter sidebar":"Expand chapter sidebar");el.sidebarToggle.title=state.sidebarExpanded?"Minimize sidebar":"Expand sidebar";el.sidebarToggle.querySelector("span").textContent=state.sidebarExpanded?"‹":"›";}
function renderTopics(){el.grid.innerHTML=state.chapters.map(ch=>'<a class="topic-card" href="#chapter/'+ch.id+'" data-search-text="'+(chapterTitle(ch)+" "+ch.title).toLowerCase()+'"><div class="topic-card-top"><span class="topic-number">'+String(ch.number).padStart(2,"0")+'</span><span class="topic-arrow">↗</span></div><h3>'+chapterTitle(ch)+'</h3><p>'+chapterDescription(ch)+'</p></a>').join("");el.count.textContent=state.chapters.length+" "+t("topicsLabel");}
function setLanguage(language){state.language=language==="id"?"id":"en";state.translations=state.catalog.translations[state.language]||state.catalog.translations.en;el.language.value=state.language;applyTranslations();renderNavigation();renderTopics();if(state.currentChapter)renderChapter(state.currentChapter,false);}
function setMode(mode){state.mode=mode==="original"?"original":"modern";document.documentElement.dataset.mode=state.mode;el.modeButtons.forEach(b=>{const active=b.dataset.mode===state.mode;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));});if(state.currentChapter)el.content.classList.toggle("is-original",state.mode==="original");}
function setTheme(theme){state.theme=theme==="dark"?"dark":"light";document.documentElement.dataset.theme=state.theme;el.theme.setAttribute("aria-label",state.theme==="dark"?"Switch to light theme":"Switch to dark theme");}
function routeTo(id){const ch=state.chapters.find(x=>x.id===id);if(!ch)return;if(location.hash!=="#chapter/"+id)location.hash="chapter/"+id;else renderChapter(ch);}
async function renderChapter(ch,scroll=true){
 state.currentChapter=ch;el.home.hidden=true;el.reader.hidden=false;
 document.querySelector("#reader-category").textContent=t("chapterLabel")+" "+String(ch.number).padStart(2,"0");
 document.querySelector("#reader-title").textContent=chapterTitle(ch);
 document.querySelector("#reader-description").textContent=chapterDescription(ch);
 el.notice.hidden=state.language!=="id";el.notice.textContent=t("translationNotice");
 el.content.innerHTML='<p class="loading-message">Loading chapter...</p>';
 el.nav.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("is-active",a.dataset.chapterId===ch.id));
 const previous=state.chapters.find(x=>x.number===ch.number-1),next=state.chapters.find(x=>x.number===ch.number+1);
 document.querySelector("#reader-position").textContent=ch.number+" / "+state.chapters.length;
 const pb=document.querySelector("#previous-chapter"),nb=document.querySelector("#next-chapter");
 pb.disabled=!previous;nb.disabled=!next;document.querySelector("#previous-label").textContent=previous?chapterTitle(previous):t("previousChapter");document.querySelector("#next-label").textContent=next?chapterTitle(next):t("nextChapter");
 pb.onclick=()=>previous&&routeTo(previous.id);nb.onclick=()=>next&&routeTo(next.id);
 try{
  const lines=state.source.split("\n"),markdown=lines.slice(ch.startLine,ch.endLine).join("\n").trim();
  el.content.innerHTML=DOMPurify.sanitize(marked.parse(markdown,{gfm:true}));
  el.content.classList.toggle("is-original",state.mode==="original");
  let extra="";if(ch.number===2)extra+='<p><a href="html5-tags.md">html5-tags.md ↗</a></p>';if(ch.number===3)extra+='<p><a href="html5-events.md">html5-events.md ↗</a></p>';
  document.querySelector("#reader-supplements").innerHTML='<h3>'+t("sourceMaterial")+'</h3>'+extra+'<p><a href="README.md">'+t("sourceDocument")+' ↗</a></p>';
 }catch(error){console.error(error);el.content.innerHTML='<p class="reader-error">Unable to render this chapter.</p>';}
 if(scroll)window.scrollTo({top:0,behavior:"instant"});
}
function showHome(){state.currentChapter=null;el.reader.hidden=true;el.home.hidden=false;if(location.hash)history.replaceState(null,"",location.pathname+location.search);el.nav.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("is-active"));window.scrollTo({top:0,behavior:"instant"});}
function handleRoute(){const m=location.hash.match(/^#chapter\/chapter-(\d+)$/);if(!m){el.reader.hidden=true;el.home.hidden=false;state.currentChapter=null;return;}const ch=state.chapters.find(x=>x.number===Number(m[1]));if(ch)renderChapter(ch,false);}
async function init(){try{state.catalog=await getJson("content/catalog.json");state.source=await getText("content/chapters.md");if(!window.marked||!window.DOMPurify)throw Error("Markdown libraries did not load. Check your internet connection.");state.chapters=buildChapters(state.source);if(!state.chapters.length){const headings=state.source.split(/\r?\n/).filter(line=>/^\s*#{1,4}/.test(line)).slice(0,8);throw Error("No numbered chapters were detected in README.md. The file was loaded, but its heading format was not recognized. Sample headings: "+(headings.join(" | ")||"(no Markdown headings found)"));}setLanguage(state.catalog.defaultLanguage||"en");setMode(state.catalog.defaultMode||"modern");setTheme("light");setSidebarExpanded(true);el.language.addEventListener("change",e=>setLanguage(e.target.value));el.sidebarToggle.addEventListener("click",()=>setSidebarExpanded(!state.sidebarExpanded));el.modeButtons.forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));el.theme.addEventListener("click",()=>setTheme(state.theme==="light"?"dark":"light"));document.querySelector("#back-home").addEventListener("click",showHome);document.querySelector("#home-link").addEventListener("click",e=>{e.preventDefault();showHome();});window.addEventListener("hashchange",handleRoute);document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)){e.preventDefault();el.search.focus();}if(e.key==="Escape"&&state.currentChapter)showHome();});handleRoute();}catch(error){console.error(error);document.querySelector("#main-content").innerHTML='<section class="original-panel"><h2>Application could not be initialized</h2><p>'+error.message+'</p></section>';}}
init();