let catalogueCourse=selectedCourse;
function filterParams(course){
 const params=new URLSearchParams();
 if(course!=='all')params.set('course',course);
 if($('chapter-filter').value)params.set('chapter',$('chapter-filter').value);
 if($('lab-search').value.trim())params.set('q',$('lab-search').value.trim());
 return params;
}
function labLink(experiment,course){
 const params=filterParams(course);
 params.set('lab',experiment.id);
 return 'lab.html?'+params.toString().replaceAll('&','&amp;');
}
function chapterOptions(course){
 const codes=course==='all'?Object.keys(chapterNames):[course];
 $('chapter-filter').innerHTML='<option value="">All chapters</option>'+codes.map(code=>
  `<optgroup label="${courseName(code)}">${chapterNames[code].map((name,i)=>`<option value="${code}/${i+1}">${i+1}. ${name}</option>`).join('')}</optgroup>`
 ).join('');
}
function catalogue(course){
 document.querySelectorAll('#filters button').forEach(button=>button.setAttribute('aria-pressed',button.dataset.course===course));
 const query=$('lab-search').value.trim().toLowerCase();
 const [chapterCourse,chapterNumber]=$('chapter-filter').value.split('/');
 const visible=experiments.filter(e=>
  (course==='all'||e.levels.includes(course))&&
  (!chapterCourse||e.chapters[chapterCourse]?.includes(Number(chapterNumber)))&&
  (!query||[e.title,e.description,e.topic,e.kind,...e.levels].join(' ').toLowerCase().includes(query))
 );
 $('catalogue-count').textContent=visible.length+' '+(visible.length===1?'investigation':'investigations');
 const cards=list=>`<div class="grid">${list.map(e=>
  `<article class="card"><span class="tag">${e.kind} · ${course==='all'?e.levels.join(' / '):course}</span><h3>${e.title}</h3><p>${e.topic}</p><a class="button" href="${labLink(e,course)}" aria-label="Set up ${e.title} lab">Set up lab</a></article>`).join('')}</div>`;
 if(course==='all'||chapterCourse||query){
  $('catalogue').innerHTML=visible.length?cards(visible):'<p>No matching investigations.</p>';
  return;
 }
 $('catalogue').innerHTML=chapterNames[course].map((name,i)=>{
  const list=visible.filter(e=>e.chapters[course]?.includes(i+1));
  return list.length?`<details class="chapter-group" open><summary>${i+1}. ${name} · ${list.length}</summary>${cards(list)}</details>`:'';
 }).join('');
}

function renderCatalogue(){
 const query=filterParams(catalogueCourse).toString();
 try{history.replaceState(null,'',query?'?'+query:'experiments.html');}catch{}
 catalogue(catalogueCourse);
}
chapterOptions(catalogueCourse);
$('chapter-filter').value=pageParams.get('chapter')||'';
$('lab-search').value=pageParams.get('q')||'';
document.querySelectorAll('#filters button').forEach(button=>button.addEventListener('click',()=>{
 catalogueCourse=button.dataset.course;
 chapterOptions(catalogueCourse);
 renderCatalogue();
}));
$('chapter-filter').onchange=renderCatalogue;
$('lab-search').oninput=renderCatalogue;
catalogue(catalogueCourse);

if(location.hash==='#coverage-audit')document.getElementById('coverage-audit').open=true;
