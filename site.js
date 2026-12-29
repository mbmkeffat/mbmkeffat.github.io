'use strict';
const $ = id => document.getElementById(id);
const paths = {
  left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',down:'M12 4v16m-7-7 7 7 7-7',
  external:'M5 19 19 5M6 5h13v13',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M6 18 18 6',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l6 6',
};
const logos = {
  scholar:'M0 9 12 1l12 8-12 8zM5 14l7 5 7-5v5q-7 5-14 0ZM22 11v8h-1v-7z',
  linkedin:'M3 2h18q1 0 1 1v18q0 1-1 1H3q-1 0-1-1V3q0-1 1-1M5 9v10h3V9zm1.5-5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 1 0 0-3.5M10 9v10h3v-5q0-2.5 1.7-2.5 1.6 0 1.6 2.5v5H19v-6q0-4.3-3.5-4.3-1.6 0-2.5 1.5V9z',
};
function icon(name){
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path '+(logos[name]?'fill="currentColor" fill-rule="evenodd"':'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"')+' d="'+(logos[name]||paths[name])+'"/></svg>';
}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const esc = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const doi = p=>p.url||'https://doi.org/'+p.doi;
const find = (array,id)=>array.find(x=>x.id===id);
// Thematic groupings refer to the published records by stable IDs.
// Illustrations are conceptual and independent of the publications.
const materialsArea='Materials & electrochemistry';
const inArea=(p,name)=>p.area===name||p.secondaryArea===name;
const collections={
  materials:{name:materialsArea, ids:papers.filter(p=>inArea(p,materialsArea)).map(p=>p.id)},
  cell:{name:'Cell cooling and thermal management',ids:["10.70259/engjer.2024.851821","cool","thermal","10.1002/apj.1999"]},
  module:{name:'Module performance and aging',ids:['thermal']},
  pack:{name:'Pack design and cost',ids:["pack","nmc","us-cost","10.1149/ma2025-023398mtgabs","10.1149/ma2025-02683272mtgabs"]}
};
const materialTopics=[
  ['DFT & ion transport',["10.1039/d3ta03543c","10.1021/acsami.0c17975","10.1016/j.jpowsour.2018.10.077"],'DFT density functional theory atomistic simulation'],
  ['Electrolyte development',["ec","10.1016/j.ensm.2018.08.021","10.1039/c9ta03784e","10.1002/adfm.202010261","10.1002/aenm.202001235","10.1016/j.jpowsour.2019.01.082","thesis","10.1002/celc.201800643"],'electrolyte development'],
  ['Impedance & relaxation',["drt","10.1149/ma2018-01/44/2554","10.1149/1945-7111/acbca4","10.1016/j.electacta.2019.134853","10.1149/ma2018-01/46/2642","10.1149/2.1241714jes"],'relaxation'],
  ['Lead-acid modeling',["lead","10.1149/ma2025-026919mtgabs","10.1149/ma2024-013629mtgabs"],'lead acid lead-acid modeling PbSO4'],
  ['Catalysis',["10.1016/j.matre.2021.100018","10.1002/adfm.202008077"],'catalysis'],
  ['Materials & design',["nmc","10.1149/ma2025-02683272mtgabs","materials"],'materials design']
];
const aliases=new Map(materialTopics.flatMap(([,ids,tags])=>ids.map(id=>[id,tags])));
for(const id of ['nmc','10.1149/ma2025-02683272mtgabs']){
  aliases.set(id,aliases.get(id)+' cathode active material powder powders production manufacturing costs techno-economic analysis');
}
aliases.set('10.1149/ma2025-02683272mtgabs',aliases.get('10.1149/ma2025-02683272mtgabs')+' LFP LMFP');
for(const id of ["10.1016/j.electacta.2019.134853","10.1149/ma2018-01/44/2554","drt","10.1149/1945-7111/acbca4"])aliases.set(id,'EIS electrochemical impedance spectroscopy');
for(const id of ["10.1149/ma2018-01/44/2554","drt","10.1149/1945-7111/acbca4"])aliases.set(id,aliases.get(id)+' DRT relaxation');
for(const id of ["10.1149/ma2018-01/46/2642","10.1149/2.1241714jes"])aliases.set(id,'ECR electrical conductivity relaxation');
const scales=document.querySelectorAll('input[name="scale"]');
function showScale(input){
  for(const item of scales) $('view-'+item.value).hidden=item!==input;
  const group=collections[input.value];
  const count=group.ids.filter(id=>find(papers,id).type==='Journal article').length;
  $('topic').textContent=input.dataset.topic;
  $('related').dataset.scale=input.value;
  $('groupCount').textContent=count+(count===1?' journal article':' journal articles');
  $('related').setAttribute('aria-label',$('groupCount').textContent+' on '+group.name);
}
for(const input of scales) input.onchange=()=>showScale(input);
showScale(document.querySelector('input[name="scale"]:checked'));
function menu(on){
  $('nav').classList.toggle('open',on);
  $('menu').setAttribute('aria-expanded',String(on));
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});

