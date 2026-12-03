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
  const response=await fetch(ORIGINAL_BASE+"content/chapters.md");
  if(!response.ok)throw new Error("Daftar isi sumber tidak dapat dimuat ("+response.status+").");
  const markdown=await response.text();
  if(!window.marked)throw new Error("Markdown renderer tidak tersedia.");
  marked.setOptions({gfm:true,breaks:false});
  const parsed=document.createElement("div");
  parsed.innerHTML=marked.parse(markdown);
  const heading=[...parsed.querySelectorAll("h1,h2,h3,h4,h5,h6")].find(x=>x.textContent.trim().toLowerCase()==="table of contents");
  const sourceList=heading?.nextElementSibling;
  if(sourceList?.matches("ul,ol")){
   [...sourceList.querySelectorAll(":scope > li > a[href^='#']")].forEach((sourceLink,index)=>{
    const item=document.createElement("li");
    const link=document.createElement("a");
    const number=document.createElement("span");
    number.className="toc-number";
    number.textContent=String(index+1).padStart(2,"0");
    link.href=ORIGINAL_BASE+sourceLink.getAttribute("href");
    link.target="source-frame";
    link.textContent=sourceLink.textContent.trim();
    item.append(number,link);
    el.tocList.append(item);
   });
  }
 }catch(error){console.error(error);el.tocList.textContent=error.message;}
}
init();
