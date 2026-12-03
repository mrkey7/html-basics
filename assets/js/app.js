const ORIGINAL_BASE="https://learning-zone.github.io/html-basics/";
const el={
 content:document.querySelector("#source-content"),
 toggle:document.querySelector("#control-toggle"),
 panel:document.querySelector("#control-panel"),
 tocButton:document.querySelector("#toc-shortcut"),
 theme:document.querySelector("#theme-toggle")
};
let tocTarget=null;
function closePanel(){
 el.panel.hidden=true;
 el.toggle.setAttribute("aria-expanded","false");
 el.toggle.setAttribute("aria-label","Open controls");
}
function togglePanel(){
 const opening=el.panel.hidden;
 el.panel.hidden=!opening;
 el.toggle.setAttribute("aria-expanded",String(opening));
 el.toggle.setAttribute("aria-label",opening?"Close controls":"Open controls");
}
el.toggle.addEventListener("click",togglePanel);
document.addEventListener("pointerdown",event=>{
 if(!el.panel.hidden&&!event.target.closest(".floating-control"))closePanel();
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&!el.panel.hidden){closePanel();el.toggle.focus();}
});
el.tocButton.addEventListener("click",()=>{
 if(tocTarget){
  tocTarget.scrollIntoView({behavior:"smooth",block:"start"});
  history.replaceState(null,"",location.pathname+location.search+"#table-of-contents");
 }
 closePanel();
});
el.theme.addEventListener("click",()=>{
 const dark=document.documentElement.dataset.theme!=="dark";
 document.documentElement.dataset.theme=dark?"dark":"light";
 el.theme.querySelector("span").textContent=dark?"Tema terang":"Tema gelap";
});
async function init(){
 try{
  const response=await fetch("content/chapters.md");
  if(!response.ok)throw new Error("Cannot load content/chapters.md ("+response.status+")");
  const markdown=await response.text();
  if(!window.marked||!window.DOMPurify)throw new Error("Markdown renderer did not load. Check your internet connection.");
  marked.setOptions({gfm:true,breaks:false});
  el.content.innerHTML=DOMPurify.sanitize(marked.parse(markdown));
  el.content.querySelectorAll("a[href],img[src]").forEach(node=>{
   const attr=node.tagName==="IMG"?"src":"href",value=node.getAttribute(attr);
   if(!value||/^(https?:|mailto:|tel:|#|\/\/)/i.test(value))return;
   const clean=value.replace(/^\.\//,"");
   if(clean.startsWith("assets/")||/^(html5-tags|html5-events|html-mcq)\.md(?:$|#)/.test(clean))node.setAttribute(attr,ORIGINAL_BASE+clean);
  });
  const heading=[...el.content.querySelectorAll("h1,h2,h3,h4,h5,h6")].find(x=>x.textContent.trim().toLowerCase()==="table of contents");
  tocTarget=heading||el.content.querySelector('a[href="#table-of-contents"]')?.parentElement||null;
  const hash=decodeURIComponent(location.hash.slice(1));if(hash)document.getElementById(hash)?.scrollIntoView();
 }catch(error){console.error(error);el.content.textContent=error.message;}
}
init();