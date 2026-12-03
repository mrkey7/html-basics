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
   link.href=LOCAL_SOURCE+anchor;
   link.target="source-frame";
   link.textContent=label.trim();
   item.append(number,link);
   el.tocList.append(item);
  });
 }catch(error){console.error(error);el.tocList.textContent=error.message;}
}
init();


// Measure the article only at scale 1 to prevent cumulative scale feedback.
const sourceFrame=document.querySelector("#source-frame");
const documentMain=document.querySelector("#main-content");
let scaleMeasureFrame=0;
function updateFrameScale(){
 if(!sourceFrame||!documentMain)return;
 if(scaleMeasureFrame)cancelAnimationFrame(scaleMeasureFrame);
 if(window.matchMedia("(max-width: 760px)").matches){
  documentMain.style.setProperty("--frame-scale","1");
  return;
 }
 const availableWidth=documentMain.clientWidth;
 // Always return to the unscaled layout before measuring the article.
 documentMain.style.setProperty("--frame-scale","1");
 scaleMeasureFrame=requestAnimationFrame(()=>{
  scaleMeasureFrame=0;
  try{
   const frameDocument=sourceFrame.contentDocument;
   const article=frameDocument&&frameDocument.querySelector("#source-content");
   const articleWidth=article?article.getBoundingClientRect().width:0;
   if(!articleWidth)return;
   const scale=Math.max(1,availableWidth/articleWidth);
   documentMain.style.setProperty("--frame-scale",scale.toFixed(3));
  }catch(error){
   console.warn("Lebar artikel lokal belum dapat diukur.",error);
  }
 });
}
if(documentMain){
 const frameObserver=new ResizeObserver(updateFrameScale);
 frameObserver.observe(documentMain);
 sourceFrame.addEventListener("load",updateFrameScale);
 window.addEventListener("resize",updateFrameScale,{passive:true});
 updateFrameScale();
}
