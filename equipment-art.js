'use strict';
// Equipment families share drawings where the physical apparatus is the same.
const equipmentFamilies = {
 supply:'AC source|AC supply|Adjustable DC supply|DC supply|Signal generator|Temperature control',
 meter:'AC voltmeter|Ammeter|Counter display|Electronic timer|Energy display|Period display|Pressure display|Recession-speed display|Timer|Voltage logger|Voltage sensor|Voltmeter',
 sensor:'Detector|Field probe|Force sensor|Light sensor|Motion sensor|Motion sensors|Pressure sensor|Pulse transducer|Radial force sensor|Radiation sensor|Rotation sensor|Temperature probe|Temperature probes',
 light:'Illuminated object|Light source|Monochromatic source|Photon source model|Ray box|Wave source',
 plate:'Absorber|Diffraction grating|Material layers|Plane mirror|Reflector|Shallow insert|Transparent block',
 slit:'Adjustable slit|Double slit',
 ruler:'Distance scale|Extension scale|Metre rule|Ruler|Scale|Volume scale',
 balance:'Balance', can:'Can model', capacitor:'Capacitor|Filter capacitor', cell:'Cell',
 star:'Central star model', spheres:'Charged spheres',
 stand:'Clamp stand|Drop stand',
 coil:'Coil|Primary winding|Secondary winding|Solenoid',
 spring:'Coil spring|Long spring|Spring',
 vessel:'Collecting vessel|Cup|Ice sample|Insulating sleeve|Liquid sample|Measuring cylinder|Water|Water column|Water-filled beaker',
 leads:'Connecting leads', lens:'Converging lens', bridge:'Diode bridge', dipper:'Dipper',
 bulb:'Filament lamp', resistor:'First resistor|Load resistor|Resistance wire|Resistor|Resistor R₁|Resistor R₂|Second resistor|Series resistor|Uniform resistance wire|Variable resistor',
 force:'Force meter', table:'Force table', galaxy:'Galaxy sample model', syringe:'Gas syringe',
 heater:'Heated surface|Heater|Immersion heater',
 trolley:'Incoming trolley|Target trolley|Trolley',
 diode:'LED sample', gate:'Light gates|Photogate', wire:'Long metal wire|Metal rod|String',
 speaker:'Loudspeaker', magnet:'Magnet|Magnetic core|Release magnet', vibrator:'Mechanical vibrator|Vibration generator',
 micrometer:'Micrometer', microphone:'Microphone', microscope:'Microscope',
 particle:'Nuclear target model|Suspended particles|Tracer', orbit:'Orbiting body', scope:'Oscilloscope',
 paper:'Paper|Paper sheets', bob:'Pendulum bob|Steel ball', pivot:'Pivot',
 gauge:'Pressure gauge', protractor:'Angular scale|Protractor', pulley:'Pulley|Pulley and hanging mass|Pulleys',
 ramp:'Ramp', ring:'Ring', tank:'Ripple tank', rotor:'Rotating mass', screen:'Screen',
 semi:'Semicircular block', contact:'Sliding contact', weights:'Slotted masses|Test mass',
 solid:'Solid sample|Source model', watch:'Stopwatch', switch:'Switch', thermo:'Thermometer',
 prism:'Triangular prism', compass:'Compass'
};
const equipmentTypes=new Map(Object.entries(equipmentFamilies).flatMap(([type,names])=>names.split('|').map(name=>[name,type])));
const equipmentImages=new Map();

