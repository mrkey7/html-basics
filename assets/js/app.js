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
 el.shell.classList.toggle("is-collapsed",!expanded);
 el.shell.classList.toggle("is-expanded",expanded);
 el.toggle.setAttribute("aria-expanded",String(expanded));
 el.toggle.setAttribute("aria-label",expanded?"Minimalkan sidebar":"Buka sidebar");
}
el.toggle.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();setSidebarExpanded(el.shell.classList.contains("is-collapsed"));});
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
el.language.addEventListener("click",()=>{
 const next=document.documentElement.lang==="en"?"id":"en";
 document.documentElement.lang=next;
 el.languageName.textContent=next==="en"?"English":"Indonesia";
 el.language.title=next==="en"?"Switch language to Indonesia":"Ganti bahasa ke English";
});
async function init(){
 try{
  // chapters.md is part of this repository, not the upstream published website.
  const tocUrl=new URL("content/chapters.md",document.baseURI);
  const response=await fetch(tocUrl);
  if(!response.ok)throw new Error("Daftar isi sumber tidak dapat dimuat ("+response.status+").");
  const markdown=await response.text();
  const tocHeading=markdown.match(/^##\s+Table of Contents\s*$/mi);
  if(!tocHeading)throw new Error("Bagian Table of Contents tidak ditemukan di chapters.md.");
  const tocStart=tocHeading.index+tocHeading[0].length;
  const tocRemainder=markdown.slice(tocStart);
  const nextHeading=tocRemainder.search(/^##\s/m);
  const tocText=nextHeading<0?tocRemainder:tocRemainder.slice(0,nextHeading);
  const entries=[...tocText.matchAll(/^\s*[*+-]\s+\[([^\]]+)\]\((#[^)]+)\)/gm)];
  entries.forEach(([ ,label,anchor],index)=>{
   const item=document.createElement("li");
   const link=document.createElement("a");
   const number=document.createElement("span");
   number.className="toc-number";
   number.textContent=String(index+1).padStart(2,"0");
   number.title=label.trim();
   item.title=label.trim();
   link.href=LOCAL_SOURCE+anchor;
   link.target="source-frame";
   link.textContent=label.trim();
   item.append(number,link);
   el.tocList.append(item);
  });
 }catch(error){console.error(error);el.tocList.textContent=error.message;}
}
init();


// Measure the source article at its natural size; only recalculate scale after layout settles.
const sourceFrame=document.querySelector("#source-frame");
const documentMain=document.querySelector("#main-content");
const appShell=document.querySelector("#app-shell");
let naturalArticleWidth=0;
function measureNaturalArticle(){
 if(!sourceFrame||!documentMain)return;
 documentMain.style.setProperty("--frame-scale","1");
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
window.addEventListener("resize",measureNaturalArticle,{passive:true});
if(sourceFrame?.contentDocument?.readyState==="complete")measureNaturalArticle();