function monthYear(p){
  const month=Number(p.published?.split('-')[1]);
  return month?new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(new Date(p.year,month-1,1)):String(p.year);
}
function newsPaperLabel(p){
  if(p.type!=='Journal article')return p.type;
  const position=p.authors?.findIndex(name=>/^Mohammed (?:B\. )?Effat$/i.test(name.trim()))??-1;
  if(position<0)return p.type;
  if(p.authors.length===1)return 'Sole-author journal article';
  return position===0?'First-author journal article':'Co-authored journal article';
}
// Use ISO dates without inventing a day for month-only entries.
function collectNews(events,records){
  const entries=[...events], groups=new Map();
  for(const p of records){
    if(p.year<2021)continue;
    const published=p.published||String(p.year);
    if(p.type==='Meeting abstract'){
      const key=published+'|'+p.journal;
      if(!groups.has(key)){
        const item={published,group:'abstracts',title:p.journal,records:[]};
        groups.set(key,item);
        entries.push(item);
      }
      groups.get(key).records.push(p);
    }else if(p.type==='Journal article'||p.type==='Conference paper'){
      entries.push({published,group:'papers',kind:newsPaperLabel(p),title:p.title,context:p.journal,url:doi(p)});
    }
  }
  return entries.sort(newestFirst);
}
const newsItems=collectNews(activity,papers);
const newsGroups=[['','All Activity'],['papers','Research Papers'],['abstracts','Meeting Abstracts'],['talks','Talks & Events'],['service','Professional Service'],['outreach','Outreach & Training'],['awards','Awards'],['career','Career & Mentoring']];
const newsSize=6;
let newsPage=0,newsGroup='';
function newsLink(title,url){
  return '<a href="'+esc(url)+'">'+esc(title)+' '+icon(url.startsWith('#')?'down':'external')+'</a>';
}
function newsMarkup(item){
  const date=item.dateLabel?esc(item.dateLabel):monthYear({year:Number(item.published.slice(0,4)),published:item.published});
  const many=item.records?.length>1;
  const kind=item.records?(many?'Co-authored abstracts':'Meeting abstract'):item.kind;
  const tag='<div class="tag"><time datetime="'+item.published+'">'+date+'</time><span aria-hidden="true">/</span><span>'+esc(kind)+'</span></div>';
  let content;
  if(many){
    content='<h3>'+esc(item.title)+'</h3><details><summary>View '+item.records.length+' titles</summary><ul>'+
      item.records.map(p=>'<li>'+newsLink(p.title,doi(p))+'</li>').join('')+'</ul></details>';
  }else{
    const p=item.records?.[0];
    const title=p?p.title:item.title, url=p?doi(p):item.url, context=p?p.journal:item.context;
    content='<h3>'+newsLink(title,url)+'</h3>';
    if(context) content+='<p>'+esc(context)+'</p>';
    if(item.place) content+='<span class="eventPlace">'+esc(item.place)+'</span>';
  }
  return '<article data-group="'+item.group+'">'+tag+content+'</article>';
}
function renderNews(moveFocus=false){
  const matches=newsItems.filter(n=>!newsGroup||n.group===newsGroup);
  const start=newsPage*newsSize;
  $('notices').innerHTML=matches.slice(start,start+newsSize).map(newsMarkup).join('');
  for(const b of $('newsFilters').children) b.setAttribute('aria-pressed',String(b.dataset.group===newsGroup));
  $('newsPages').hidden=matches.length<=newsSize;
  $('newsPrev').disabled=newsPage===0;
  $('newsNext').disabled=start+newsSize>=matches.length;
  $('newsStatus').textContent=(newsPage+1)+' / '+Math.ceil(matches.length/newsSize);
  if(moveFocus){
    $('notices').focus({preventScroll:true});
    $('news').scrollIntoView({block:'start'});
  }
}
for(const [key,label] of newsGroups){
  if(key&&!newsItems.some(n=>n.group===key))continue;
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.dataset.group=key;
  button.setAttribute('aria-controls','notices');
  button.onclick=()=>{newsGroup=key;newsPage=0;renderNews()};
  $('newsFilters').append(button);
}
$('newsPrev').onclick=()=>{newsPage--;renderNews(true)};
$('newsNext').onclick=()=>{newsPage++;renderNews(true)};
document.querySelector('#nav a[href="#news"]').addEventListener('click',()=>{newsPage=0;newsGroup='';renderNews()});
renderNews();
let area='',collection='',subset=null;
for (const [label,ids] of materialTopics){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=()=>{subset=subset===ids?null:ids;updateResults()};
  $('subfields').appendChild(button);
}
const topics=document.querySelectorAll('.area');
for(const button of topics) button.onclick=()=>{
  collection='';subset=null;
  area=area===button.dataset.area?'':button.dataset.area;
  updateResults();
};
const types=[['','All records'],['Journal article','Journal articles'],['Conference paper','Conference papers'],['Meeting abstract','Meeting abstracts'],['PhD thesis','PhD thesis']];
let kind='',expanded=false;
const limit=6;
const normalize=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‐‑‒–—]/g,'-').toLowerCase();
for(const [value,label] of types){
  const button=document.createElement('button');
  button.type='button';button.dataset.kind=value;
  button.innerHTML=label+' <span>'+papers.filter(p=>!value||p.type===value).length+'</span>';
  button.onclick=()=>{kind=value;updateResults()};
  $('kinds').appendChild(button);
}
function formatRecord(p){
  const byline=p.authors.map(name=>/\bEffat\b/.test(name)?'<b>'+esc(name)+'</b>':esc(name)).join(', ');
  return '<a class="paper" href="'+esc(doi(p))+'"><time class="year" datetime="'+(p.published||p.year)+'" title="'+monthYear(p)+'">'+p.year+'</time><div><span class="source">'+esc(p.type)+' &nbsp; · &nbsp; '+esc(p.journal)+'</span><strong>'+esc(p.title)+'</strong><small>'+byline+'</small></div><span class="rowlink">'+(p.url?'Source':'DOI')+' '+icon('external')+'</span></a>';
}
function search(){
  const terms=normalize($('search').value).trim().split(/\s+/);
  const group=collections[collection];
  const ids=subset||group?.ids;
  const entries=ids?ids.map(id=>find(papers,id)):papers.slice();
  $('collection').hidden=!group;
  $('groupTitle').textContent=group?.name||'';
  $('subfields').hidden=area!==materialsArea;
  Array.from($('subfields').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(subset===materialTopics[i][1])));
  const matches=entries.filter(p=>{
    if(area&&!inArea(p,area))return false;
    const s=normalize([p.title,p.journal,p.authors.join(' '),p.doi,p.year,p.area,p.secondaryArea,p.type,aliases.get(p.id)].join(' '));
    return terms.every(t=>s.includes(t));
  });
  const hits=matches.filter(p=>!kind||p.type===kind);
  hits.sort(newestFirst);
  const visible=expanded?hits:hits.slice(0,limit);
  const unit=kind?types.find(([key])=>key===kind)[1].toLowerCase():'records';
  const noun=hits.length===1?(kind||'record'):unit;
  $('results').textContent=hits.length?'Showing '+visible.length+' of '+hits.length+' '+noun:'No matches. Clear the filters or try another search.';
  for(const b of topics)b.setAttribute('aria-pressed',String(b.dataset.area===area));
  for(const b of $('kinds').children){
    b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
    const count=matches.filter(p=>!b.dataset.kind||p.type===b.dataset.kind).length;
    b.querySelector('span').textContent=count;
    b.hidden=!!b.dataset.kind&&b.dataset.kind!==kind&&count===0;
  }
  $('list').innerHTML=visible.map(formatRecord).join('');
  $('more').hidden=hits.length<=limit;
  $('more').setAttribute('aria-expanded',String(expanded));
  $('more').textContent=expanded?'Show fewer records':'Show all '+hits.length+' '+noun;
}
function updateResults(){expanded=false;search()}
function reset(field='',scale=''){
  kind=scale?'Journal article':'';area=scale==='materials'?materialsArea:field;
  collection=scale==='materials'?'':scale;
  subset=null;$('search').value='';updateResults();
}
$('unselect').onclick=$('reset').onclick=()=>reset();
$('search').oninput=updateResults;
$('more').onclick=()=>{
  expanded=!expanded;search();
  if(!expanded)$('papers').scrollIntoView();
  else $('list').children[limit]?.focus({preventScroll:true});
};
for(const link of document.querySelectorAll('a[href="#papers"]')){
  link.addEventListener('click',()=>{
    reset(link.dataset.field,link.dataset.scale);
  });
}
search();

document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('nav').classList.contains('open')){
    menu(false);
    $('menu').focus();
  }
});
document.addEventListener('focusin',e=>{
  if($('nav').classList.contains('open') && !e.target.closest('#menu, #nav'))menu(false);
});

// Keep the return link available while the navigation is out of view.
const header=document.querySelector('header');
const backTop=$('backTop');
const footer=document.querySelector('footer');
function showTopLink(){
  backTop.hidden=header.getBoundingClientRect().bottom>0 ||
    footer.getBoundingClientRect().bottom<=innerHeight+1;
}
backTop.addEventListener('click',()=>{
  menu(false);
  header.focus({preventScroll:true});
});
window.addEventListener('scroll',showTopLink,{passive:true});
window.addEventListener('resize',showTopLink);
new ResizeObserver(showTopLink).observe(document.body);
showTopLink();
