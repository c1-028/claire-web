'use strict';

// Shared trial sequences let students operate model instruments in the same order
// as a school practical. Each sequence describes the action and what to observe.
const trialFamilies={
 motion:{
  ids:'free-fall newton momentum fall-energy circle',
  prepare:'Set the starting position and zero the timer or motion sensor.',
  action:'Release and track', steps:['Release from the starting position','Track the moving object','Hold the sensor reading']
 },
 thermal:{
  ids:'gas-can cooling heating melting conduction convection radiation brownian',
  prepare:'Set the initial conditions and note the starting temperature or reference reading.',
  action:'Start observation', steps:['Begin the thermal process or observation','Follow the model over the selected interval','Hold the final observation']
 },
 electrical:{
  ids:'circuit wire wire-divider parallel lamp cell charge electromagnet induction capacitor transformer rectifier led',
  prepare:'Set the supply, source or initial condition. Check the measuring connections.',
  action:'Apply setting',steps:['Apply the electrical or magnetic condition','Observe the responding instrument','Hold the instrument reading']
 },
 optics:{
  ids:'refraction lens reflection tir prism transmission double-slit grating',
  prepare:'Align the optics and select the input geometry.',
  action:'Send light',steps:['Turn on the source','Trace the light through the apparatus','Read the outgoing ray or detector']
 },
 waves:{
  ids:'wave wave-tank diffraction cro stationary ultrasound',
  prepare:'Set the source and the measuring scale.',
  action:'Start the source',steps:['Start the wave or send a pulse','Observe its travel through the apparatus','Measure the response at the chosen position']
 },
 mechanics:{
  ids:'scale density-solid density-liquid moments coplanar pressure young boyle shm',
  prepare:'Zero the measuring instrument or note the initial reading.',
  action:'Apply setting',steps:['Apply the selected measurement condition','Let the model respond','Hold the new reading']
 },
 model:{
  ids:'decay absorption particle orbit hubble',
  prepare:'Choose the starting value or reference conditions for the model.',
  action:'Start model trial',steps:['Apply the selected input','Follow the model through the observation','Hold the predicted reading']
 }
};
const trialOverrides={
 'free-fall':{
  family:'motion',prepare:'Drag the release clamp up or down, then prepare the apparatus to zero the timer.',
  action:'Release ball',steps:['Release the ball from rest','Watch the ball pass the scale','Read the time when the ball passes the detector']
 },
 motion:{
  family:'motion',prepare:'Set the ramp height using the slider or drag the handle. The trolley begins at rest.',
  action:'Release trolley',steps:['Release from the same starting mark','Watch speed rise as the trolley rolls down','Stop measuring when the trolley reaches the finish']
 },
 pendulum:{
  family:'motion',prepare:'Set the length and release angle. Zero the stopwatch before releasing the bob.',
  action:'Release bob',steps:['Release the bob without pushing','Count ten complete oscillations','Stop the watch at the starting position']
 },
 spring:{
  family:'mechanics',prepare:'Check the unloaded reference on the ruler before adding the selected load.',
  action:'Add load',steps:['Hang the selected load','Observe the spring extending','Read the settled extension']
 },
 circuit:{
  family:'electrical',prepare:'Set the supply voltage with the circuit open. Check that the ammeter is in series and the voltmeter is across R₁.',
  action:'Close circuit',steps:['Close the circuit','Observe the meter response','Read the current and voltage together']
 },
 lens:{
  family:'optics',prepare:'Set the object distance and align the lens and screen.',
  action:'Illuminate object',steps:['Turn on the object light','Follow the two principal rays','Inspect the image at the screen']
 },
 'density-solid':{
  family:'mechanics',prepare:'Note the initial water level. Measure the dry mass of the sample.',
  action:'Immerse sample',steps:['Lower the sample into the cylinder','Observe the water level rise','Read the final level and compare with the baseline']
 },
 capacitor:{
  family:'electrical',prepare:'Charge the capacitor to the model’s starting voltage of 5 V and set the discharge time.',
  action:'Close discharge switch',steps:['Connect the discharge resistor','Watch the voltage fall','Hold the reading at the selected time']
 },
 ultrasound:{
  family:'waves',prepare:'Set the reflector depth and reset the pulse timer.',
  action:'Send pulse',steps:['Emit a short ultrasound pulse','Follow the pulse to the reflector','Detect the return echo and read elapsed time']
 }
};
const trialFamilyByExperiment=new Map(Object.entries(trialFamilies).flatMap(([family,plan])=>
 plan.ids.split(' ').map(id=>[id,family])
));
function trialPlan(id){
 const family=trialOverrides[id]?.family||trialFamilyByExperiment.get(id)||'model';
 return {...trialFamilies[family],...trialOverrides[id],family};
}
