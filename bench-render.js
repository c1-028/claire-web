'use strict';

function material(ctx,x,y,X,Y,stops){
 const gradient=ctx.createLinearGradient(x,y,X,Y);
 stops.forEach(([offset,color])=>gradient.addColorStop(offset,color));
 return gradient;
}
function benchSurface(ctx){
 ctx.clearRect(0,0,650,360);
 ctx.fillStyle=material(ctx,0,0,640,284,[[0,'#f9f8f3'],[.55,'#e8ece9'],[1,'#d7e0de']]);
 ctx.fillRect(0,0,650,282);
 ctx.fillStyle=material(ctx,0,259,0,352,[[0,'#dce2dd'],[.34,'#c6d1cb'],[.73,'#aab9b2'],[1,'#e4e9e5']]);
 ctx.fillRect(0,263,650,97);
 line(ctx,[[0,263],[650,263]],'#b3c0b9',1);
 line(ctx,[[0,302],[650,302]],'#c4cfc9',1);
 ctx.fillStyle=material(ctx,0,304,0,360,[[0,'#edf0ecaa'],[1,'#f9faf7']]);
 ctx.fillRect(0,304,650,56);
}
function tableShadow(ctx,x,y,rx,ry){
 const shade=ctx.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#1e333f42');
 shade.addColorStop(1,'#26373900');
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(rx,ry);
 ctx.fillStyle=shade;
 ctx.fillRect(-1,-1,2,2);
 ctx.restore();
}
function steelPart(ctx,x,y,w,h,r=2){
 sceneBox(ctx,x,y,w,h,material(ctx,x,y,x+w,y,[[0,'#69777a'],[.22,'#9daeb0'],[.42,'#eef4ef'],[.58,'#cbd4d1'],[1,'#59676b']]),'#637275',r);
}
function recessedCase(ctx,x,y,w,h,body='#29393f'){
 tableShadow(ctx,x+w*.52,y+h+5,w*.63,13);
 sceneBox(ctx,x+4,y+6,w,h,body,'#29383b',8);
 sceneBox(ctx,x,y,w,h,material(ctx,x,y,x,y+h,[[0,'#758485'],[.075,'#4f6265'],[.22,body],[1,'#293a3d']]),'#243133',8);
}
function steelSphere(ctx,x,y,r){
 const light=ctx.createRadialGradient(x-r*.34,y-r*.45,1,x,y,r);
 light.addColorStop(0,'#fbfff9');
 light.addColorStop(.29,'#c5d4d1');
 light.addColorStop(.62,'#839492');
 light.addColorStop(.84,'#3b5557');
 light.addColorStop(1,'#253737');
 dot(ctx,x,y,r,light);
}
function dropGeometry(id,values){
 const drop=values[0];
 const travel=Math.max(22,drop*100);
 return {drop,travel,top:242-travel,bottom:242,x:298};
}
function drawDropRig(ctx,state){
 const {id,values,p,started,running}=state;
 const {drop,travel,top,bottom,x}=dropGeometry(id,values);
 const y=top+travel*p*p, sensorX=344;
 const time=Math.sqrt(2*drop/gravity)*p;
 tableShadow(ctx,205,278,114,20);
 tableShadow(ctx,316,272,50,13);
 tableShadow(ctx,485,270,98,20);
 // Weighted retort-stand base and square clamp screw.
 sceneBox(ctx,103,264,141,15,'#415256','#334449',4);
 sceneBox(ctx,111,255,126,14,material(ctx,111,255,111,270,[[0,'#6b7a7c'],[1,'#43575c']]),'#506064',4);
 steelPart(ctx,164,31,13,226,5);
 sceneBox(ctx,156,246,28,14,'#556567','#34494d',4);
 steelPart(ctx,166,top-22,131,8);
 sceneBox(ctx,150,top-29,40,24,'#41575a','#293b3f',5);
 steelSphere(ctx,168,top-17,5);
 steelPart(ctx,286,top-28,25,14,3);
 sceneBox(ctx,288,top-17,21,8,'#435456','#2d3d41',2);
 // Separate scale, trigger detector, and catch tray.
 const ruleX=226, ruleTop=47, ruleEnd=249;
 sceneBox(ctx,ruleX,ruleTop,27,ruleEnd-ruleTop,'#dfceac','#93846a',3);
 for(let i=0;i<=19;i++){
  const mark=bottom-i*10,right=ruleX+(i%5===0?14:7);
  line(ctx,[[ruleX+1,mark],[right,mark]],'#665a46',.8);
  if(i%5===0){ctx.font='10px system-ui';ctx.fillStyle='#3e3324';ctx.textAlign='left';ctx.fillText(String(i*10),right+2,mark+3);}
 }
 label(ctx,'cm',ruleX+13,ruleTop-8,'#4c5750','center');
 if(!started&&id==='free-fall'){
  line(ctx,[[175,top],[225,top]],'#345c5b',1,[3,3]);
  label(ctx,drop.toFixed(2)+' m',112,top-14,'#385e55');
 }
 sceneBox(ctx,267,262,68,11,'#475a5b','#2f4044',3);
 sceneBox(ctx,276,258,50,7,'#7b9992','#4b6962',3);
 sceneBox(ctx,sensorX,233,40,21,'#31494e','#263c41',4);
 sceneBox(ctx,sensorX+9,235,17,7,'#61797b',null,2);
 dot(ctx,sensorX+31,245,2.5,running?'#e9a956':'#85c3ad');
 line(ctx,[[x+13,bottom],[sensorX,bottom]],'#a86246',1,[4,4]);
 label(ctx,'Optical gate',sensorX+19,226,'#3a5151','center');
 ctx.beginPath();ctx.moveTo(sensorX+37,248);ctx.bezierCurveTo(420,258,456,286,469,261);
 ctx.strokeStyle='#455557';ctx.lineWidth=2.5;ctx.stroke();
 steelSphere(ctx,x,y,10);
 label(ctx,'Release magnet',x+21,top-20,'#3b5251');
 // The timer sits on the bench, with its cable going to the light gate.
 recessedCase(ctx,439,181,156,83);
 label(ctx,'ELECTRONIC TIMER',517,199,'#eef4ed','center');
 sceneBox(ctx,453,207,126,32,'#182b2d','#819494',4);
 label(ctx,time.toFixed(3)+' s',516,229,'#abdcba','center');
 dot(ctx,468,251,4,'#c0cbbd');dot(ctx,483,251,4,running?'#e8a665':'#92bd9d');
 const result=id==='free-fall'?format(drop*p*p)+' m fallen':format(.5*values[1]*(gravity*time)**2)+' J';
 if(started)label(ctx,result,490,156,'#385e55','center');
}


function enableInstrumentDrag(canvas,canAdjust,hitTest,onMove){
 let pointer=null;
 function coords(event){
  const box=canvas.getBoundingClientRect();
  return [(event.clientX-box.left)*650/box.width,(event.clientY-box.top)*360/box.height];
 }
 canvas.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||!canAdjust()||!hitTest(...coords(event)))return;
  pointer=event.pointerId;canvas.setPointerCapture(pointer);event.preventDefault();
 });
 canvas.addEventListener('pointermove',event=>{
  if(event.pointerId===pointer&&canAdjust())onMove(...coords(event));
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture']){
  canvas.addEventListener(name,event=>{if(event.pointerId===pointer)pointer=null;});
 }
}
