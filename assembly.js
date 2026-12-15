'use strict';
// Entries pair each apparatus item with the job or connection it must occupy.
const equipmentPlans={
 pendulum:'Clamp stand|Support the pivot;String|Suspend the bob from the pivot;Pendulum bob|Hang at the free end of the string;Metre rule|Measure pivot to bob centre;Stopwatch|Time a series of oscillations',
 spring:'Clamp stand|Support the top of the spring;Coil spring|Connect support to load;Slotted masses|Apply a downward load;Metre rule|Read extension beside the spring',
 circuit:'DC supply|Provide the circuit potential difference;Resistor R₁|Fit the first component in the main loop;Resistor R₂|Fit the second component in the same loop;Ammeter|Connect in series in the main loop;Voltmeter|Connect in parallel across R₁;Connecting leads|Wire the components and meters together;Switch|Open or close the main loop',
 refraction:'Ray box|Send a narrow incident beam;Transparent block|Provide the air-to-material boundary;Protractor|Measure both angles relative to the normal;Paper|Mark the boundary and ray paths',
 lens:'Illuminated object|Place upstream on the optical axis;Converging lens|Refract the beam at the centre of the bench;Screen|Catch the focused real image downstream;Metre rule|Measure distances from the lens centre',
 wave:'Signal generator|Set the oscillation frequency;Mechanical vibrator|Drive one end of the medium;Long spring|Carry the transverse disturbance;Metre rule|Measure the distance between crests',
 scale:'Paper sheets|Provide a stack of identical layers;Ruler|Measure the total stack thickness',
 'density-solid':'Solid sample|Provide the object to weigh and immerse;Balance|Measure the mass of the dry sample;Measuring cylinder|Compare volume readings before and after immersion;Water|Displace around the immersed sample',
 'density-liquid':'Liquid sample|Provide the material of unknown density;Balance|Measure mass after taring the empty container;Measuring cylinder|Measure the liquid volume at the meniscus',
 motion:'Ramp|Provide a sloping track;Trolley|Roll down the track;Motion sensor|Measure speed at successive times',
 'free-fall':'Release magnet|Hold the ball at the starting height;Steel ball|Fall from rest;Electronic timer|Time the fall from release to detection;Metre rule|Measure the drop distance',
 newton:'Trolley|Move along the track;Pulley|Change the direction of the pulling cord;Slotted masses|Provide the pulling force;Light gates|Measure speeds for calculating acceleration',
 momentum:'Incoming trolley|Move toward the target;Target trolley|Start at rest and join the incoming trolley;Motion sensors|Measure speeds before and after impact',
 moments:'Metre rule|Act as the beam;Pivot|Support the beam at the balance point;Slotted masses|Apply loads on the beam;Force meter|Measure the balancing force',
 coplanar:'Force table|Provide an angular scale and horizontal base;Pulleys|Guide the strings along chosen directions;Slotted masses|Set the tensions;Ring|Mark the point where the forces meet',
 'fall-energy':'Drop stand|Set the release height;Test mass|Fall through the measured height;Photogate|Measure speed near the bottom;Metre rule|Measure the vertical drop',
 pressure:'Water column|Provide variable liquid depth;Pressure gauge|Measure gauge pressure at the chosen depth;Metre rule|Measure depth below the surface',
 'gas-can':'Can model|Enclose the gas at fixed volume;Temperature control|Set the internal gas temperature;Pressure display|Compare internal and external pressure',
 young:'Long metal wire|Stretch under tension;Slotted masses|Apply the tensile load;Micrometer|Measure wire diameter;Extension scale|Measure the change in wire length',
 cooling:'Cup|Hold the hot water;Insulating sleeve|Limit heat transfer through the sides;Thermometer|Read water temperature;Stopwatch|Mark equal time intervals',
 heating:'Immersion heater|Transfer electrical energy to the water;Thermometer|Measure the temperature rise;Balance|Measure water mass;Stopwatch|Measure heating duration',
 melting:'Ice sample|Supply the solid at its melting point;Immersion heater|Supply energy at known power;Collecting vessel|Catch the meltwater;Balance|Measure collected mass;Stopwatch|Time the heating interval',
 conduction:'Metal rod|Conduct heat along its length;Heater|Maintain the hot end;Temperature probes|Measure temperature at successive positions',
 convection:'Water-filled beaker|Contain the fluid;Heater|Warm the water from below;Tracer|Make the rising flow visible;Stopwatch|Measure the travel time',
 radiation:'Heated surface|Emit thermal radiation;Temperature probe|Measure emitter temperature;Radiation sensor|Measure radiant flux at fixed distance',
 brownian:'Suspended particles|Provide moving tracers;Microscope|Observe the particles;Timer|Set the observation interval',
 boyle:'Gas syringe|Enclose a fixed mass of gas at variable volume;Pressure sensor|Measure gas pressure;Volume scale|Read the enclosed volume',
 'wave-tank':'Ripple tank|Contain the water;Dipper|Make ripples at a fixed frequency;Shallow insert|Reduce the depth in part of the tank;Scale|Measure crest spacing',
 diffraction:'Wave source|Generate regular incident wavefronts;Adjustable slit|Set the opening width;Angular scale|Locate the first minimum',
 cro:'Signal generator|Set sound frequency;Loudspeaker|Produce the sound wave;Microphone|Convert sound into an electrical signal;Oscilloscope|Show the signal on the calibrated timebase',
 reflection:'Ray box|Direct the incident ray;Plane mirror|Reflect the ray;Protractor|Measure angles from the normal',
 tir:'Ray box|Direct a ray into the curved face;Semicircular block|Provide the internal boundary at the flat face;Protractor|Find the angle at which transmission ceases',
 prism:'Ray box|Send a narrow beam onto the first face;Triangular prism|Deviate the entering and exiting ray;Protractor|Measure the overall deviation',
 transmission:'Light source|Illuminate the samples;Material layers|Filter the incident light;Light sensor|Measure transmitted intensity downstream',
 stationary:'Vibration generator|Drive one end of the string;String|Carry the incident and reflected waves;Pulley and hanging mass|Maintain the string tension;Metre rule|Measure the vibrating length',
 'double-slit':'Monochromatic source|Illuminate both openings coherently;Double slit|Provide the two coherent secondary sources;Screen|Display the interference fringes;Metre rule|Measure screen distance and fringe spacing',
 grating:'Monochromatic source|Illuminate the grating;Diffraction grating|Provide regularly spaced openings;Angular scale|Measure the angle to each diffraction order',
 wire:'Resistance wire|Provide the conductor under test;Sliding contact|Select the length under test;Ammeter|Measure current in series;Voltmeter|Measure voltage across the selected length;Micrometer|Measure wire diameter',
 'wire-divider':'Uniform resistance wire|Provide a distributed voltage drop;DC supply|Maintain voltage across the full wire;Sliding contact|Select a point along the wire;Voltmeter|Measure from the reference end to the contact',
 parallel:'DC supply|Set the voltage across both branches;First resistor|Occupy the first branch;Second resistor|Occupy the other branch between the same two nodes;Ammeter|Measure total current before the split',
 lamp:'DC supply|Vary the potential difference;Filament lamp|Act as the device under test;Ammeter|Measure the current through the lamp;Voltmeter|Measure the potential difference across the lamp',
 cell:'Cell|Act as the source under test;Variable resistor|Adjust the load current;Ammeter|Measure load current in series;Voltmeter|Measure across the cell terminals',
 charge:'Charged spheres|Provide two like charges;Force sensor|Measure the repulsive force;Ruler|Measure centre-to-centre separation',
 electromagnet:'Solenoid|Carry the current around the core;Magnetic core|Concentrate the field;DC supply|Drive the coil current;Field probe|Measure the field near the centre',
 induction:'Magnet|Provide the changing flux through the coil when moved;Coil|Intercept the changing magnetic flux;Voltage sensor|Measure the induced EMF across the coil',
 circle:'Rotating mass|Move along the circular path;Radial force sensor|Measure the inward force;Rotation sensor|Measure revolutions per second;Ruler|Measure the radius',
 shm:'Clamp stand|Support the suspension;Spring|Provide the restoring force;Slotted masses|Set the oscillating mass;Stopwatch|Time several cycles',
 capacitor:'Capacitor|Store charge at the initial voltage;Resistor|Provide the discharge path;Voltage logger|Measure in parallel across the capacitor;Switch|Start the discharge through the resistor',
 transformer:'AC supply|Energise the input coil;Primary winding|Connect to the AC supply;Secondary winding|Provide the induced output;Magnetic core|Link the flux through both windings;AC voltmeter|Measure RMS voltage across the output',
 rectifier:'AC source|Supply the alternating input;Diode bridge|Convert alternating input into unidirectional pulses;Filter capacitor|Connect across the load to smooth the output;Load resistor|Draw current from the output;Oscilloscope|Measure the output ripple',
 led:'Adjustable DC supply|Raise the forward voltage gradually;LED sample|Provide the selected emission wavelength;Series resistor|Limit the forward current;Voltmeter|Measure across the LED',
 decay:'Source model|Provide a population of unstable nuclei;Counter display|Read the expected count rate;Timer|Set the elapsed time',
 absorption:'Source model|Produce the model radiation beam;Absorber|Sit between source and detector;Detector|Measure the transmitted count rate',
 particle:'Photon source model|Provide an incident photon of chosen energy;Nuclear target model|Allow momentum exchange;Energy display|Calculate energy available after pair creation',
 ultrasound:'Pulse transducer|Transmit the pulse and receive its echo;Reflector|Return the pulse at the chosen depth;Timer|Read the interval between pulse and echo',
 orbit:'Central star model|Provide the gravitational field;Orbiting body|Follow the selected circular path;Period display|Read the time for one revolution',
 hubble:'Galaxy sample model|Provide objects at different distances;Distance scale|Provide the independent variable;Recession-speed display|Read the predicted speed from the model'
};

