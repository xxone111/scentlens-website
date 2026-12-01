'use strict';
const samples = {
  citrus: {
    name:'青野柠光', title:'清新，落在一片青绿里。', image:'assets/scent-citrus.webp',
    alt:'青草地上的柠檬与玫瑰花瓣，柠檬轮廓由柔和发光的字符纹理呈现',
    description:'柠檬的明亮轮廓与青草的绿色背景相遇，玫瑰花瓣留下轻柔的点缀。这是属于这组数据的一种视觉表达。',
    keywords:['明亮柠檬','青绿背景','花瓣点缀'],
    scores:{lemon:.84,rose:.39,lavender:.12,grass:.73,peach:.18,clove:.03,cedarwood:.06,vanilla:.09},
    color:'#857343'
  },
  rose: {
    name:'玫瑰余光',title:'一朵玫瑰，和温柔的余韵。',image:'assets/scent-rose.webp',
    alt:'柔和粉色背景中一朵发光的玫瑰，旁边有深色香草荚和一小块雪松木，花瓣带有字符纹理',
    description:'玫瑰成为画面中心，香草荚与一小块雪松木承接温暖的色调。柔焦与发光纹理，把这组数据写成一幅安静的画。',
    keywords:['柔光玫瑰','香草暖意','木色点缀'],
    scores:{lemon:.10,rose:.86,lavender:.10,grass:.10,peach:.10,clove:.10,cedarwood:.42,vanilla:.55},
    color:'#b26f8b'
  },
  wood:{
    name:'木色留白',title:'木的轮廓，安静而清晰。',image:'assets/scent-wood.webp',
    alt:'暖灰色背景中的雪松木铅笔与弯曲木屑，木质轮廓带有细腻的发光字符纹理',
    description:'雪松维度成为主角，熟悉的木质物象承接抽象的数据。简单的轮廓和留白，让这一份气味印象有了可被记住的形状。',
    keywords:['雪松主导','木质轮廓','安静留白'],
    scores:{lemon:.10,rose:.10,lavender:.10,grass:.10,peach:.10,clove:.10,cedarwood:.85,vanilla:.10},
    color:'#9c7c66'
  }
};
const dimensions = [['lemon','柠檬'],['rose','玫瑰'],['lavender','薰衣草'],['grass','青草'],['peach','桃子'],['clove','丁香'],['cedarwood','雪松'],['vanilla','香草']];
const svgNS = 'http://www.w3.org/2000/svg';
function svgNode(type,attrs={}){const node=document.createElementNS(svgNS,type);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));return node;}
function renderRadar(sample){
  const svg=document.querySelector('#scent-radar');
  svg.replaceChildren();
  const title=svgNode('title',{id:'radar-title'});title.textContent=`${sample.name}的八维气味图谱`;
  const desc=svgNode('desc',{id:'radar-description'});desc.textContent=dimensions.map(([key,label])=>`${label} ${sample.scores[key].toFixed(2)}`).join('，')+'。分数不代表成分比例。';svg.append(title,desc);
  const cx=210,cy=159,r=100;
  const point=(i,scale=1)=>{const angle=-Math.PI/2+i*Math.PI/4;return[cx+Math.cos(angle)*r*scale,cy+Math.sin(angle)*r*scale]};
  const points=scale=>dimensions.map((_,i)=>point(i,scale).map(x=>x.toFixed(2)).join(',')).join(' ');
  [.25,.5,.75,1].forEach(scale=>svg.append(svgNode('polygon',{points:points(scale),class:'radar-grid'})));
  dimensions.forEach(([key,label],i)=>{
    const [x,y]=point(i);svg.append(svgNode('line',{x1:cx,y1:cy,x2:x,y2:y,class:'radar-axis'}));
    const [lx,ly]=point(i,1.32);const t=svgNode('text',{x:lx,y:ly+4,'text-anchor':'middle',class:'radar-label'});t.textContent=label;svg.append(t);
  });
  const dataPoints=dimensions.map(([key],i)=>point(i,sample.scores[key]).map(x=>x.toFixed(2)).join(',')).join(' ');
  svg.append(svgNode('polygon',{points:dataPoints,class:'radar-area',style:`fill:${sample.color}20;stroke:${sample.color}`}));
  dimensions.forEach(([key],i)=>{const[x,y]=point(i,sample.scores[key]);svg.append(svgNode('circle',{cx:x,cy:y,r:3.5,class:'radar-dot',style:`fill:${sample.color}`}))});
  const scoreList=document.querySelector('#score-list');scoreList.replaceChildren();
  dimensions.forEach(([key,label])=>{const row=document.createElement('div');row.className='score-row';const name=document.createElement('span');name.textContent=label;const value=document.createElement('span');value.textContent=sample.scores[key].toFixed(2);row.append(name,value);scoreList.append(row)});
}
function selectSample(key,announce=true){
  const sample=samples[key];if(!sample)return;
  document.querySelectorAll('[data-sample]').forEach(tab=>{const selected=tab.dataset.sample===key;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1});
  document.querySelector('#sample-panel').setAttribute('aria-labelledby',`tab-${key}`);
  const image=document.querySelector('#sample-image');image.src=sample.image;image.alt=sample.alt;
  document.querySelector('#sample-art-title').textContent=sample.name;
  document.querySelector('#sample-title').textContent=sample.title;
  document.querySelector('#sample-description').textContent=sample.description;
  const keywords=document.querySelector('#sample-keywords');keywords.replaceChildren();sample.keywords.forEach(word=>{const span=document.createElement('span');span.textContent=word;keywords.append(span)});
  renderRadar(sample);
  if(announce)document.querySelector('#sample-announcement').textContent=`已切换至${sample.name}，图像、描述和八维数据已更新。`;
}
document.querySelectorAll('[data-sample]').forEach(tab=>{
  tab.addEventListener('click',()=>selectSample(tab.dataset.sample));
  tab.addEventListener('keydown',event=>{
    const tabs=[...document.querySelectorAll('[data-sample]')];let index=tabs.indexOf(tab);
    if(event.key==='ArrowRight')index=(index+1)%tabs.length;else if(event.key==='ArrowLeft')index=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=tabs.length-1;else return;
    event.preventDefault();tabs[index].focus();selectSample(tabs[index].dataset.sample);
  });
});
selectSample('citrus',false);
const menuToggle=document.querySelector('.menu-toggle');const navigation=document.querySelector('#main-navigation');
function closeMenu(){menuToggle.setAttribute('aria-expanded','false');navigation.classList.remove('is-open');menuToggle.querySelector('.sr-only').textContent='打开导航'}
menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));navigation.classList.toggle('is-open',open);menuToggle.querySelector('.sr-only').textContent=open?'关闭导航':'打开导航'});
navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu()});
const dialog=document.querySelector('#film-dialog');const film=document.querySelector('#product-film');let filmTrigger=null;
document.querySelectorAll('[data-open-film]').forEach(button=>button.addEventListener('click',()=>{
  if(typeof dialog.showModal!=='function'){window.open('assets/product-film.mp4','_blank','noopener');return;}
  filmTrigger=button;dialog.showModal();document.body.classList.add('dialog-open');film.load();
}));
document.querySelector('[data-close-film]').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{film.pause();document.body.classList.remove('dialog-open');filmTrigger?.focus()});
const photoDialog=document.querySelector('#photo-dialog');
const photoFull=document.querySelector('#photo-full');
let photoTrigger=null;
document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{
  if(typeof photoDialog.showModal!=='function'){window.open(button.dataset.photo,'_blank','noopener');return;}
  photoTrigger=button;
  photoFull.src=button.dataset.photo;
  photoFull.alt=button.querySelector('img').alt;
  document.querySelector('#photo-caption').textContent=button.dataset.caption;
  photoDialog.showModal();document.body.classList.add('dialog-open');
}));
document.querySelector('[data-close-photo]').addEventListener('click',()=>photoDialog.close());
photoDialog.addEventListener('click',event=>{
  if(event.target===photoDialog){const r=photoDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)photoDialog.close();}
});
photoDialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');photoTrigger?.focus();});
document.querySelector('[data-copy-email]').addEventListener('click',async()=>{
  const status=document.querySelector('#copy-status');
  try{await navigator.clipboard.writeText('xxone111@163.com');status.textContent='邮箱已复制';}
  catch{status.textContent='请长按或选中上方邮箱复制';}
});
if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}})},{threshold:.08});
  document.querySelectorAll('.reveal').forEach(node=>observer.observe(node));document.documentElement.classList.add('js-ready');
}
