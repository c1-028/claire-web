'use strict';

// The model owns the numerical reading. Each scene interpolates an observable
// operation (e.g. immersing the sample or closing a circuit) on the same bench.
const sceneGroups={
 measuring:'scale density-solid density-liquid pressure boyle',
 track:'free-fall newton momentum fall-energy circle',
 forces:'moments coplanar young shm',
 thermal:'gas-can cooling heating melting conduction convection radiation brownian',
 ripple:'wave-tank diffraction cro stationary ultrasound',
 light:'reflection tir prism transmission double-slit grating',
 circuit:'wire wire-divider parallel lamp cell capacitor transformer rectifier led',
 field:'charge electromagnet induction',
 nuclear:'decay absorption particle',
 space:'orbit hubble'
};
const sceneById=new Map(Object.entries(sceneGroups).flatMap(([group,ids])=>ids.split(' ').map(id=>[id,group])));
const timeInputs=new Set(['cooling','heating','melting','convection','capacitor','decay']);
const sceneColors={dark:'#35314a',steel:'#a2b0ae',faint:'#e2e9e4',water:'#a4cedb',hot:'#ce613c',gold:'#e8ae46',green:'#337868'};
const sceneArtwork=new Map();
function sceneImage(ctx,name,x,y,w){
 if(!sceneArtwork.has(name)){
  const img=new Image();
  img.onload=()=>{if(active)drawSimulation();};
  img.src=apparatusImage(name);
  sceneArtwork.set(name,img);
 }
 const img=sceneArtwork.get(name);
 if(img.complete&&img.naturalWidth)ctx.drawImage(img,x,y,w,w*2/3);
}
function sceneBox(ctx,x,y,w,h,fill,stroke=null,r=5){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);
 if(fill){ctx.fillStyle=fill;ctx.fill();}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
}
function sceneArrow(ctx,x,y,X,Y,color=mint){
 line(ctx,[[x,y],[X,Y]],color,2);
 const a=Math.atan2(Y-y,X-x);
 line(ctx,[[X-10*Math.cos(a-.5),Y-10*Math.sin(a-.5)],[X,Y],[X-10*Math.cos(a+.5),Y-10*Math.sin(a+.5)]],color,2);
}
function flow(ctx,points,progress,color=amber,dots=7){
 const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
 const total=lengths.reduce((sum,len)=>sum+len,0);
 if(!total)return;
 for(let i=0;i<dots;i++){
  let d=((i/dots+progress)%1)*total,index=0;
  while(index<lengths.length-1&&d>lengths[index]){d-=lengths[index];index++;}
  const start=points[index],end=points[index+1],t=d/(lengths[index]||1);
  dot(ctx,start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t,4,color);
 }
}
function beam(ctx,points,fraction,color='#bf6513'){
 const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
 let remaining=fraction*lengths.reduce((sum,value)=>sum+value,0);
 for(let i=0;i<lengths.length&&remaining>0;i++){
  const [x,y]=points[i], [X,Y]=points[i+1], t=Math.min(1,remaining/lengths[i]);
  line(ctx,[[x,y],[x+(X-x)*t,y+(Y-y)*t]],color,3);
  remaining-=lengths[i];
 }
}
function baseline(ctx){
 tableShadow(ctx,324,276,276,14);
}
function instrument(ctx,name,value,unit,x=487,y=51){
 recessedCase(ctx,x,y,138,54);
 sceneBox(ctx,x+8,y+24,122,23,'#16292c','#657c7a',4);
 label(ctx,name,x+69,y+17,'#eef4ed','center');
 label(ctx,value===null?'—':Number(value.toPrecision(4))+(unit?' '+unit:''),x+69,y+41,'#b4e0c2','center');
}
function markScale(ctx,x,y,steps,vertical=false){
 for(let i=0;i<=steps;i++){
  const width=i%5===0?13:7;
  line(ctx,vertical?[[x,y+i*8],[x+width,y+i*8]]:[[x+i*8,y],[x+i*8,y+width]],muted,1);
 }
}
function tank(ctx,x,y,w,h,fill,liquid=sceneColors.water){
 tableShadow(ctx,x+w/2,y+h+4,w*.7,10);
 sceneBox(ctx,x,y,w,h,'#f3f9f7',sceneColors.steel);
 ctx.save();ctx.beginPath();ctx.rect(x+2,y+2,w-4,h-4);ctx.clip();
 const surface=y+h-fill;
 const glass=material(ctx,x,surface,x+w,surface,[[0,'#70a9b5'],[.12,liquid],[.37,'#c1e2e7'],[.7,liquid],[1,'#72aab8']]);
 sceneBox(ctx,x,surface,w,fill,glass,null,0);
 line(ctx,[[x,surface],[x+w,surface]],'#58a4bd',2);
 ctx.restore();
 line(ctx,[[x+9,y+7],[x+9,y+h-10]],'#ffffffb8',2);
 line(ctx,[[x+w-9,y+7],[x+w-9,y+h-10]],'#ffffff85',1.5);
 return surface;
}
function cart(ctx,x,y,color=mint){
 sceneBox(ctx,x-29,y-24,58,18,color);
 sceneBox(ctx,x-19,y-28,26,5,'#c3b0da');
 dot(ctx,x-18,y-6,7,sceneColors.dark);dot(ctx,x+18,y-6,7,sceneColors.dark);
}
function verticalSpring(ctx,x,top,end){
 const points=[[x,top]];
 for(let i=0;i<=24;i++)points.push([x+(i%2?-13:13),top+5+i*(end-top-10)/24]);
 points.push([x,end]);line(ctx,points,mint,3);
}
function sceneValue(context){
 const {experiment,values,p,started}=context;
 if(!started||!timeInputs.has(experiment.id)&&p<.75)return null;
 return experiment.measurement(timeInputs.has(experiment.id)?[values[0]*p,...values.slice(1)]:values);
}
function measuringScene(ctx,s){
 const {id,x,p,started,values}=s;
 baseline(ctx);
 if(id==='scale'){
  const n=started?Math.round(values[0]*p):0;
  const h=Math.min(142,n*2.6);
  sceneBox(ctx,187,269-h,172,h,'#ddd7ed',mint,0);
  for(let k=0;k<n;k++)line(ctx,[[187,269-k*2.6],[359,269-k*2.6]],'#9a8bb4',.6);
  sceneBox(ctx,380,95,28,174,'#e6bf78');markScale(ctx,382,103,20,true);
  line(ctx,[[355,269-h],[387,269-h]],amber,2);
 }else if(id==='boyle'){
  sceneBox(ctx,143,130,280,86,'#fff',muted);
  const travel=270-192*x;
  const piston=410-(started?p:0)*travel*.76;
  sceneBox(ctx,145,133,piston-145,80,'#afdbeb',null,0);
  sceneBox(ctx,piston,132,13,82,mint);
  line(ctx,[[piston+13,173],[Math.min(567,piston+115),173]],muted,5);
  markScale(ctx,159,195,30);
  label(ctx,'Trapped gas',190,168,muted);
 }else{
  const pressure=id==='pressure',solid=id==='density-solid';
  const fill=pressure?135:solid?72+90*x*p:18+142*x*p;
  const water=tank(ctx,170,79,142,191,fill);
  markScale(ctx,297,95,20,true);
  if(solid){
   const y=50+(water-34)*p+36*p;
   sceneImage(ctx,'Solid sample',207,y,56);
   line(ctx,[[236,51],[236,y+13]],muted,1.2);
   line(ctx,[[157,198],[316,198]],amber,1,[5,4]);
   label(ctx,'Initial: 40 mL',146,202,amber,'right');
   if(started)label(ctx,format(40+values[0]*p)+' mL',328,water+5,mint);
  }else if(pressure){
   const probeY=water+14+(255-water)*x*(started?p:0);
   line(ctx,[[250,65],[250,probeY],[268,probeY]],muted,2);
   dot(ctx,268,probeY,6,mint);
   line(ctx,[[326,water],[326,probeY]],amber,2);
   label(ctx,'Probe depth',343,(water+probeY)/2,amber);
  }else{
   const pour=[[135,81],[191,127],[220,water]];
   sceneBox(ctx,86,53,52,55,sceneColors.water,muted,8);
   if(s.running)flow(ctx,pour,p*5,sceneColors.water,6);
  }
 }
}
function trackScene(ctx,s){
 const {id,p,values,x,started}=s;
 if(id==='free-fall'||id==='fall-energy'){
  drawDropRig(ctx,s);
  return;
 }
 baseline(ctx);
 if(id==='circle'){
  const radius=80+Math.min(54,135*values[1]);
  const a=2*Math.PI*(.08+values[0]*p);
  const X=330+radius*Math.cos(a), Y=174+radius*.64*Math.sin(a);
  ctx.beginPath();ctx.ellipse(330,174,radius,radius*.64,0,0,Math.PI*2);ctx.strokeStyle=sceneColors.steel;ctx.stroke();
  line(ctx,[[330,174],[X,Y]],mint,2);
  dot(ctx,330,174,6,muted);dot(ctx,X,Y,13,mint);
  if(started)sceneArrow(ctx,X,Y,X+(330-X)*.55,Y+(174-Y)*.55,amber);
 }else if(id==='momentum'){
  const contact=.53;
  const reach=Math.min(1,p/contact);
  const paired=Math.max(0,(p-contact)/(1-contact));
  const initial=86+49*x, target=349;
  const joined=159*paired*values[1]/(values[1]+values[2]);
  cart(ctx,initial+(target-55-initial)*reach+joined,267,mint);
  cart(ctx,target+joined,267,'#4384a3');
  if(started)label(ctx,p<contact?'Approach':'Trolleys move together after contact',326,204,muted,'center');
 }else{
  const d=292*p*p*(.28+.72*x);
  cart(ctx,135+d,267,mint);
  dot(ctx,527,138,21,sceneColors.steel);
  const cord=[[161+d,243],[527,118],[547,138],[547,163+d*.26]];
  line(ctx,cord,muted,2);
  sceneBox(ctx,534,163+d*.26,26,18,amber);
  line(ctx,[[204,229],[204,271],[214,271]],mint,2);
  line(ctx,[[405,229],[405,271],[415,271]],mint,2);
 }
}
function forcesScene(ctx,s){
 const {id,x,p,values,started}=s;
 baseline(ctx);
 if(id==='moments'){
  const position=321+47+155*x;
  sceneBox(ctx,114,147,427,10,'#dbb77e',muted);
  line(ctx,[[320,160],[272,268],[368,268],[320,160]],muted,3);
  sceneBox(ctx,position-16,174+(1-p)*14,32,27,mint);
  line(ctx,[[position,157],[position,174+(1-p)*14]],muted);
  sceneBox(ctx,181,178,30,21,sceneColors.gold);
  line(ctx,[[196,157],[196,178]],muted);
  if(started)sceneArrow(ctx,position,207,position,243,amber);
 }else if(id==='coplanar'){
  const a=rad(values[0]/2);
  dot(ctx,307,170,10,sceneColors.gold);
  for(const sign of [-1,1])sceneArrow(ctx,307,170,307+134*Math.cos(a),170+sign*134*Math.sin(a),mint);
  if(started)sceneArrow(ctx,307,170,307-175*p*Math.cos(a),170,amber);
 }else{
  line(ctx,[[204,45],[404,45]],muted,6);
  line(ctx,[[392,63],[392,264]],sceneColors.steel,2);
  markScale(ctx,392,65,24,true);
  const length=id==='young'?89+(35+64*x)*p:140+33*x*Math.sin(p*7*Math.PI)*Math.sin(Math.PI*p);
  if(id==='young')line(ctx,[[302,45],[302,45+length]],mint,3);
  else verticalSpring(ctx,302,47,47+length);
  sceneBox(ctx,280,47+length,44,27,sceneColors.gold,muted);
  line(ctx,[[324,60+length],[388,60+length]],amber,2);
 }
}
function thermalScene(ctx,s){
 const {id,x,p,started,values}=s;
 baseline(ctx);
 if(id==='conduction'){
  sceneBox(ctx,120,151,420,28,'#ddd3e5',muted);
  const heat=ctx.createLinearGradient(120,0,540,0);
  heat.addColorStop(0,'#d45837');heat.addColorStop(Math.max(.08,p), '#eac9ae');heat.addColorStop(1,'#c9c9d8');
  sceneBox(ctx,122,153,416,24,heat);
  const X=124+x*407;
  line(ctx,[[X,90],[X,163]],muted,4);dot(ctx,X,163,6,mint);
  if(started)flow(ctx,[[132,163],[132+398*p,163]],p*2,sceneColors.hot,5);
 }else if(id==='radiation'){
  sceneBox(ctx,101,105,97,102,'#c47b63',muted);
  sceneImage(ctx,'Radiation sensor',438,124,101);
  if(started)for(let j=0;j<5;j++)
   beam(ctx,[[198,116+j*18],[452,155]],p, j%2===0?'#d17b46':'#aa6682');
 }else if(id==='brownian'){
  const count=18;
  sceneBox(ctx,132,63,356,198,'#e3f1f5',sceneColors.steel);
  const amp=(11+14*x)*Math.sqrt(values[1])*Math.sqrt(p);
  for(let i=0;i<count;i++){
   const X=150+(i%6)*59+amp*Math.sin(i*7.7+p*(25+i%6));
   const Y=98+Math.floor(i/6)*54+amp*Math.cos(i*9.1+p*(29-i%5));
   dot(ctx,X,Y,i%5===0?6:3.4,i%5===0?mint:sceneColors.water);
  }
 }else if(id==='gas-can'){
  const shrink=started?16*(1-x)*p:0;
  sceneBox(ctx,217+shrink,86,142-shrink*2,186,'#aa9eb8',muted);
  for(let i=0;i<13;i++)dot(ctx,245+(i%4)*28+8*Math.sin(p*17+i),110+Math.floor(i/4)*42+9*Math.cos(p*13+i),4,'#eee4f2');
  if(started){
   sceneArrow(ctx,174,176,211+shrink,176,amber);
   sceneArrow(ctx,405,176,365-shrink,176,amber);
  }
  label(ctx,'Pressure before deformation',292,298,muted,'center');
 }else{
  const melt=id==='melting',convection=id==='convection';
  const fill=melt?20+102*p*x:112;
  const surface=tank(ctx,198,85,184,181,fill,meltingColor(id,p));
  if(melt){
   const iceSize=29-13*x*p;
   for(let i=0;i<4;i++)sceneBox(ctx,216+i*35,Math.min(221-i%2*18,surface-9),iceSize,iceSize,'#d2ecf7','#97c7dc',4);
  }
  if(id==='heating'||melt||convection){
   line(ctx,[[281,76],[281,196],[311,196],[311,221],[279,221]],muted,4);
   if(started)dot(ctx,295,218,11,'#d48955');
  }
  if(id==='cooling')sceneBox(ctx,192,157,16,103,'#b4a0ca');
  line(ctx,[[347,60],[347,228]],'#9b6680',4);dot(ctx,347,225,7,'#b45e70');
  if(convection&&started){
   const phase=p*2*Math.PI;
   for(let i=0;i<9;i++){
    const a=phase+i*2*Math.PI/9;
    dot(ctx,281+52*Math.sin(a),190+43*Math.cos(a),4,sceneColors.hot);
   }
  }
 }
}
function meltingColor(id,p){
 if(id==='heating')return p>.5?'#e9b2a3':'#a3d3e4';
 if(id==='cooling')return p>.5?'#a3d3e4':'#ebbcab';
 return sceneColors.water;
}
function rippleScene(ctx,s){
 const {id,x,p,started,values}=s;
 if(id==='cro'){
  sceneBox(ctx,145,76,348,170,'#2f2946');
  for(let i=1;i<8;i++)line(ctx,[[145+i*43.5,80],[145+i*43.5,241]],'#55506e',1);
  for(let i=1;i<5;i++)line(ctx,[[151,77+i*34],[489,77+i*34]],'#55506e',1);
  if(started){
   const cycles=348/43.5*values[0]*values[1]/1000;
   line(ctx,Array.from({length:180},(_,i)=>[151+i/179*336,161+45*Math.sin(2*Math.PI*(i/179*cycles-p*2))]),'#82e6bd',2.5);
  }
 }else if(id==='stationary'){
  const n=values[0], t=p*4.5*Math.PI;
  dot(ctx,103,165,10,mint);dot(ctx,549,165,10,mint);
  line(ctx,[[103,165],[549,165]],muted,1,[4,4]);
  line(ctx,Array.from({length:170},(_,i)=>[103+i/169*446,165+54*Math.sin(n*Math.PI*i/169)*Math.sin(t)]),mint,3);
 }else if(id==='ultrasound'){
  sceneImage(ctx,'Pulse transducer',67,121,103);
  const end=330+210*x;
  sceneBox(ctx,end,93,16,136,sceneColors.steel);
  line(ctx,[[163,161],[end,161]],sceneColors.steel,1,[6,4]);
  if(started){
   const travelled=p<.5?p*2:2-2*p;
   const X=163+(end-163)*travelled;
   for(let j=-1;j<=1;j++)line(ctx,[[X+j*6,142],[X+j*6,181]],amber,2);
  }
 }else{
  sceneBox(ctx,78,77,498,170,'#def0f6',sceneColors.steel);
  if(id==='wave-tank'){
   sceneBox(ctx,321,79,253,166,'#b2dbe9',null,0);
   line(ctx,[[321,79],[321,245]],muted,2,[4,3]);
   if(started){
    const frequency=values[0], shallowSpeed=values[1];
    for(const [left,width,speed] of [[80,241,.4],[321,253,shallowSpeed]]){
     const spacing=420*speed/frequency;
     const phase=p*220*speed;
     ctx.save();ctx.beginPath();ctx.rect(left,79,width,166);ctx.clip();
     for(let X=left-spacing+(phase%spacing);X<left+width;X+=spacing)
      line(ctx,[[X,85],[X,238]],'#427f9f',1.55);
     ctx.restore();
    }
   }
  }else{
   const gap=13+51*x;
   line(ctx,[[302,78],[302,161-gap],[302,78]],muted,5);
   line(ctx,[[302,161+gap],[302,247]],muted,5);
   if(started){
    for(let i=0;i<5;i++){
     const X=93+(i*46+p*82)%201;
     line(ctx,[[X,82],[X,243]],'#427f9f');
    }
    ctx.save();ctx.beginPath();ctx.rect(303,79,270,164);ctx.clip();
    for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(303,161,1+(i*40+p*93)%269,-Math.PI/2,Math.PI/2);ctx.strokeStyle='#427f9f';ctx.stroke();}
    ctx.restore();
   }
  }
 }
}
function lightScene(ctx,s){
 const {id,x,p,started,values,experiment}=s;
 const centralY=164;
 if(id==='reflection'||id==='tir'){
  const X=314, Y=171,a=rad(values[0]);
  line(ctx,[[105,Y],[541,Y]],muted,4);
  line(ctx,[[X,57],[X,271]],sceneColors.steel,1,[5,5]);
  const sx=X-112*Math.sin(a), sy=Y+(id==='tir'?1:-1)*112*Math.cos(a);
  if(id==='tir')sceneBox(ctx,112,Y+2,424,100,'#d4edf2');
  sceneImage(ctx,'Ray box',sx-32,sy-24,62);
  if(started){
   beam(ctx,[[sx,sy],[X,Y],[X+117*Math.sin(a),Y+(id==='tir'?1:-1)*117*Math.cos(a)]],p);
   if(id==='tir'&&experiment.measurement(values)){
    const r=Math.asin(Math.min(1,values[1]*Math.sin(a)));
    beam(ctx,[[sx,sy],[X,Y],[X+124*Math.sin(r),Y-124*Math.cos(r)]],p,'#b34073');
   }
  }
 }else if(id==='prism'){
  line(ctx,[[252,226],[329,91],[402,226],[252,226]],'#7598b7',3);
  sceneImage(ctx,'Ray box',91,132,71);
  if(started)beam(ctx,[[143,164],[291,157],[358,156],[501,191+63*(1-x)]],p);
 }else{
  sceneImage(ctx,'Ray box',58,126,93);
  const screenX=id==='double-slit'?405+x*145:512;
  sceneBox(ctx,screenX,81,45,164,'#fdfbff',muted);
  const plateCount=id==='transmission'?Math.round(values[0]):1;
  for(let i=0;i<plateCount;i++)sceneBox(ctx,273+i*10,105,6,121,id==='transmission'?'#8ca7c1':muted);
  if(started){
   beam(ctx,[[130,centralY],[275,centralY]],Math.min(1,p*2));
   if(p>.35){
    const amplitude=id==='transmission'?experiment.measurement(values)/100:1;
    ctx.save();ctx.globalAlpha=.1+.9*amplitude;
    if(id==='transmission'){
     if(amplitude>0){
      beam(ctx,[[plateCount?276:130,centralY],[screenX+13,centralY]],(p-.35)/.65,'#bb6818');
      dot(ctx,screenX+19,centralY,8,sceneColors.gold);
     }
    }else{
     const spacing=id==='double-slit'?Math.min(21,Math.max(5,experiment.measurement(values)*7)):9+x*17;
     for(let i=-3;i<=3;i++){
      if(Math.abs(i*spacing)>73)continue;
      beam(ctx,[[279,centralY],[screenX+18,centralY+i*spacing]],(p-.35)/.65);
      if(p>.79)line(ctx,[[screenX+4,centralY+i*spacing],[screenX+40,centralY+i*spacing]],'#bd7140',3);
     }
    }
    ctx.restore();
   }
  }
 }
}
function circuitScene(ctx,s){
 const {id,x,p,started,values,experiment}=s;
 if(id==='transformer'){
  const turns=Math.max(3,Math.round(values[0]/55));
  sceneBox(ctx,209,86,233,154,'#a6a0b9',muted);
  sceneBox(ctx,254,113,142,100,'#fff',muted);
  function winding(x,count,color){
   for(let i=0;i<count;i++){
    ctx.beginPath();ctx.ellipse(x,104+i*110/Math.max(1,count-1),28,8,0,0,Math.PI*2);
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
   }
  }
  winding(233,6,'#9370aa');winding(418,turns,'#b7784a');
  line(ctx,[[99,104],[206,104],[206,75]],muted,2);
  line(ctx,[[444,99],[576,99]],muted,2);
  if(started)flow(ctx,[[235,99],[413,99],[413,223],[235,223],[235,99]],p*3,mint);
 }else if(id==='rectifier'){
  const screenX=350,screenY=108;
  sceneBox(ctx,74,115,97,76,sceneColors.faint,muted);
  label(ctx,'AC input',122,158,muted,'center');
  line(ctx,[[172,153],[209,153],[306,153],[350,153]],muted,2);
  sceneBox(ctx,206,125,101,56,'#cfb7d8',muted);
  label(ctx,'Bridge',257,159,muted,'center');
  sceneBox(ctx,screenX,screenY,223,117,'#302644');
  if(started){
   const amount=experiment.measurement(values);
   const ripple=Math.max(3,Math.min(33,amount*35));
   line(ctx,Array.from({length:180},(_,i)=>[358+i/179*207,147+ripple*((i/179*6+p*3)%1)]),'#8ce0c4',2);
  }
 }else{
  const route=[[114,96],[544,96],[544,237],[114,237],[114,96]];
  line(ctx,route,muted,2);
  if(id!=='capacitor')sceneImage(ctx,id==='cell'?'Cell':'DC supply',68,133,92);
  if(id==='wire'||id==='wire-divider'){
   sceneBox(ctx,193,90,272,12,'#bf8e70',muted);
   const contact=213+231*x;
   line(ctx,[[contact,97],[contact,170],[495,170],[495,237]],mint,2);
   dot(ctx,contact,97,7,amber);
   label(ctx,'Move the contact along the wire',335,205,muted,'center');
  }else if(id==='parallel'){
   line(ctx,[[180,96],[180,158],[471,158],[471,96]],muted,2);
   sceneImage(ctx,'First resistor',284,65,82);
   sceneImage(ctx,'Second resistor',284,128,82);
   if(started)flow(ctx,[[180,158],[471,158]],p*2,mint,4);
  }else if(id==='lamp'||id==='led'){
   if(started){
    ctx.save();ctx.globalAlpha=.2+.66*x;
    dot(ctx,326,98,15+27*x,'#f4bf55');
    ctx.restore();
   }
   sceneImage(ctx,id==='lamp'?'Filament lamp':'LED sample',281,61,89);
  }else if(id==='capacitor'){
   line(ctx,[[298,78],[298,116]],mint,5);
   line(ctx,[[330,78],[330,116]],mint,5);
   // Erase the symbolic plate gap and branch the voltmeter across the capacitor.
   line(ctx,[[302,96],[326,96]],'#fff',6);
   line(ctx,[[279,96],[279,153],[349,153],[349,96]],muted,2);
   dot(ctx,314,153,15,'#e6d9ee');
   label(ctx,'V',314,159,mint,'center');
   dot(ctx,114,147,5,muted);dot(ctx,114,175,5,muted);
   if(started)line(ctx,[[114,147],[114,175]],muted,2);
   else{
    line(ctx,[[114,153],[114,170]],'#fff',7);
    line(ctx,[[114,174],[100,149]],mint,3);
   }
   const charge=experiment.measurement([values[0]*p,...values.slice(1)])/5;
   for(let i=0;i<Math.round(charge*6);i++){
    dot(ctx,290,81+6*i,2.5,amber);dot(ctx,338,81+6*i,2.5,mint);
   }
   sceneImage(ctx,'Resistor',280,211,88);
  }else{
   sceneImage(ctx,'Variable resistor',279,67,93);
  }
  if(started&&s.running){
   if(id==='capacitor')flow(ctx,[[330,96],[544,96],[544,237],[114,237],[114,96],[298,96]],p*2,mint);
   else flow(ctx,route,p*(1.8+x*1.8),mint);
  }
  dot(ctx,544,237,5,amber);
 }
}
function fieldScene(ctx,s){
 const {id,x,p,started,values}=s;
 if(id==='charge'){
  const span=56+x*230,X1=318-span/2,X2=318+span/2;
  dot(ctx,X1,164,23,'#a1769c');dot(ctx,X2,164,23,'#a1769c');
  label(ctx,'+',X1,170,'white','center');label(ctx,'+',X2,170,'white','center');
  if(started){
   const force=24+p*72*(1-x);
   sceneArrow(ctx,X1-26,164,X1-26-force,164,amber);
   sceneArrow(ctx,X2+26,164,X2+26+force,164,amber);
  }
  line(ctx,[[X1,213],[X2,213]],muted,1,[5,4]);
  label(ctx,format(values[0])+' cm',318,236,muted,'center');
 }else{
  const induction=id==='induction';
  sceneBox(ctx,304,136,178,39,'#cab9d4');
  for(let i=0;i<10;i++){
   ctx.beginPath();ctx.ellipse(318+i*16,155,12,37,0,0,Math.PI*2);ctx.strokeStyle='#996d61';ctx.lineWidth=2;ctx.stroke();
  }
  if(induction){
   const magnetX=107+(started?p*(91+77*x):0);
   sceneBox(ctx,magnetX,137,100,38,'#688fb9');
   sceneBox(ctx,magnetX,137,50,38,'#bd6878');
   label(ctx,'N',magnetX+24,161,'white','center');label(ctx,'S',magnetX+75,161,'white','center');
  }else{
   line(ctx,[[315,191],[315,237],[467,237],[467,191]],muted,2);
   sceneImage(ctx,'DC supply',343,200,93);
  }
  if(started){
   for(let i=-2;i<=2;i++){
    const y=156+Math.sin(p*Math.PI)*i*10;
    beam(ctx,[[283,y],[366,156+i*7],[500,y]],Math.min(1,p*1.8),'#80699e');
   }
  }
 }
}
function nuclearScene(ctx,s){
 const {id,x,p,started,experiment,values}=s;
 if(id==='decay'){
  const abundance=experiment.measurement([values[0]*p,...values.slice(1)])/80;
  for(let i=0;i<72;i++){
   const X=118+(i%12)*31,Y=83+Math.floor(i/12)*29;
   const remaining=(i*29%72)/72<abundance;
   dot(ctx,X,Y,6,remaining?'#8466a5':'#e2dbe7');
  }
  label(ctx,'Coloured dots represent remaining nuclei',292,274,muted,'center');
 }else if(id==='absorption'){
  sceneImage(ctx,'Source model',76,122,104);
  sceneBox(ctx,306-42*x,104,10+84*x,108,'#958ca2',muted);
  sceneImage(ctx,'Detector',472,120,103);
  if(started){
   const transmission=experiment.measurement(values)/120;
   for(let i=0;i<7;i++){
    const y=138+i*6;
    beam(ctx,[[152,y],[305-40*x,y]],Math.min(1,p*2));
    if(i/7<transmission&&p>.49)beam(ctx,[[316+42*x,y],[488,y]],Math.min(1,(p-.49)*2));
   }
  }
 }else{
  dot(ctx,330,157,25,'#af9eb6');
  label(ctx,'Nucleus',330,218,muted,'center');
  if(started){
   beam(ctx,[[88,157],[307,157]],Math.min(1,p*2));
   if(p>.47){
    const travel=Math.min(1,(p-.47)/.53)*(75+125*x);
    sceneArrow(ctx,347,150,347+travel,150-travel*.36,mint);
    sceneArrow(ctx,347,166,347+travel,166+travel*.36,amber);
   }
  }
 }
}
function spaceScene(ctx,s){
 const {id,x,p,started}=s;
 sceneBox(ctx,88,71,461,191,'#302743');
 for(let i=0;i<37;i++)dot(ctx,101+(i*73%427),82+(i*41%167),1.4,'#dcd4eb');
 if(id==='orbit'){
  const rx=75+112*x,ry=rx*.37;
  ctx.beginPath();ctx.ellipse(314,163,rx,ry,0,0,Math.PI*2);
  ctx.strokeStyle='#a696b7';ctx.stroke();
  dot(ctx,314,163,19,'#f1ba65');
  const a=p*Math.PI*2;
  dot(ctx,314+rx*Math.cos(a),163+ry*Math.sin(a),9,'#a2dce8');
 }else{
  const anchor=133,target=227+221*x;
  for(const [X,Y] of [[anchor,157],[target+(started?28*p:0),156]]){
   ctx.save();ctx.translate(X,Y);ctx.rotate(.38);
   ctx.beginPath();ctx.ellipse(0,0,25,8,0,0,Math.PI*2);ctx.fillStyle='#b0a2d0';ctx.fill();
   dot(ctx,0,0,7,'#f2d29d');ctx.restore();
  }
  if(started)sceneArrow(ctx,anchor+33,157,target+(28*p)-26,157,'#e4b576');
  label(ctx,'Model galaxies',318,239,'#e8dff0','center');
 }
}

