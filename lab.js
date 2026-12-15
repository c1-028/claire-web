const storageKey=type=>'fieldwork.v1.'+type+'.'+active.id;
function readStorage(type,key){
 try{
  const value=JSON.parse(window[type].getItem(key));
  if(active?.id!=='free-fall'||!value||value.heightBased)return value;
  const heightFor=time=>Math.max(.25,Math.min(1.75,Math.round(50*gravity*time*time)/100));
  return {...value,values:[heightFor(value.values?.[0])],
   rows:value.rows?.map(([time,height,tSquared])=>[height,time,tSquared]),heightBased:true};
 }catch{return null;}
}
function writeStorage(type,key,value){
 try{window[type].setItem(key,JSON.stringify(active.id==='free-fall'?{...value,heightBased:true}:value));return true;}catch{return false;}
}
function validSetup(setup){
 return Boolean(setup&&active.levels.includes(setup.course)&&Array.isArray(setup.values)&&
  setup.values.length===active.controls.length&&setup.values.every((value,i)=>{
   const [,,min,max,step]=active.controls[i];
   const steps=(value-min)/step;
   return Number.isFinite(value)&&value>=min&&value<=max&&Math.abs(steps-Math.round(steps))<1e-7;
  }));
}
function validRows(rows){
 return Array.isArray(rows)?rows.slice(0,500).filter(row=>Array.isArray(row)&&
  row.length===active.columns.length&&row.every(Number.isFinite)):[];
}
function refreshSavedButton(){
 $('load-setup').disabled=trial.phase==='running'||!validSetup(readStorage('localStorage',storageKey('saved')));
}
function preserveSession(){
 if(active)writeStorage('sessionStorage',storageKey('session'),data);
}
const simulation=$('simulation').getContext('2d'), plot=$('graph').getContext('2d');
// A larger backing bitmap keeps details crisp while retaining shared hit-test coordinates.
simulation.canvas.width=1300;
simulation.canvas.height=720;
simulation.scale(2,2);
let active, data, assembly, frame=0;
let trial={phase:'setup',fraction:0,start:null,paused:false,inspected:false};
function drawSimulation(){
 benchSurface(simulation);
 drawApparatus();
 if(trial.phase==='setup'&&benchControls.has(active.id)){
  const [,,min,max]=active.controls[0];
  drawBenchControl(simulation,active,(data.values[0]-min)/(max-min),data.values);
 }
}
function drawApparatus(){
 const p=trial.fraction;
 const observed=trial.phase==='running'||trial.phase==='read'||trial.phase==='recorded';
 if(active.id==='motion'){
  drawTrolley(simulation,data.values[0],p,trial.phase);
  drawTrolleyTrace($('trolley-plot').getContext('2d'),data.values[0],p);
  return;
 }
 const diagram=diagrams[active.id];
 if(!diagram){
  drawExperimentScene(simulation,active,trial,data.values);
  if(active.id==='free-fall'){
   const duration=Math.sqrt(2*data.values[0]/gravity);
   const trace={columns:['Elapsed time (s)','Distance fallen (m)'],outputIndex:1,measurement:([t])=>.5*gravity*t*t};
   drawTimedTrace($('trolley-plot').getContext('2d'),trace,[duration],p);
  }else if(timeInputs.has(active.id))drawTimedTrace($('trolley-plot').getContext('2d'),active,data.values,p);
  return;
 }
 const values=[...data.values];
 let elapsed=0;
 if(active.id==='pendulum')elapsed=10*period(values[0])*p;
 if(active.id==='spring')values[0]*=p;
 if(active.id==='circuit'&&!observed)values[0]=0;
 if(active.id==='wave'){
  elapsed=p*4;
  if(!observed)values[2]=0;
 }
 simulation.save();
 if(trial.phase==='running'&&active.id==='lens'){
  simulation.beginPath();simulation.rect(0,0,90+p*560,360);simulation.clip();
 }else if(trial.phase==='running'&&active.id==='refraction'){
  simulation.beginPath();simulation.rect(0,0,650,185+p*175);simulation.clip();
 }
 diagram(simulation,values,elapsed,observed);
 if(active.id==='pendulum'){
  const [length,angle]=values,r=100+length*105;
  const swing=rad(angle)*Math.cos(elapsed*2*Math.PI/period(length));
  steelPart(simulation,258,43,134,9,3);
  steelSphere(simulation,325+r*Math.sin(swing),56+r*Math.cos(swing),15);
 }
 simulation.restore();
 if(active.id==='pendulum'){
  const clock=$('pendulum-time'),count=$('pendulum-count');
  const timeText=elapsed.toFixed(3).padStart(6,'0');
  const countText=String(Math.floor(10*p+1e-9)).padStart(2,'0');
  if(clock.textContent!==timeText)clock.textContent=timeText;
  if(count.textContent!==countText)count.textContent=countText;
 }
 if(active.id==='circuit'&&observed){
  const row=active.reading(data.values);
  if(trial.phase==='running'&&row[3]>0){
   for(let i=0;i<5;i++)dot(simulation,108+((i/5+p*2)%1)*171,275,3,amber);
  }
  label(simulation,'A: '+format(row[3])+' A   ·   V: '+format(row[4])+' V',325,345,amber,'center');
 }
}
function resetTrial(){
 cancelAnimationFrame(frame);
 trial={phase:'setup',fraction:0,start:null,paused:false,inspected:false};
}
function tick(now){
 if(trial.phase!=='running'||trial.paused)return;
 const duration=active.id==='motion'?trolleyState(data.values[0]).travelTime*2000:
  active.id==='pendulum'?6000:3300;
 trial.start??=now-trial.fraction*duration;
 trial.fraction=Math.min(1,(now-trial.start)/duration);
 if(trial.fraction===1){
  trial.phase='read';
  updateControls();
  return;
 }
 $('trial-progress').value=trial.fraction;
 const plan=trialPlan(active.id);
 const stage=plan.steps[Math.min(2,Math.floor(trial.fraction*3))];
 if($('trial-instruction').textContent!==stage)$('trial-instruction').textContent=stage;
 if(active.id==='motion'){
  const state=trolleyState(data.values[0],trial.fraction);
  $('trial-observation').textContent=state.elapsed.toFixed(2)+' s · '+state.speed.toFixed(2)+' m/s';
 }
 drawSimulation();
 frame=requestAnimationFrame(tick);
}
function runPreparedTrial(){
 if(!data.assembly?.checked||trial.phase!=='prepared')return;
 trial.phase='running';
 frame=requestAnimationFrame(tick);
 updateControls();
}
function inspectResult(){
 if(trial.phase!=='read'||trial.inspected)return;
 trial.fraction=1;
 trial.inspected=true;
 updateControls();
}
$('apparatus-action').onclick=runPreparedTrial;
$('apparatus-read').onclick=inspectResult;
$('trial-action').onclick=()=>{
 if(!data.assembly?.checked||trial.phase==='running')return;
 if(trial.phase==='prepared'){runPreparedTrial();return;}
 if(trial.phase==='read'&&!trial.inspected){inspectResult();return;}
 if(trial.phase==='setup')trial.phase='prepared';
 else resetTrial();
 updateControls();
};
$('trial-pause').onclick=()=>{
 if(trial.phase!=='running')return;
 trial.paused=!trial.paused;
 if(trial.paused)cancelAnimationFrame(frame);
 else{
  trial.start=null;
  frame=requestAnimationFrame(tick);
 }
 updateControls();
};
$('trial-position').oninput=event=>{
 if(!(trial.paused||trial.phase==='read'||trial.phase==='recorded'))return;
 trial.fraction=Number(event.target.value)/1000;
 $('trial-progress').value=trial.fraction;
 drawSimulation();
};
function showBench(live){
 $('measurement-bench').hidden=!live;
 $('equipment-board').hidden=live;
 $('assembly-actions').hidden=live;
 $('live-actions').hidden=!live;
 $('shelf-panel').hidden=live;
 $('experiment-layout').classList.toggle('is-live',live);
 $('experiment-area-title').textContent=live?'Experiment procedure':'Experiment area';
}
function applyAssembly(state){
 data.assembly=state;
 showBench(state.checked);
 $('experiment-results').hidden=!state.checked&&!data.rows.length;
 if(!state.checked)resetTrial();
 updateControls();
 preserveSession();
}
$('edit-assembly').onclick=()=>{
 resetTrial();
 showBench(false);
 $('assembly-status').textContent='Move or remove equipment, or check the setup to resume.';
 $('experiment-area-title').focus({preventScroll:true});
};
function activate(experiment){
 active=experiment;
 $('equipment-board').dataset.rig=active.id;
 document.title=active.title+' | Vectolume';

 const session=readStorage('sessionStorage',storageKey('session'));
 data={
  rows:validRows(session?.rows),
  values:validSetup(session)?session.values:active.controls.map(control=>control[5]),
  configured:validSetup(session),
  course:validSetup(session)?session.course:null
 };
 resetTrial();
 $('lab').hidden=false;
 $('lab-title').textContent=active.title;
 $('lab-tags').textContent=active.kind+' · '+active.levels.map(code=>courseName(code)+' '+active.chapters[code].join(', ')).join(' / ');
 $('lab-description').textContent=active.description;
 if(!active.levels.includes(data.course))data.course=active.levels.includes(selectedCourse)?selectedCourse:active.levels[0];
 $('setup-course').innerHTML=active.levels.map(code=>`<option value="${code}">${courseName(code)}</option>`).join('');
 $('setup-course').value=data.course;
 $('setup-change').textContent=active.controls[0][0];
 $('setup-measure').textContent=active.plan.measure;
 $('setup-status').textContent='';
 $('simulation').setAttribute('aria-label',active.title+' apparatus. Current values are listed under Controls.');

 $('trolley-trace').hidden=active.id!=='motion'&&active.id!=='free-fall'&&!timeInputs.has(active.id);
 $('pendulum-stopwatch').hidden=active.id!=='pendulum';
 $('trace-caption').textContent=active.id==='motion'?'Speed–time trace for this run':'Live measurement trace for this run';
 $('trolley-plot').setAttribute('aria-label',$('trace-caption').textContent);
 $('sim-caption').textContent=active.id==='motion'?'Half-speed playback. The timer and graph show simulated physical time.':active.id==='pendulum'?'Drag the bob to set its release angle. The stopwatch uses simulated time.':active.id==='free-fall'?'Drag the clamp on the stand to set the height. Playback is slowed so the fall is visible.':benchControls.get(active.id)?.type==='rail'?'Drag the marked part along its guide, or use the controls beside the bench.':'Drag the instrument dial left or right, or use the controls beside the bench.';
 $('model').textContent=active.model;
 $('method').innerHTML=active.method.map(step=>`<li>${step}</li>`).join('');
 $('ig-tip').hidden=!active.levels.includes('0625')||active.kind==='Interactive model'&&data.course!=='0625';
 $('ig-tip').textContent='IGCSE 0625 — '+active.ig;
 $('as-tip').hidden=!active.levels.includes('9702')||active.kind==='Interactive model'&&data.course!=='9702';
 $('as-tip').textContent='AS & A Level 9702 — '+active.as;
 $('controls').innerHTML='<legend>Model settings</legend>'+active.controls.map(([name,unit,min,max,step],i)=>
  `<div class="control"><label for="control-${i}">${name}<output id="value-${i}" for="control-${i}"></output></label><input id="control-${i}" type="range" min="${min}" max="${max}" step="${step}" value="${data.values[i]}"></div>`).join('');
 active.controls.forEach((_,i)=>$('control-'+i).addEventListener('input',event=>{
  data.values[i]=Number(event.target.value);
  resetTrial();
  updateControls();
 }));
 assembly=createAssembly(active,session?.assembly,state=>{
  applyAssembly(state);
  if(state.checked)$('experiment-area-title').focus({preventScroll:true});
 });
 applyAssembly(assembly.state);
 $('status').textContent='';
 refreshSavedButton();
 if(!data.configured)applySetup();
 else updateControls();
 updateData();
}
function setControlValues(values){
 data.values=values;
 resetTrial();
 values.forEach((value,i)=>$('control-'+i).value=value);
 updateControls();
}
function applySetup(){
 data.course=$('setup-course').value;
 const values=active.controls.map(control=>control[5]);
 values[0]=active.plan.settings[0];
 // Preserve the fixed conditions of any series the student has already recorded.
 if(data.rows.length)values.splice(1,values.length-1,...data.rows[0].slice(1,values.length));
 data.configured=true;
 setControlValues(values);
 $('setup-status').textContent=data.rows.length
  ? 'Restored the fixed values from your recorded series.'
  : 'Suggested starting values selected.';
}
$('auto-setup').onclick=applySetup;
$('setup-course').onchange=()=>{
 data.course=$('setup-course').value;
 updateSetupGuide();
 $('setup-status').textContent='';
};
function updateSetupGuide(){
 if(active.kind==='Interactive model'){
  $('ig-tip').hidden=data.course!=='0625';
  $('as-tip').hidden=data.course!=='9702';
 }
 $('setup-fixed').textContent=active.controls.slice(1).map(([name,unit],i)=>
  name+' = '+format(data.values[i+1])+(unit?' '+unit:'')
 ).join(' · ')||'Model conditions';
 const unit=active.controls[0][1];
 const settings=active.plan.settings.join(', ')+(unit?' '+unit:'');
 const analysis=data.course==='9702'
  ? active.fit===false?' Describe the pattern and evaluate the model assumptions.':' Use the graph to interpret the gradient or intercept.'
  : ' Record one reading per setting and describe the trend.';
 $('setup-plan').textContent='Suggested settings: '+settings+'.'+analysis;
}
function updateControls(){
 updateSetupGuide();
 const phase=trial.phase, measuring=phase==='running', canRead=phase==='read'||phase==='recorded';
 const available=data.assembly?.checked;
 const plan=trialPlan(active.id);
 const step=measuring||phase==='prepared'?'run':canRead?'read':'prepare';
 for(const key of ['prepare','run','read']){
  const item=$('step-'+key);
  if(key===step)item.setAttribute('aria-current','step');
  else item.removeAttribute('aria-current');
 }
 const instruction={
  setup:plan.prepare,prepared:'Use the control on the apparatus to start. '+plan.steps[0]+'.',
  running:trial.paused?'Paused. Move the slider to inspect the process.':plan.steps[0],
  read:trial.inspected?'Add the captured reading to your table.':'Read the instrument on the apparatus to capture the result.',
  recorded:'Change the independent variable or repeat the trial.'
 };
 $('trial-instruction').textContent=instruction[phase];
 $('trial-action').textContent={
  setup:'Prepare apparatus',prepared:plan.action,running:'Measuring…',read:trial.inspected?'Repeat trial':'Read instrument',recorded:'Next trial'
 }[phase];
 $('trial-action').disabled=!available||measuring;
 $('trial-progress').hidden=!measuring;
 $('trial-progress').value=trial.fraction;
 $('trial-playback').hidden=!measuring&&!canRead;
 $('trial-pause').hidden=!measuring;
 $('trial-pause').textContent=trial.paused?'Resume':'Pause';
 $('trial-review').hidden=(!measuring||!trial.paused)&&!canRead;
 $('trial-position').value=Math.round(trial.fraction*1000);
 updateBenchActions(active,data.values,phase,trial.inspected);
 $('trial-observation').textContent=active.id==='motion'&&canRead?'Finish reached in '+trolleyState(data.values[0]).travelTime.toFixed(2)+' s':'';
 $('simulation').classList.toggle('ramp-drag-ready',active.id==='motion'&&!measuring);
 $('controls').disabled=measuring;
 $('reset').disabled=measuring;
 $('auto-setup').disabled=!available||measuring;
 $('save-setup').disabled=!available||measuring;
 refreshSavedButton();
 if(measuring)$('load-setup').disabled=true;
 active.controls.forEach(([,unit],i)=>$('value-'+i).textContent=format(data.values[i])+(unit?' '+unit:''));
 const row=canRead&&trial.inspected?active.reading(data.values):null;
 const y=active.outputIndex??active.axes[1];
 const measurementIndex=active.id==='pendulum'?2:y;
 $('readout').textContent=row?active.columns[measurementIndex]+' = '+format(row[measurementIndex]):'';
 const changed=data.rows.length&&data.values.slice(1).some((value,i)=>value!==data.rows[0][i+1]);
 $('constraint').textContent=changed?'Restore the fixed settings from your first reading or clear the table to start a new series.':'Only vary '+active.controls[0][0].toLowerCase()+' within a series.';
 $('record').disabled=!available||phase!=='read'||!trial.inspected||Boolean(changed);
 drawSimulation();
}
function bestFit(points){
 if(points.length<2)return null;
 const mean=(i)=>points.reduce((sum,p)=>sum+p[i],0)/points.length;
 const mx=mean(0),my=mean(1);
 const spread=points.reduce((sum,[x])=>sum+(x-mx)**2,0);
 if(!spread)return null;
 const slope=points.reduce((sum,[x,y])=>sum+(x-mx)*(y-my),0)/spread;
 return {slope,intercept:my-slope*mx};
}
function updateData(){
 const {rows}=data;
 $('table-head').innerHTML='<tr>'+active.columns.map(c=>`<th scope="col">${c}</th>`).join('')+'</tr>';
 $('table-body').innerHTML=rows.length?rows.map(row=>'<tr>'+row.map(n=>`<td>${format(n)}</td>`).join('')+'</tr>').join(''):
  `<tr><td colspan="${active.columns.length}">No readings recorded</td></tr>`;
 $('export').disabled=$('clear').disabled=!rows.length;
 $('experiment-results').hidden=!data.assembly?.checked&&!rows.length;
 const [xi,yi]=active.axes, xName=active.columns[xi],yName=active.columns[yi];
 const points=rows.map(row=>[row[xi],row[yi]]);
 const fit=active.fit===false?null:bestFit(points);
 const left=88,right=620,top=25,bottom=292;
 const maximum=i=>points.length?Math.max(...points.map(p=>p[i]))*1.12||1:1;
 const xmax=maximum(0),ymax=maximum(1);
 const px=x=>left+x/xmax*(right-left),py=y=>bottom-y/ymax*(bottom-top);
 grid(plot);
 $('graph-info').textContent=yName+' versus '+xName;
 $('graph').setAttribute('aria-label',yName+' versus '+xName+', '+points.length+' readings. Values appear in the readings table.');
 for(let i=0;i<=5;i+=1){
  const x=px(i*xmax/5),y=py(i*ymax/5);
  line(plot,[[x,top],[x,bottom]],'#e3d9e8',1);
  line(plot,[[left,y],[right,y]],'#e3d9e8',1);
  label(plot,format(Number((i*xmax/5).toPrecision(3))),x,bottom+23,muted,'center');
  label(plot,format(Number((i*ymax/5).toPrecision(3))),left-8,y+5,muted,'right');
 }
 line(plot,[[left,top],[left,bottom],[right,bottom]],muted);
 label(plot,xName,(left+right)/2,344,mint,'center');
 plot.save();plot.translate(18,(top+bottom)/2);plot.rotate(-Math.PI/2);
 label(plot,yName,0,0,mint,'center');plot.restore();
 if(fit){
  plot.save();plot.beginPath();plot.rect(left,top,right-left,bottom-top);plot.clip();
  line(plot,[[left,py(fit.intercept)],[right,py(fit.slope*xmax+fit.intercept)]],amber,2,[6,4]);plot.restore();
 }
 points.forEach(([x,y])=>dot(plot,px(x),py(y),5));
 $('fit').textContent=active.fit===false?'Use the plotted points to describe the relationship.':fit?'Gradient '+format(fit.slope)+' · Intercept '+format(fit.intercept):'Record two distinct x-values to calculate a best-fit line.';
}
$('reset').onclick=()=>{
 setControlValues(active.controls.map(control=>control[5]));
 $('setup-status').textContent='';
};
$('record').onclick=()=>{
 if($('record').disabled)return;
 if(data.rows.length>=500){$('status').textContent='Series limit reached. Export or clear your readings.';return;}
 data.rows.push(active.reading(data.values));
 trial.phase='recorded';
 updateData();updateControls();preserveSession();
 $('status').textContent=data.rows.length+' simulated readings recorded.';
};
$('clear').onclick=()=>{
 data.rows=[];updateData();updateControls();preserveSession();$('status').textContent='Readings cleared.';
};
$('export').onclick=()=>{
 const csv=[['Source',...active.columns],...data.rows.map(row=>['Simulated ideal model',...row.map(format)])]
  .map(row=>row.join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
 const download=document.createElement('a');download.href=url;download.download=active.id+'-simulated.csv';
 document.body.append(download);download.click();download.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('status').textContent='CSV download started.';
};

const experiment=experiments.find(item=>item.id===pageParams.get('lab'));
if(experiment){
 const returnParams=new URLSearchParams(pageParams);
 returnParams.delete('lab');
 $('catalogue-return').href='experiments.html'+(returnParams.size?'?'+returnParams:'');
 activate(experiment);
 enableBenchDrag($('apparatus-action'),experiment.id,runPreparedTrial);
 const permitted=()=>data.assembly?.checked&&trial.phase!=='running'&&!$('measurement-bench').hidden;
 function setSlider(index,value){
  const slider=$('control-'+index);
  slider.value=value;
  if(data.values[index]!==Number(slider.value))slider.dispatchEvent(new Event('input',{bubbles:true}));
 }
 const setPrimary=value=>setSlider(0,value);
 if(experiment.id==='motion'){
  enableRampDrag($('simulation'),()=>data.values[0],permitted,setPrimary);
 }else if(experiment.id==='free-fall'){
  enableInstrumentDrag($('simulation'),permitted,
   (x,y)=>Math.hypot(x-168,y-(dropGeometry(active.id,data.values).top-17))<=29,
   (x,y)=>setPrimary((225-y)/100));
 }else if(experiment.id==='pendulum'){
  enableInstrumentDrag($('simulation'),()=>permitted()&&trial.phase==='setup',(x,y)=>{
   const r=100+105*data.values[0],angle=rad(data.values[1]);
   return Math.hypot(x-(325+r*Math.sin(angle)),y-(56+r*Math.cos(angle)))<=26;
  },(x,y)=>setSlider(1,degrees(Math.atan2(Math.abs(x-325),Math.max(1,y-56)))));
 }else{
  const [,,min,max]=experiment.controls[0];
  attachBenchControl($('simulation'),experiment,()=>permitted()&&trial.phase==='setup',
   ()=>(data.values[0]-min)/(max-min),fraction=>setPrimary(min+(max-min)*fraction));
 }
 window.addEventListener('pagehide',preserveSession);
 window.addEventListener('pageshow',refreshSavedButton);
 $('save-setup').onclick=()=>{
  const saved=writeStorage('localStorage',storageKey('saved'),{course:data.course,values:data.values,assembly:data.assembly});
  $('save-status').textContent=saved?'Settings saved for this experiment.':'This browser could not save settings for this local file.';
  refreshSavedButton();
 };
 $('load-setup').onclick=()=>{
  const saved=readStorage('localStorage',storageKey('saved'));
  if(!validSetup(saved)){
   $('save-status').textContent='No compatible saved settings were found.';
   refreshSavedButton();
   return;
  }
  data.course=saved.course;
  $('setup-course').value=data.course;
  setControlValues(saved.values);
  if(saved.assembly)applyAssembly(assembly.restore(saved.assembly));
  preserveSession();
  $('setup-status').textContent='';
  $('save-status').textContent='Saved settings loaded.';
 };
}else{
 $('lab-missing').hidden=false;
}
