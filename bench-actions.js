'use strict';

// Positions are in the same coordinate system as the 650 × 360 apparatus
// drawing. The visible controls are regular buttons, so keyboard users can
// perform the same instrument actions.
const apparatusTargets={
 motion:values=>{const ramp=rampGeometry(values[0]);return [ramp.x+22,ramp.y-24,'Release trolley'];},
 pendulum:values=>{const r=100+105*values[0],a=rad(values[1]);return [325+r*Math.sin(a),56+r*Math.cos(a),'Release bob'];},
 spring:()=>[177,220,'Drag or add load'],
 circuit:()=>[557,220,'Close switch'],
 lens:()=>[144,103,'Switch on lamp'],
 refraction:()=>[151,124,'Switch on ray box'],
 wave:()=>[93,191,'Start vibrator'],
 scale:()=>[231,204,'Stack sheets'],
 'density-solid':()=>[233,81,'Drag or immerse sample'],
 'density-liquid':()=>[113,111,'Pour liquid'],
 pressure:()=>[252,120,'Lower probe'],
 boyle:()=>[434,174,'Press plunger'],
 'free-fall':values=>[304,dropGeometry('free-fall',values).top-3,'Release ball'],
 'fall-energy':values=>[304,dropGeometry('fall-energy',values).top-3,'Drop mass'],
 newton:()=>[137,226,'Release trolley'],
 momentum:()=>[142,226,'Release trolley'],
 circle:()=>[350,162,'Start rotation'],
 moments:()=>[420,184,'Apply load'],
 coplanar:()=>[288,175,'Apply balancing force'],
 young:()=>[303,181,'Load wire'],
 shm:()=>[301,199,'Release mass'],
 cooling:()=>[331,113,'Start timer'],
 heating:()=>[281,104,'Switch on heater'],
 melting:()=>[282,104,'Start heating'],
 convection:()=>[281,121,'Heat water'],
 conduction:()=>[146,145,'Heat rod'],
 radiation:()=>[146,152,'Warm surface'],
 'gas-can':()=>[291,135,'Cool gas'],
 brownian:()=>[305,148,'Observe particles'],
 cro:()=>[174,88,'Start signal'],
 stationary:()=>[114,146,'Start vibrator'],
 ultrasound:()=>[117,153,'Send pulse'],
 'wave-tank':()=>[106,130,'Start dipper'],
 diffraction:()=>[98,129,'Send waves'],
 reflection:()=>[221,101,'Switch on ray box'],
 tir:()=>[225,231,'Switch on ray box'],
 prism:()=>[144,139,'Switch on ray box'],
 transmission:()=>[118,146,'Switch on lamp'],
 'double-slit':()=>[121,144,'Turn on source'],
 grating:()=>[119,146,'Turn on source'],
 capacitor:()=>[114,159,'Close discharge switch'],
 wire:()=>[126,173,'Switch on supply'],
 'wire-divider':()=>[126,173,'Switch on supply'],
 parallel:()=>[126,173,'Switch on supply'],
 lamp:()=>[126,173,'Switch on lamp'],
 cell:()=>[126,173,'Connect load'],
 led:()=>[126,173,'Apply voltage'],
 transformer:()=>[131,101,'Switch on AC'],
 rectifier:()=>[120,152,'Switch on AC'],
 charge:()=>[226,166,'Apply charge'],
 electromagnet:()=>[391,233,'Switch on coil'],
 induction:()=>[151,136,'Move magnet'],
 decay:()=>[148,87,'Start counter'],
 absorption:()=>[120,155,'Expose detector'],
 particle:()=>[125,157,'Send photon'],
 orbit:()=>[369,170,'Start orbit'],
 hubble:()=>[134,157,'Observe galaxies']
};
const readTargets={
 'free-fall':[519,172,'Read timer'],'fall-energy':[519,172,'Read sensor'],
 motion:[521,41,'Read motion sensor'],pendulum:[326,323,'Read stopwatch'],spring:[465,229,'Read scale'],
 circuit:[299,69,'Read meters'],lens:[526,245,'Read image position'],
 refraction:[442,231,'Read angle'],wave:[398,245,'Measure wavelength'],
 'density-solid':[306,184,'Read cylinder']
};
function moveBenchAction(button,x,y){
 button.style.left=x/650*100+'%';
 button.style.top=y/360*100+'%';
}
function updateBenchActions(experiment,values,phase,inspected){
 const action=$('apparatus-action'), read=$('apparatus-read');
 action.hidden=phase!=='prepared';
 read.hidden=phase!=='read'||inspected;
 if(!action.hidden){
  const [x,y,title]=apparatusTargets[experiment.id](values);
  moveBenchAction(action,x,y);
  action.textContent=title;
  action.dataset.draggable=String(['spring','density-solid'].includes(experiment.id));
 }
 if(!read.hidden){
  const [x,y,title]=readTargets[experiment.id]??[548,79,'Read instrument'];
  moveBenchAction(read,x,y);
  read.textContent=title;
 }
}
function enableBenchDrag(button,experiment,run){
 const targets={spring:[300,170,62],'density-solid':[240,149,74]};
 if(!targets[experiment])return;
 let gesture=null,suppressClick=false;
 const canvas=$('simulation');
 const point=event=>{
  const r=canvas.getBoundingClientRect();
  return [(event.clientX-r.left)*650/r.width,(event.clientY-r.top)*360/r.height];
 };
 button.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  suppressClick=false;
  gesture={start:point(event),moved:false};
  button.setPointerCapture(event.pointerId);
 });
 button.addEventListener('pointermove',event=>{
  if(!gesture)return;
  const [x,y]=point(event);
  if(Math.hypot(x-gesture.start[0],y-gesture.start[1])>9)gesture.moved=true;
  if(gesture.moved)moveBenchAction(button,x,y);
 });
 button.addEventListener('pointerup',event=>{
  if(!gesture)return;
  const moved=gesture.moved;gesture=null;
  if(!moved)return;
  suppressClick=true;
  const [x,y]=point(event), [X,Y,r]=targets[experiment];
  if(Math.hypot(x-X,y-Y)<=r)run();
  else{
   const [sx,sy]=apparatusTargets[experiment](data.values);
   moveBenchAction(button,sx,sy);
   $('trial-instruction').textContent=experiment==='spring'?
    'Drop the load on the lower end of the spring.':'Drop the sample over the open measuring cylinder.';
  }
 });
 button.addEventListener('pointercancel',()=>{
  gesture=null;
  const [x,y]=apparatusTargets[experiment](data.values);
  moveBenchAction(button,x,y);
 });
 button.addEventListener('click',event=>{
  if(suppressClick&&event.detail){event.preventDefault();event.stopImmediatePropagation();suppressClick=false;}
 },true);
}
