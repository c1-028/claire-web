'use strict';

const trolleyScene={endX:529,floorY:274,pixelsPerMetre:194};
function rampGeometry(height){
 const {endX,floorY,pixelsPerMetre}=trolleyScene;
 const s=trolleyState(height);
 return {x:endX-pixelsPerMetre*trolleyRampLength*Math.cos(s.angle),y:floorY-height*pixelsPerMetre,
  endX,floorY,angle:s.angle};
}
function drawTrolley(ctx,height,fraction,phase){
 const g=rampGeometry(height), {x,y,endX,floorY,angle}=g;
 const state=trolleyState(height,fraction);
 const distanceFraction=state.distance/trolleyRampLength;
 const tx=x+(endX-x)*distanceFraction, ty=y+(floorY-y)*distanceFraction;
 const {pixelsPerMetre}=trolleyScene;
 tableShadow(ctx,325,floorY+12,278,18);
 // Track extends slightly past the timing marks, so both wheels stay supported.
 const dx=Math.cos(angle)*32,dy=Math.sin(angle)*32;
 const ends=[[x-dx,y-dy],[endX+dx,floorY+dy]];
 line(ctx,[[x-17,y],[x-17,floorY+12]],'#ab9bb9',10);
 line(ctx,ends,'#4b6366',13);
 line(ctx,ends,'#bcc9c4',6);
 line(ctx,ends,'#edf0e7',2);
 line(ctx,[[x,y],[x,floorY]],'#a183ac',1.4,[4,4]);
 line(ctx,[[x-9,floorY],[x+9,floorY]],'#a183ac',1.4);
 line(ctx,[[x-9,y],[x+9,y]],'#a183ac',1.4);
 label(ctx,format(height)+' m',x-28,(y+floorY)/2+4,amber,'right');
 line(ctx,[[endX,floorY-57],[endX,floorY]],'#c1842c',2,[4,5]);
 label(ctx,'Finish',endX+14,floorY-48,amber);
 // Timing begins and ends when the trolley's reference mark crosses the lines.
 ctx.save();
 ctx.translate(tx,ty);
 ctx.rotate(angle);
 ctx.fillStyle=material(ctx,0,-30,0,-10,[[0,'#58847e'],[.3,'#4d7473'],[1,'#294750']]);
 ctx.beginPath();ctx.roundRect(-29,-30,58,18,5);ctx.fill();
 ctx.fillStyle='#a797c6';ctx.fillRect(-19,-34,28,5);
 for(const wheel of [-17,17]){
  dot(ctx,wheel,-8,7,'#363047');
  const spin=state.distance*pixelsPerMetre/7;
  line(ctx,[[wheel-4*Math.cos(spin),-8-4*Math.sin(spin)],[wheel+4*Math.cos(spin),-8+4*Math.sin(spin)]],'#d4cde5',1.4);
 }
 line(ctx,[[0,-31],[0,-14]],'#f4d18b',2);
 ctx.restore();
 if(phase!=='running'){
  dot(ctx,x-17,y,8,'#fff7dc');
  line(ctx,[[x-17,y-5],[x-17,y+5]],amber,2);
  label(ctx,'Drag to change height',x-24,y-49,amber);
 }
 label(ctx,'Fixed track: 2.00 m',325,327,muted,'center');
 label(ctx,'Time '+state.elapsed.toFixed(2)+' s     Speed '+state.speed.toFixed(2)+' m/s     Distance '+state.distance.toFixed(2)+' m',325,39,mint,'center');
}
function drawTrolleyTrace(ctx,height,fraction){
 ctx.clearRect(0,0,650,214);
 const finish=trolleyState(height,1), current=trolleyState(height,fraction);
 const maxT=3,maxV=4.5;
 const left=75,right=620,top=16,bottom=158;
 const px=t=>left+(right-left)*t/maxT;
 const py=v=>bottom-(bottom-top)*v/maxV;
 for(let t=0;t<=3;t+=.5){
  const x=px(t);
  line(ctx,[[x,top],[x,bottom]],'#e7deeb',1);
  label(ctx,format(t),x,bottom+24,muted,'center');
 }
 for(let v=0;v<=4;v++){
  const y=py(v);
  line(ctx,[[left,y],[right,y]],'#e7deeb',1);
  label(ctx,String(v),left-10,y+5,muted,'right');
 }
 line(ctx,[[left,top],[left,bottom],[right,bottom]],muted,1);
 line(ctx,[[left,bottom],[px(current.elapsed),py(current.speed)]],mint,3);
 dot(ctx,px(current.elapsed),py(current.speed),5,amber);
 if(fraction===1)label(ctx,finish.speed.toFixed(2)+' m/s',Math.max(122,px(finish.elapsed)),Math.max(top+13,py(finish.speed)-9),mint,'center');
 label(ctx,'Time (s)',(left+right)/2,205,muted,'center');
 ctx.save();ctx.translate(22,(top+bottom)/2);ctx.rotate(-Math.PI/2);
 label(ctx,'Speed (m/s)',0,0,muted,'center');ctx.restore();
}

function enableRampDrag(canvas,getHeight,canAdjust,changeHeight){
 let pointer=null;
 function point(event){
  const rect=canvas.getBoundingClientRect();
  return [(event.clientX-rect.left)*650/rect.width,(event.clientY-rect.top)*360/rect.height];
 }
 canvas.addEventListener('pointerdown',event=>{
  if(!canAdjust()||!event.isPrimary||event.button!==0)return;
  const [x,y]=point(event), ramp=rampGeometry(getHeight());
  if(Math.hypot(x-(ramp.x-17),y-ramp.y)>30)return;
  pointer=event.pointerId;
  canvas.setPointerCapture(pointer);
  event.preventDefault();
 });
 canvas.addEventListener('pointermove',event=>{
  if(pointer!==event.pointerId||!canAdjust())return;
  const [,y]=point(event);
  changeHeight((trolleyScene.floorY-y)/trolleyScene.pixelsPerMetre);
 });
 function end(event){if(pointer===event.pointerId)pointer=null;}
 canvas.addEventListener('pointerup',end);
 canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('lostpointercapture',end);
}