function apparatusImage(name){
 if(equipmentImages.has(name))return equipmentImages.get(name);
 const canvas=document.createElement('canvas');
 canvas.width=216;canvas.height=144;
 const ctx=canvas.getContext('2d');
 ctx.scale(2,2);
 const ink='#34314d', steel='#8c95b1', pale='#e5e9f4', white='#f9faff';
 const blue='#568fc6', aqua='#9ddbec', violet='#755eaa', gold='#f0b865', red='#cb5264', teal='#247e76';
 ctx.lineWidth=1.55;ctx.lineCap='round';ctx.lineJoin='round';
 function shape(draw,fill,stroke=ink){
  ctx.beginPath();draw();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
 }
 function path(points,fill=null,stroke=ink){
  shape(()=>{points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(fill)ctx.closePath();},fill,stroke);
 }
 function box(x,y,w,h,fill,stroke=ink,r=3){shape(()=>ctx.roundRect(x,y,w,h,r),fill,stroke);}
 function oval(x,y,rx,ry,fill,stroke=ink){shape(()=>ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2),fill,stroke);}
 function mark(text,x,y,color=ink,size=10){
  ctx.fillStyle=color;ctx.font='700 '+size+'px system-ui';ctx.textAlign='center';ctx.fillText(text,x,y);
 }
 function arc(x,y,r,start,end,fill=null){shape(()=>ctx.arc(x,y,r,start,end),fill);}
 function pin(x,y,c){oval(x,y,2.8,2.8,c);}
 function plate(x,y,w,h,c){
  path([[x,y+8],[x+9,y],[x+w,y],[x+w-8,y+8]],c);
  path([[x,y+8],[x+w-8,y+8],[x+w-8,y+h],[x,y+h]],c);
  path([[x+w-8,y+8],[x+w,y],[x+w,y+h-7],[x+w-8,y+h]],steel);
 }
 function wave(x,y,width,height){
  path(Array.from({length:41},(_,i)=>[x+width*i/40,y+height*Math.sin(i/40*Math.PI*3)]),null,'#7de2b7');
 }
 function ticks(x,y,n,dx,length){
  for(let i=0;i<n;i++)path([[x+i*dx,y],[x+i*dx,y+(i%5===0?length:length*.56)]],null,ink);
 }
 function lens(){
  shape(()=>{ctx.moveTo(55,9);ctx.bezierCurveTo(77,18,77,52,55,60);ctx.bezierCurveTo(34,52,34,18,55,9);},'#ccedf6');
  path([[55,18],[55,50]],null,blue);
 }
 oval(54,62,39,4,'#ddd9eb',null);
 switch(equipmentTypes.get(name)){
 case 'supply':
 case 'meter':
 case 'scope': {
  const type=equipmentTypes.get(name), scope=type==='scope';
  box(12,13,84,44,type==='supply'?'#c7bddf':pale);
  box(19,19,scope?56:53,24,'#25334e');
  if(scope){wave(24,31,45,7);}
  else if(/^[Aa]mmeter/.test(name))mark('0.24 A',45,35,'#8ce0c0');
  else if(/voltage|voltmeter/i.test(name))mark('3.00 V',45,35,'#8ce0c0');
  else if(/timer|period/i.test(name))mark('0.00 s',45,35,'#8ce0c0');
  else if(/signal|AC /.test(name))wave(24,31,42,6);
  else mark(type==='supply'?'6.00':'0.00',45,35,'#8ce0c0');
  oval(82,29,7,7,white);path([[82,29],[84,24]]);
  pin(73,49,red);pin(85,49,ink);
  break;
 }
 case 'sensor':
 case 'microphone':
  box(22,42,38,14,steel);shape(()=>{ctx.moveTo(59,50);ctx.bezierCurveTo(81,61,91,43,79,34);},null,ink);
  path([[26,42],[41,22],[53,30],[44,42]],aqua);oval(46,25,6,5,blue);
  if(name==='Microphone'){oval(46,21,10,9,pale);for(let i=0;i<3;i++)path([[39,18+i*3],[52,18+i*3]],null,steel);}
  break;
 case 'light':
  plate(15,23,45,34,violet);oval(50,39,5,6,gold);
  for(const offset of [-8,0,8])path([[57,39],[96,39+offset]],null,'#c58416');
  break;
 case 'plate':
  plate(21,15,69,45,/absorber/i.test(name)?steel:aqua);
  if(/grating/i.test(name))for(let i=0;i<12;i++)path([[29+i*4,26],[29+i*4,55]],null,blue);
  else if(/layers/i.test(name)){plate(14,22,69,36,'#bcaee2');plate(9,30,69,29,'#e4cced');}
  else{path([[31,49],[53,26],[65,26]],null,white);path([[44,53],[69,28]],null,white);}
  break;
 case 'slit':
  box(29,9,50,51,ink);box(42,15,3,39,aqua,aqua,0);
  if(name==='Double slit')box(58,15,3,39,aqua,aqua,0);
  else box(45,15,21,39,aqua,aqua,0);
  break;
 case 'ruler':
  box(8,25,92,23,gold);ticks(13,26,23,3.8,12);break;
 case 'balance':
  box(18,36,73,23,pale);oval(54,31,32,8,steel);
  box(35,43,37,11,ink);mark('0.00 g',54,52,'#8ce0c0',8);break;
 case 'can':
  box(34,15,41,42,steel);oval(54.5,15,20.5,5,pale);oval(54.5,56,20.5,4,steel);
  mark('P',54,39,white);break;
 case 'capacitor':
  path([[45,15],[45,5],[65,5],[65,15]],null,steel);
  box(35,14,39,41,blue);oval(54.5,14,19.5,5,steel);path([[61,20],[61,52]],null,white);
  mark('µF',49,37,white);break;
 case 'cell':
  box(21,24,67,26,ink);box(21,24,20,26,gold);box(88,31,5,12,steel);mark('+',33,41,ink);break;
 case 'star':
 case 'galaxy':
 case 'orbit':
  oval(54,35,37,26,'#292743');oval(54,35,20,12,null,steel);
  oval(54,35,name==='Central star model'?15:7,name==='Central star model'?15:7,gold);
  oval(75,31,4,4,aqua);pin(33,22,white);pin(72,48,white);break;
 case 'spheres':
 case 'bob':
  oval(51,35,18,18,gold);oval(46,29,6,6,'#fff3c6',null);
  if(name==='Charged spheres'){oval(81,37,12,12,violet);mark('+',81,41,white);mark('+',51,42);}
  else if(name==='Pendulum bob')oval(51,15,4,4,null,ink);
  break;
 case 'stand':
  box(16,54,73,7,ink);box(31,9,5,45,steel);box(31,15,39,5,steel);
  box(63,12,10,11,violet);path([[70,23],[70,40]]);break;
 case 'coil':
 case 'spring':
  if(equipmentTypes.get(name)==='coil')box(23,31,61,12,steel);
  for(let i=0;i<11;i++)oval(24+i*6,36,6,12,null,equipmentTypes.get(name)==='coil'?'#9b5635':ink);
  path([[18,36],[8,36]]);path([[84,36],[98,36]]);break;
 case 'vessel': {
  const cylinder=/cylinder|column/i.test(name), x=cylinder?40:28, w=cylinder?28:52;
  box(x,13,w,45,white,ink,4);box(x+2,32,w-4,23,/ice/.test(name)?'#d6f3fb':aqua,null,2);oval(x+w/2,13,w/2,4,pale);
  for(let i=0;i<7;i++)path([[x+w-2,20+i*5],[x+w-8-(i%3===0?3:0),20+i*5]],null,blue);
  if(cylinder)box(29,57,50,5,steel);
  break;
 }
 case 'leads':
  for(const [y,c] of [[24,red],[39,ink]]){
   shape(()=>{ctx.moveTo(17,y);ctx.bezierCurveTo(27,y-16,35,y-12,47,y+4);ctx.bezierCurveTo(63,y+26,72,y+8,88,y);},null,c);
   box(11,y-3,12,6,c);box(86,y-3,12,6,c);
  }break;
 case 'lens':lens();break;
 case 'bridge':
  box(30,13,48,44,ink);mark('~  ~',54,29,white);mark('+   −',54,47,white);
  for(let i=0;i<4;i++)path([[36+i*12,57],[33+i*14,66]],null,steel);break;
 case 'dipper':
  box(24,10,59,10,violet);path([[54,19],[54,43]],null,steel);box(40,41,28,6,blue);
  path([[27,54],[40,52],[54,55],[68,52],[81,54]],null,blue);break;
 case 'bulb':
 case 'diode':
  if(equipmentTypes.get(name)==='bulb'){oval(54,28,19,18,'#fff1c2');path([[47,42],[49,26],[54,22],[59,26],[61,42]]);box(43,41,22,15,steel);}
  else{shape(()=>{ctx.moveTo(40,41);ctx.lineTo(40,24);ctx.arc(54,24,14,Math.PI,0);ctx.lineTo(68,41);ctx.closePath();},red);box(38,39,32,6,red);path([[48,45],[48,62]]);path([[60,45],[60,58]]);}
  break;
 case 'resistor':
  path([[9,34],[99,34]],null,steel);box(29,25,50,18,gold);
  for(const [x,c] of [[39,ink],[47,red],[57,violet],[69,'#9b6942']])box(x,25,4,18,c,null,0);
  if(/variable/i.test(name))path([[49,57],[66,17],[59,21],[66,17],[67,26]]);
  break;
 case 'force':
 case 'thermo':
  box(45,10,18,47,white);path([[54,18],[54,49]],null,red);
  for(let i=0;i<6;i++)path([[57,17+i*6],[62,17+i*6]]);
  if(equipmentTypes.get(name)==='thermo')oval(54,53,6,6,red);
  else arc(54,59,5,0,Math.PI*1.5);
  break;
 case 'table':
  oval(53,43,41,18,pale);oval(53,40,41,18,aqua);
  for(const [x,y] of [[15,39],[87,31],[67,55]]){pin(x,y,violet);path([[x,y],[53,40]]);}
  pin(53,40,red);break;
 case 'syringe':
  box(27,24,55,24,white);box(29,30,49,13,aqua,null);ticks(34,25,10,4.6,10);
  path([[82,36],[97,36]],null,steel);path([[9,26],[9,45],[9,36],[27,36]]);break;
 case 'heater':
  box(22,50,64,11,ink);box(25,42,58,9,red);
  path([[34,36],[39,28],[35,21],[40,13]],null,red);
  path([[53,36],[58,28],[54,21],[59,13]],null,red);
  path([[72,36],[77,28],[73,21],[78,13]],null,red);break;
 case 'trolley':
  box(17,34,73,18,blue);box(25,29,49,7,pale);oval(32,54,8,7,ink);oval(74,54,8,7,ink);
  oval(32,54,3,3,steel,null);oval(74,54,3,3,steel,null);break;
 case 'gate':
  path([[27,59],[27,16],[80,16],[80,59],[69,59],[69,27],[38,27],[38,59]],violet);
  path([[39,40],[68,40]],null,red);break;
 case 'wire':
  shape(()=>{ctx.moveTo(10,49);ctx.bezierCurveTo(26,12,58,63,96,20);},null,name==='Metal rod'?steel:'#a86b4a');break;
 case 'speaker':
 case 'vibrator':
  box(26,12,56,48,ink);oval(54,37,18,18,steel);oval(54,37,11,11,violet);oval(54,37,5,5,ink);break;
 case 'magnet':
  box(15,24,78,24,blue);box(15,24,39,24,red);mark('N',34,40,white);mark('S',74,40,white);break;
 case 'micrometer':
  shape(()=>{ctx.moveTo(57,19);ctx.bezierCurveTo(5,3,7,67,56,54);ctx.lineTo(56,47);ctx.bezierCurveTo(24,58,23,18,57,27);ctx.closePath();},blue);
  path([[32,34],[51,34]]);box(60,27,27,14,steel);box(84,25,13,18,pale);break;
 case 'microscope':
  box(25,55,57,7,steel);shape(()=>{ctx.moveTo(72,22);ctx.bezierCurveTo(93,47,65,59,56,54);},null,violet);
  path([[50,12],[67,21],[53,37],[39,29]],ink);box(30,41,37,6,steel);break;
 case 'particle':
  oval(54,35,36,23,'#d7f0f5');
  for(const [x,y,c] of [[43,24,red],[62,25,blue],[48,39,blue],[67,43,violet],[35,42,gold],[75,33,red]])pin(x,y,c);
  break;
 case 'paper':
  path([[28,17],[76,17],[83,50],[35,61]],pale);
  path([[25,13],[73,13],[80,46],[32,57]],white);break;
 case 'pivot':
 case 'ramp':
  path([[17,56],[90,56],[equipmentTypes.get(name)==='pivot'?54:90,23]],steel);break;
 case 'gauge':
 case 'compass':
  oval(54,35,25,25,pale);arc(54,36,16,Math.PI,Math.PI*2);path([[54,36],[64,24]],null,red);pin(54,36,ink);
  if(name==='Compass')mark('N',54,22);break;
 case 'protractor':
  shape(()=>{ctx.arc(54,53,38,Math.PI,Math.PI*2);ctx.closePath();},aqua);
  for(let i=0;i<=12;i++){const t=Math.PI+i*Math.PI/12;path([[54+36*Math.cos(t),53+36*Math.sin(t)],[54+30*Math.cos(t),53+30*Math.sin(t)]]);}
  break;
 case 'pulley':
 case 'ring':
  oval(54,34,22,22,steel);oval(54,34,14,14,pale);
  if(name==='Ring')oval(54,34,13,13,white);
  else{oval(54,34,4,4,ink);path([[32,33],[32,59]]);path([[76,33],[76,59]]);}
  break;
 case 'tank':
  plate(13,18,84,39,aqua);for(let i=0;i<4;i++)arc(53,40,5+i*5,Math.PI,Math.PI*2);
  path([[20,55],[20,63]]);path([[89,55],[89,63]]);break;
 case 'rotor':
  oval(54,39,31,18,pale);path([[54,39],[75,31]]);oval(75,31,7,7,red);pin(54,39,ink);break;
 case 'screen':
  box(20,11,68,41,white);box(50,52,8,9,steel);box(32,61,44,4,ink);break;
 case 'semi':
  shape(()=>{ctx.arc(54,46,32,Math.PI,Math.PI*2);ctx.closePath();},aqua);
  path([[22,46],[22,52],[86,52],[86,46]],blue);break;
 case 'contact':
 case 'switch':
  box(20,40,68,15,ink);pin(32,40,gold);pin(72,40,gold);path([[36,38],[67,20]],null,steel);break;
 case 'weights':
  for(let i=0;i<4;i++){box(31-i*2,23+i*8,46+i*4,8,gold);path([[53,26+i*8],[68,26+i*8]],null,ink);}
  path([[54,24],[54,12],[59,8],[64,11]]);break;
 case 'solid':
  plate(23,18,63,40,'#c9a8b6');break;
 case 'watch':
  box(48,6,12,10,steel);oval(54,36,24,23,violet);oval(54,36,18,17,white);
  path([[54,22],[54,36],[63,42]]);pin(54,36,red);break;
 case 'prism':
  path([[23,54],[56,12],[83,53]],aqua);path([[56,12],[68,9],[95,50],[83,53]],blue);
  path([[23,54],[83,53],[95,50],[36,52]],'#6ab1ca');break;
 default:throw new Error('Missing illustration for '+name);
 }
 const url=canvas.toDataURL('image/png');
 equipmentImages.set(name,url);
 return url;
}
