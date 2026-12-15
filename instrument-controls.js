'use strict';

// Canvas coordinates are in the 650 × 360 bench space. A rail follows a
// component with a meaningful position. A dial represents an instrument
// setting for models without a movable measurement point.
const railControl=(ax,ay,bx,by,label)=>({type:'rail',ax,ay,bx,by,label});
const dialControl=(x,y,label)=>({type:'dial',x,y,label});
const dialGroups=[
 [124,96,'Timing control','cooling heating melting convection brownian capacitor decay circle'],
 [95,189,'Source control','wave cro stationary wave-tank rectifier led transformer electromagnet'],
 [117,173,'Supply or load control','circuit parallel lamp cell'],
 [111,134,'Source or detector setting','radiation absorption particle grating'],
 [145,210,'Load setting','spring young shm newton'],
 [141,105,'Sample setting','density-solid density-liquid gas-can transmission'],
 [112,157,'Model input','hubble orbit'],
 [152,111,'Release or force setting','momentum coplanar reflection tir prism']
];
const benchControls=new Map(dialGroups.flatMap(([x,y,label,ids])=>
 ids.split(' ').map(id=>[id,dialControl(x,y,label)])));
for(const [id,control] of Object.entries({
 scale:railControl(179,253,179,129,'Stack height'),
 pressure:railControl(250,149,250,253,'Probe depth'),
 boyle:railControl(205,173,410,173,'Syringe volume'),
 'fall-energy':railControl(168,200,168,75,'Release clamp'),
 moments:railControl(368,157,523,157,'Load position'),
 conduction:railControl(124,89,531,89,'Probe position'),
 diffraction:railControl(301,148,301,97,'Slit opening'),
 ultrasound:railControl(330,110,540,110,'Reflector position'),
 lens:railControl(293.5,245,220,245,'Object position'),
 refraction:dialControl(135,152,'Incidence angle'),
 'double-slit':railControl(405,92,550,92,'Screen position'),
 wire:railControl(213,97,444,97,'Wire contact'),
 'wire-divider':railControl(213,97,444,97,'Wire contact'),
 charge:railControl(347,164,461,164,'Charge separation'),
 induction:railControl(127,156,269,156,'Magnet motion')
})){
 benchControls.set(id,control);
}

function controlPoint(control,fraction){
 if(control.type==='dial')return [control.x,control.y];
 return [control.ax+(control.bx-control.ax)*fraction,control.ay+(control.by-control.ay)*fraction];
}
function drawBenchControl(ctx,experiment,fraction,values){
 const control=benchControls.get(experiment.id);
 if(!control)return;
 const [x,y]=controlPoint(control,fraction);
 if(control.type==='rail'){
  line(ctx,[[control.ax,control.ay],[control.bx,control.by]],'#f8fffb',6);
  line(ctx,[[control.ax,control.ay],[control.bx,control.by]],'#6b9190',2,[4,4]);
  tableShadow(ctx,x+2,y+5,18,11);
  dot(ctx,x,y,10,'#275c60');dot(ctx,x,y,6,'#c2e5d8');
 }else{
  recessedCase(ctx,x-33,y-22,66,44);
  const angle=rad(-130+260*fraction);
  const dx=Math.sin(angle),dy=-Math.cos(angle);
  for(let i=0;i<=8;i++){
   const mark=rad(-130+i*32.5);
   const a=Math.sin(mark),b=-Math.cos(mark);
   line(ctx,[[x+a*16,y+b*16],[x+a*19,y+b*19]],'#d0ded7',1);
  }
  steelSphere(ctx,x,y,12);
  line(ctx,[[x+dx*5,y+dy*5],[x+dx*10,y+dy*10]],'#246966',2.4);
 }
 const [name,unit]=experiment.controls[0];
 const caption=control.label+' · '+format(values[0])+(unit?' '+unit:'');
 ctx.save();
 ctx.font='700 14px system-ui';
 const width=Math.min(470,ctx.measureText(caption).width+28);
 ctx.restore();
 sceneBox(ctx,325-width/2,310,width,29,'#f8fcf9','#aebfba',8);
 label(ctx,caption,325,330,'#274747','center');
}
function attachBenchControl(canvas,experiment,canAdjust,getFraction,setFraction){
 const control=benchControls.get(experiment.id);
 if(!control)return;
 let startX=0,startFraction=0;
 enableInstrumentDrag(canvas,canAdjust,(x,y)=>{
  const [X,Y]=controlPoint(control,getFraction());
  if(Math.hypot(x-X,y-Y)>27)return false;
  startX=x;startFraction=getFraction();return true;
 },(x,y)=>{
  let value;
  if(control.type==='dial')value=startFraction+(x-startX)/130;
  else{
   const dx=control.bx-control.ax,dy=control.by-control.ay;
   value=((x-control.ax)*dx+(y-control.ay)*dy)/(dx*dx+dy*dy);
  }
  setFraction(Math.max(0,Math.min(1,value)));
 });
}
