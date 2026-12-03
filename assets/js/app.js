const LOCAL_SOURCE="source.html";
const el={
 shell:document.querySelector("#app-shell"),
 toggle:document.querySelector("#control-toggle"),
 tocList:document.querySelector("#toc-list"),
 theme:document.querySelector("#theme-toggle"),
 language:document.querySelector("#language-toggle"),
 languageName:document.querySelector("#language-name")
};
function setSidebarExpanded(expanded){
 // A manual sidebar toggle releases the width lock created by language switching.
 el.shell.style.removeProperty("grid-template-columns");
 el.shell.style.removeProperty("transition");
 const sidebar=el.shell.querySelector(".control-sidebar");
 sidebar?.style.removeProperty("width");
 el.shell.classList.toggle("is-collapsed",!expanded);
 el.shell.classList.toggle("is-expanded",expanded);
 el.toggle.setAttribute("aria-expanded",String(expanded));
 el.toggle.setAttribute("aria-label",expanded?"Minimalkan sidebar":"Buka sidebar");
}
document.addEventListener("click",event=>{const toggle=event.target.closest("#control-toggle");if(!toggle||!el.shell)return;event.preventDefault();const expanded=el.shell.classList.contains("is-collapsed");setSidebarExpanded(expanded);});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&el.shell.classList.contains("is-expanded")){
  setSidebarExpanded(false);
  el.toggle.focus();
 }
});
el.theme.addEventListener("click",()=>{
 const dark=document.documentElement.dataset.theme!=="dark";
 document.documentElement.dataset.theme=dark?"dark":"light";
 el.theme.title=dark?"Beralih ke tema terang":"Beralih ke tema gelap";
});
const sourceFrame=document.querySelector("#source-frame");
let currentLanguage="en";
async function loadToc(language){
 const path=language==="id"?"content/translations/id/chapters.md":"content/chapters.md";
 const response=await fetch(new URL(path,document.baseURI));
 if(!response.ok)throw new Error("Daftar isi gagal dimuat ("+response.status+").");
 const markdown=await response.text();
 const heading=language==="id"?"Daftar Isi":"Table of Contents";
 const match=new RegExp("^##\\s+"+heading+"\\s*$","mi").exec(markdown);
 if(!match)throw new Error("Bagian "+heading+" tidak ditemukan.");
 const remainder=markdown.slice(match.index+match[0].length);
 const nextHeading=remainder.search(/^##\s/m);
 const tocText=nextHeading<0?remainder:remainder.slice(0,nextHeading);
 const entries=[...tocText.matchAll(/^\s*[*+-]\s+(?:\*\s*)?\[([^\]]+)\]\((#[^)]+)\)/gm)];
 const fragment=document.createDocumentFragment();
 entries.forEach(([ ,label,anchor],index)=>{
  const item=document.createElement("li"),link=document.createElement("a"),number=document.createElement("span");
  number.className="toc-number";
  number.textContent=String(index+1).padStart(2,"0");
  number.title=label.trim(); item.title=label.trim();
  link.href=LOCAL_SOURCE+"?lang="+language+anchor;
  link.target="source-frame"; link.textContent=label.trim();
  item.append(number,link); fragment.append(item);
 });
 el.tocList.replaceChildren(fragment);
}
function lockLayoutForLanguageChange(){
 const sidebar=el.shell.querySelector(".control-sidebar");
 if(!sidebar)return;
 const width=sidebar.getBoundingClientRect().width;
 el.shell.style.transition="none";
 el.shell.style.gridTemplateColumns=width+"px minmax(0,1fr)";
 sidebar.style.width=width+"px";
}
el.language.addEventListener("click",async()=>{
 lockLayoutForLanguageChange();
 currentLanguage=currentLanguage==="en"?"id":"en";
 document.documentElement.lang=currentLanguage;
 el.languageName.textContent=currentLanguage==="en"?"English":"Indonesia";
 el.language.title=currentLanguage==="en"?"Switch language to Indonesia":"Ganti bahasa ke English";
 sourceFrame.src=LOCAL_SOURCE+"?lang="+currentLanguage;
 try{await loadToc(currentLanguage);}
 catch(error){console.error(error);el.tocList.textContent=error.message;}
});
async function init(){
 try{await loadToc(currentLanguage);}
 catch(error){console.error(error);el.tocList.textContent=error.message;}
}
init();

// Measure the source article at its natural size; only recalculate scale after layout settles.
const documentMain=document.querySelector("#main-content");
const appShell=document.querySelector("#app-shell");
let naturalArticleWidth=0;
function measureNaturalArticle(){
 if(!sourceFrame||!documentMain)return;
 if(naturalArticleWidth){
  applyFrameScale();
  return;
 }
 try{
  const article=sourceFrame.contentDocument?.querySelector("#source-content");
  naturalArticleWidth=article?article.getBoundingClientRect().width:0;
 }catch(error){
  naturalArticleWidth=0;
  console.warn("Lebar artikel lokal belum dapat diukur.",error);
 }
 applyFrameScale();
}
function applyFrameScale(){
 if(!documentMain||!naturalArticleWidth)return;
 if(window.matchMedia("(max-width: 760px)").matches){
  documentMain.style.setProperty("--frame-scale","1");
  return;
 }
 const availableWidth=documentMain.clientWidth;
 const scale=Math.max(1,availableWidth/naturalArticleWidth);
 documentMain.style.setProperty("--frame-scale",scale.toFixed(3));
}
sourceFrame?.addEventListener("load",measureNaturalArticle);
appShell?.addEventListener("transitionend",event=>{
 if(event.target===appShell&&event.propertyName==="grid-template-columns")applyFrameScale();
});
window.addEventListener("resize",()=>{naturalArticleWidth=0;measureNaturalArticle();},{passive:true});
if(sourceFrame?.contentDocument?.readyState==="complete")measureNaturalArticle();
