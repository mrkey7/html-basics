const ORIGINAL_BASE="https://learning-zone.github.io/html-basics/";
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
el.toggle.addEventListener("click",()=>setSidebarExpanded(el.shell.classList.contains("is-collapsed")));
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
  const tocSection=markdown.match(/^##\\s+Table of Contents\\s*\\r?\\n([\\s\\S]*?)(?=\\r?\\n##\\s|$)/mi);
  if(!tocSection)throw new Error("Bagian Table of Contents tidak ditemukan di chapters.md.");
  const entries=[...tocSection[1].matchAll(/^\\s*[*+-]\\s+\\[([^\\]]+)\\]\\((#[^)]+)\\)/gm)];
  if(!entries.length)throw new Error("Entri daftar isi tidak ditemukan.");
  entries.forEach(([ ,label,anchor],index)=>{
   const item=document.createElement("li");
   const link=document.createElement("a");
   const number=document.createElement("span");
   number.className="toc-number";
   number.textContent=String(index+1).padStart(2,"0");
   link.href=ORIGINAL_BASE+anchor;
   link.target="source-frame";
   link.textContent=label.trim();
   item.append(number,link);
   el.tocList.append(item);
  });
 }catch(error){console.error(error);el.tocList.textContent=error.message;}
}
init();