const sceneRenderers={measuring:measuringScene,track:trackScene,forces:forcesScene,thermal:thermalScene,
 ripple:rippleScene,light:lightScene,circuit:circuitScene,field:fieldScene,nuclear:nuclearScene,space:spaceScene};
function drawExperimentScene(ctx,experiment,trial,values){
 const group=sceneById.get(experiment.id);
 if(!group)return false;
 const control=experiment.controls[0];
 const x=(values[0]-control[2])/(control[3]-control[2]);
 const context={id:experiment.id,experiment,values,x,p:trial.fraction,running:trial.phase==='running',
  started:['running','read','recorded'].includes(trial.phase)};
 sceneRenderers[group](ctx,context);
 const output=experiment.columns[experiment.outputIndex];
 const unit=output.match(/\(([^()]*)\)$/)?.[1]??'';
 // The meter result is from the model. The apparatus drawing is schematic.
 const value=sceneValue(context);
 if(!['free-fall','fall-energy'].includes(experiment.id))instrument(ctx,'Instrument',value,unit,484,17);
 if(context.started)label(ctx,control[0]+'  '+format(values[0])+(control[1]?' '+control[1]:''),325,325,mint,'center');
 return true;
}

function drawTimedTrace(ctx,experiment,values,fraction){
 const [duration,...fixed]=values;
 const samples=Array.from({length:61},(_,i)=>{
  const t=duration*i/60;
  return [t,experiment.measurement([t,...fixed])];
 });
 const endpoints=samples.map(point=>point[1]);
 const min=Math.min(...endpoints),max=Math.max(...endpoints);
 const padding=(max-min)*.12||Math.max(1,Math.abs(max)*.15);
 const low=Math.max(0,min-padding),high=max+padding;
 const L=84,R=620,T=17,B=158;
 const scaleX=t=>L+(R-L)*t/(duration||1);
 const scaleY=value=>B-(B-T)*(value-low)/(high-low);
 ctx.clearRect(0,0,650,214);
 for(let i=0;i<=4;i++){
  const x=scaleX((duration||1)*i/4), y=scaleY(low+(high-low)*i/4);
  line(ctx,[[x,T],[x,B]],'#e7deeb',1);
  line(ctx,[[L,y],[R,y]],'#e7deeb',1);
  label(ctx,format(duration*i/4),x,B+23,muted,'center');
  label(ctx,format(low+(high-low)*i/4),L-8,y+5,muted,'right');
 }
 line(ctx,[[L,T],[L,B],[R,B]],muted,1);
 const t=duration*fraction,last=[scaleX(t),scaleY(experiment.measurement([t,...fixed]))];
 line(ctx,[...samples.filter(([time])=>time<=t).map(([time,value])=>[scaleX(time),scaleY(value)]),last],mint,3);
 dot(ctx,...last,5,amber);
 label(ctx,experiment.columns[0],(L+R)/2,206,muted,'center');
 ctx.save();ctx.translate(24,(T+B)/2);ctx.rotate(-Math.PI/2);
 label(ctx,experiment.columns[experiment.outputIndex],0,0,muted,'center');ctx.restore();
}