function createAssembly(experiment, previous, onChange){
 const parts=equipmentPlans[experiment.id].split(';').map((entry,index)=>{
  const [name,role]=entry.split('|');
  return {id:String(index),name,role};
 });
 const shelfItems=[...parts]
  .sort((a,b)=>a.name.localeCompare(b.name));
 const byId=new Map(shelfItems.map(part=>[part.id,part]));
 const placements=Array(parts.length).fill(null);
 const status=document.getElementById('assembly-status');
 let selected=null;
 let checked=false;
 const dragType='application/x-fieldwork-equipment';
 function picture(part){
  const img=document.createElement('img');
  img.src=apparatusImage(part.name);
  img.alt='';
  img.width=108;img.height=72;
  img.draggable=true;
  img.ondragstart=event=>{
   event.dataTransfer.setData(dragType,part.id);
   event.dataTransfer.effectAllowed='move';
  };
  return img;
 }
 function allowDrop(event){
  if(event.dataTransfer.types.includes(dragType)){
   event.preventDefault();
   event.dataTransfer.dropEffect='move';
  }
 }
 function droppedId(event){
  const id=event.dataTransfer.getData(dragType);
  return byId.has(id)?id:null;
 }
 function complete(){return parts.every((part,i)=>placements[i]===part.id);}
 function snapshot(){return {placements:[...placements],checked};}
 function render(){
  const shelf=document.getElementById('equipment-shelf');
  const board=document.getElementById('equipment-board');
  shelf.ondragover=allowDrop;
  shelf.ondrop=event=>{
   const id=droppedId(event);
   const origin=id===null?-1:placements.indexOf(id);
   if(origin!==-1){event.preventDefault();place(origin,null);}
  };
  board.ondragover=allowDrop;
  board.ondrop=event=>{
   const id=droppedId(event);
   if(id===null)return;
   event.preventDefault();
   const slots=[...board.children];
   const nearest=slots.reduce((best,slot)=>{
    const rect=slot.getBoundingClientRect();
    const distance=Math.hypot(event.clientX-(rect.left+rect.width/2),event.clientY-(rect.top+rect.height/2));
    return distance<best.distance?{slot,distance}:best;
   },{slot:null,distance:Infinity}).slot;
   if(nearest)place(Number(nearest.dataset.slot),id);
  };
  shelf.replaceChildren(...shelfItems.map(part=>{
   const item=document.createElement('button');
   item.type='button';item.className='equipment-card';
   const label=document.createElement('span');
   label.textContent=part.name;
   item.disabled=placements.includes(part.id);
   const img=picture(part);
   img.draggable=!item.disabled;
   item.append(img,label);
   item.setAttribute('aria-pressed',String(selected===part.id));
   item.dataset.part=part.id;
   item.onclick=()=>{
    selected=selected===part.id?null:part.id;
    render();
    shelf.querySelector('[data-part="'+part.id+'"]').focus();
    status.textContent=selected?'Selected '+part.name+'. Choose a position.':'Selection cleared.';
   };
   return item;
  }));
  board.replaceChildren(...parts.map((part,index)=>{
   const slot=document.createElement('button');
   slot.type='button';slot.className='equipment-slot';slot.dataset.slot=index;
   const role=document.createElement('span');
   role.textContent=part.role;
   role.className='position-role';
   const placed=byId.get(placements[index]);
   const label=document.createElement('strong');
   label.textContent=placed?.name||'Drop equipment here';
   slot.append(role);
   if(placed){
    slot.classList.add('occupied');
    slot.append(picture(placed));
   }else{
    const outline=document.createElement('span');
    outline.className='empty-position';
    outline.setAttribute('aria-hidden','true');
    slot.append(outline);
   }
   slot.append(label);
   slot.onclick=()=>{
    if(selected!==null)place(index,selected);
    else if(placements[index]!==null)place(index,null);
    else status.textContent='Choose an item from the equipment shelf first.';
   };
   slot.ondragover=allowDrop;
   slot.ondrop=event=>{
    const id=droppedId(event);
    if(id===null)return;
    event.preventDefault();
    event.stopPropagation();
    place(index,id);
   };
   return slot;
  }));
 }
 function place(index,id){
  const oldIndex=id===null?-1:placements.indexOf(id);
  if(oldIndex===index&&id!==null)return;
  if(oldIndex!==-1)placements[oldIndex]=placements[index];
  placements[index]=id;
  checked=complete();selected=null;
  const full=placements.every(part=>part!==null);
  status.textContent=checked?'Apparatus ready. Take a reading here.':
   full?'Some equipment is in the wrong position. Check the purpose of each position.':
   id===null?'Item returned to the shelf.':'Placed '+byId.get(id).name+'.';
  render();
  if(!checked)document.querySelector('[data-slot="'+index+'"]').focus({preventScroll:true});
  onChange(snapshot());
 }
 function restore(saved){
  const values=Array.isArray(saved?.placements)?saved.placements:[];
  const used=new Set();
  placements.forEach((_,index)=>{
   const id=values[index];
   placements[index]=byId.has(id)&&!used.has(id)?id:null;
   used.add(placements[index]);
  });
  checked=Boolean(saved?.checked&&complete());
  selected=null;
  render();
  status.textContent=checked?'Setup checked. The experiment is ready.':'';
  return snapshot();
 }
 document.getElementById('check-assembly').onclick=()=>{
  const empty=placements.filter(part=>part===null).length;
  const incorrect=placements.filter((id,i)=>id!==null&&id!==parts[i].id).length;
  checked=complete();
  status.textContent=checked?'Setup correct. You can now take readings.':
   [empty?empty+' empty position'+(empty===1?'':'s'):'',incorrect?incorrect+' misplaced item'+(incorrect===1?'':'s'):''].filter(Boolean).join(' and ')+'. Check each item against the job of its position.';
  onChange(snapshot());
 };
 document.getElementById('clear-assembly').onclick=()=>{
  onChange(restore(null));
  status.textContent='Bench cleared. Build the apparatus again.';
 };
 return {state:restore(previous),restore};
}
