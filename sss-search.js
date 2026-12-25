(()=>{
"use strict";
const tr=document.documentElement.lang==="tr";
const normalize=s=>s.toLocaleLowerCase(tr?"tr":"en").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("ı","i");
const box=document.getElementById("faq-search"),input=document.getElementById("faq-filter"),out=document.getElementById("faq-result");
if(box&&input&&out){
  const groups=[...document.querySelectorAll(".faq-category")],started=document.querySelector(".faq-hub-actions");
  let searching=false, priorOpen=[];
  function filter(){
    const terms=normalize(input.value).trim().split(/\s+/).filter(Boolean),active=terms.length>0;
    if(active&&!searching)priorOpen=groups.map(g=>g.querySelector("details").open);
    let count=0;
    groups.forEach((group,i)=>{
      const details=group.querySelector("details"),title=normalize(group.querySelector(".faq-topic-link").textContent);
      let visible=0;
      for(const li of group.querySelectorAll("li")){
        li.hidden=terms.some(term=>!normalize(li.textContent+" "+title).includes(term));
        if(!li.hidden)visible++;
      }
      group.hidden=active&&visible===0;
      if(active)details.open=visible>0;
      else if(searching)details.open=priorOpen[i]||false;
      count+=visible;
    });
    if(started)started.hidden=active;
    out.textContent=active?(tr?count+" soru bulundu.":count+" "+(count===1?"question found.":"questions found.")):"";
    searching=active;
  }
  box.hidden=false;input.addEventListener("input",filter);filter();
}
const reader=document.querySelector(".faq-reader");
if(!reader)return;
const answers=[...reader.querySelectorAll(".faq-answer")],list=reader.querySelector(".faq-toc"),links=[...list.querySelectorAll("a")],prev=reader.querySelector("#faq-prev"),next=reader.querySelector("#faq-next"),pos=reader.querySelector("#faq-question-position"),progress=reader.querySelector("#faq-progress"),mode=reader.querySelector("#faq-mode"),top=reader.querySelector(".faq-reader-top"),nav=reader.querySelector(".faq-reader-nav"),topicNav=reader.querySelector(".faq-topic-nav");
if(!answers.length||!prev||!next||!pos||!progress||!mode||!top||!nav||!topicNav)return;
let index=0,all=false;
const byHash=()=>{try{return answers.findIndex(q=>q.id===decodeURIComponent(location.hash.slice(1)));}catch{return -1;}};
const questionTitle=i=>answers[i].querySelector("h2").textContent;
function setLink(link,target,label,title,cross){
  link.setAttribute("href",target);
  link.querySelector("strong").textContent=label;
  link.querySelector("small").textContent=title||"";
  link.querySelector("small").hidden=!title;
  link.dataset.crossTopic=cross?"true":"false";
}
function render(i){
  index=Math.max(0,Math.min(answers.length-1,i));
  answers.forEach((q,j)=>{q.hidden=!all&&j!==index;});
  links.forEach((a,j)=>{if(j===index)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});
  pos.textContent=all?(tr?answers.length+" soru · tüm cevaplar":answers.length+" questions · all answers"):(tr?"Soru ":"Question ")+(index+1)+" / "+answers.length;
  progress.value=index+1;progress.hidden=all;
  if(index>0)setLink(prev,"#"+answers[index-1].id,tr?"Önceki soru":"Previous question",questionTitle(index-1),false);
  else setLink(prev,reader.dataset.prevHref,reader.dataset.prevLabel,reader.dataset.prevTitle,true);
  if(index<answers.length-1)setLink(next,"#"+answers[index+1].id,tr?"Sonraki soru":"Next question",questionTitle(index+1),false);
  else setLink(next,reader.dataset.nextHref,reader.dataset.nextLabel,reader.dataset.nextTitle,true);
  nav.hidden=all;topicNav.hidden=!all;
  mode.textContent=all?(tr?"Tek tek oku":"Read one at a time"):(tr?"Tüm cevapları göster":"Show all answers");
  mode.setAttribute("aria-pressed",String(all));
  reader.classList.toggle("faq-all-mode",all);
}
function go(i,changeHash,focus){
  render(i);
  if(changeHash&&location.hash!=="#"+answers[index].id)history.pushState(null,"","#"+answers[index].id);
  if(focus){
    const heading=answers[index].querySelector("h2");
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    (all?answers[index]:reader).scrollIntoView({block:"start",behavior:"auto"});
  }
}
function handleInternal(e){
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const href=e.currentTarget.getAttribute("href");
  if(!href||!href.startsWith("#"))return;
  const i=answers.findIndex(a=>"#"+a.id===href);
  if(i<0)return;
  e.preventDefault();list.open=false;go(i,true,true);
}
links.forEach(a=>a.addEventListener("click",handleInternal));prev.addEventListener("click",handleInternal);next.addEventListener("click",handleInternal);
mode.addEventListener("click",()=>{all=!all;list.open=false;render(index);});
window.addEventListener("hashchange",()=>{const i=byHash();if(i>=0)go(i,false,true);else if(!location.hash)go(0,false,true);});
top.hidden=false;mode.hidden=false;
const initial=byHash();render(initial>=0?initial:0);
if(initial>=0)requestAnimationFrame(()=>reader.scrollIntoView({block:"start",behavior:"auto"}));
})();
