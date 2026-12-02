(()=>{'use strict';
const panorama=document.getElementById('archivePanorama');
const issueLinks=[...document.querySelectorAll('.archive-issue')];
const returnLink=document.querySelector('.archive-return');
const touchLinks=[...issueLinks,returnLink].filter(Boolean);
const EMPTY='../assets/panoramas/gazette-archives.webp';
const STAGES=[
  {from:1,to:1,image:'../assets/panoramas/gazette-archives-dec01.webp',count:0},
  {from:2,to:4,image:'../assets/panoramas/gazette-archives-dec02.webp',count:1},
  {from:5,to:7,image:'../assets/panoramas/gazette-archives-dec05.webp',count:2},
  {from:8,to:10,image:'../assets/panoramas/gazette-archives-dec08.webp',count:3},
  {from:11,to:13,image:'../assets/panoramas/gazette-archives-dec11.webp',count:4},
  {from:14,to:16,image:'../assets/panoramas/gazette-archives-dec14.webp',count:5},
  {from:17,to:20,image:'../assets/panoramas/gazette-archives-dec17.webp',count:6},
  {from:21,to:24,image:'../assets/panoramas/gazette-archives-dec21.webp',count:7},
  {from:25,to:25,image:'../assets/panoramas/gazette-archives-dec25.webp',count:8}
];
function archiveStage(now=new Date()){
  if(now.getFullYear()!==2026||now.getMonth()!==11)return {image:EMPTY,count:0};
  const day=now.getDate();
  return STAGES.find(stage=>day>=stage.from&&day<=stage.to)||{image:EMPTY,count:0};
}
function configureArchives(){
  const stage=archiveStage();
  panorama.src=stage.image;
  panorama.alt=stage.count?`North Pole Gazette Archives showing ${stage.count} released Gazette issue${stage.count===1?'':'s'}`:'North Pole Gazette Archives with eight empty issue slots awaiting Gazette editions';
  issueLinks.forEach((link,index)=>{
    const visible=index<stage.count;
    link.hidden=!visible;
    link.setAttribute('aria-hidden',visible?'false':'true');
    link.tabIndex=visible?0:-1;
  });
}
configureArchives();

let armedIssue=null,armedTimer=null;
touchLinks.forEach(link=>{
  link.addEventListener('click',event=>{
    if(!matchMedia('(pointer:coarse)').matches)return;
    event.preventDefault();
    if(armedIssue===link&&link.classList.contains('touch-active')){
      link.classList.remove('touch-active');
      armedIssue=null;
      clearTimeout(armedTimer);
      location.assign(link.href);
    }else{
      touchLinks.forEach(x=>x.classList.remove('touch-active')); 
      link.classList.add('touch-active');
      armedIssue=link;
      clearTimeout(armedTimer);
      armedTimer=setTimeout(()=>{
        link.classList.remove('touch-active');
        if(armedIssue===link)armedIssue=null;
      },2600);
    }
  });
});
})();
