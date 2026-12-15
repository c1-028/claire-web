'use strict';
// Each experiment declares its controls, measurement transformation, and diagram.
// The shared bench manages navigation, recording, graphing, and CSV export.
const rad = degrees => degrees * Math.PI / 180;
const degrees = radians => radians * 180 / Math.PI;
const gravity = 9.81;
const trolleyRampLength=2;
function trolleyState(height,fraction=1){
 const angle=Math.asin(height/trolleyRampLength);
 const acceleration=gravity*height/trolleyRampLength;
 const travelTime=Math.sqrt(2*trolleyRampLength/acceleration);
 const elapsed=travelTime*fraction;
 return {angle,acceleration,travelTime,elapsed,speed:acceleration*elapsed,distance:.5*acceleration*elapsed**2};
}
const period = length => 2 * Math.PI * Math.sqrt(length / gravity);
const refracted = (angle, index) => Math.asin(Math.sin(rad(angle)) / index);
const lensImage = (distance, focal) => distance * focal / (distance - focal);
const experiments = [
 {
  id:'pendulum', title:'Simple pendulum', topic:'Mechanics', levels:['0625','9702'], animated:true,
  description:'Investigate how the length of a pendulum affects its period.',
  controls:[['Length','m',.2,1.5,.01,.75],['Release angle','°',2,12,1,8]],
  plan:{settings:[.3,.5,.75,1,1.3], measure:'Time for 10 oscillations'},
  columns:['Length (m)','Release angle (°)','Time for 10 swings (s)','Period² (s²)'],
  reading:([length,angle])=>[length,angle,10*period(length),period(length)**2], axes:[0,3],
  model:'Small-angle model with a point mass, a rigid massless string, constant gravity, and zero drag.',
  method:['Hold the release angle fixed and record at least five lengths. Each simulated reading includes the calculated time for ten oscillations.','Divide each ten-swing time by ten, then square the period. Plot period squared against length.'],
  ig:'In a real lab, measure from the pivot to the centre of the bob. Time complete oscillations from the same point and direction, and repeat the timing.',
  as:'Use g = 4π² / gradient. Discuss the effect of timing uncertainty and the small-angle approximation.'
 },
 {
  id:'spring', title:'Hooke’s law', topic:'Mechanics', levels:['0625','9702'],
  description:'Measure the extension of a spring under different loads.',
  controls:[['Load','N',0,6,.1,2],['Spring constant','N/m',15,50,1,30]],
  plan:{settings:[1,2,3,4,5], measure:'Spring extension'},
  columns:['Load (N)','Spring constant (N/m)','Extension (m)'],
  reading:([force,constant])=>[force,constant,force/constant], axes:[2,0],
  model:'The spring is massless and obeys F = kx across the entire simulated range.',
  method:['Record the zero-load baseline. Keep the spring constant fixed and record a series of loads and extensions.','Plot load against extension. Compare the gradient with the selected spring constant.'],
  ig:'Measure the loaded length and subtract the unloaded length. Use a pointer beside the scale and read at eye level.',
  as:'In a real experiment, compare loading and unloading results. Explain how permanent extension would affect the linear model.'
 },
 {
  id:'circuit', title:'Resistors in series', topic:'Electricity', levels:['0625','9702'],
  description:'Test the relationship between current and potential difference in a series circuit.',
  controls:[['Supply voltage','V',0,12,.1,6],['Resistor R₁','Ω',10,100,1,30],['Resistor R₂','Ω',10,100,1,20]],
  plan:{settings:[2,4,6,8,10], measure:'Current and voltage across R₁'},
  columns:['Supply voltage (V)','R₁ (Ω)','R₂ (Ω)','Current (A)','Voltage across R₁ (V)'],
  reading:([voltage,r1,r2])=>[voltage,r1,r2,voltage/(r1+r2),voltage*r1/(r1+r2)], axes:[3,4],
  model:'Ideal supply and leads, with ohmic resistors held at constant temperature.',
  method:['Keep both resistances fixed and vary the supply voltage. Record the current and the potential difference across R₁.','Plot potential difference across R₁ against current. Compare the gradient with R₁.'],
  ig:'Connect an ammeter in series and a voltmeter in parallel across R₁. Check the meter ranges before taking readings.',
  as:'Explain why resistor heating can change the measured gradient. Plan how to limit it between readings.'
 },
 {
  id:'refraction', title:'Refraction at a boundary', topic:'Optics', levels:['0625','9702'],
  description:'Trace a light ray crossing from air into a transparent material.',
  controls:[['Angle of incidence','°',0,75,1,40],['Material refractive index','',1.2,1.8,.01,1.5]],
  plan:{settings:[15,25,40,55,70], measure:'Angle of refraction'},
  columns:['Incidence (°)','Refractive index','Refraction (°)','sin(refraction)','sin(incidence)'],
  reading:([angle,index])=>{const r=refracted(angle,index);return [angle,index,degrees(r),Math.sin(r),Math.sin(rad(angle))]},axes:[3,4],
  model:'Single planar interface, air index taken as 1, with ideal rays and no dispersion.',
  method:['Keep the material fixed. Record several incidence angles and their corresponding refraction angles.','Plot sin(incidence) against sin(refraction). Compare the gradient with the material index.'],
  ig:'Draw the normal at the point of incidence. Measure both angles from the normal with a protractor.',
  as:'Explain how a fixed angular zero error could affect the fitted intercept. Consider how to reduce uncertainty when marking the ray.'
 },
 {
  id:'lens', title:'Converging lens', topic:'Optics', levels:['0625','9702'],
  description:'Find the position of a real image and estimate focal length from a graph.',
  controls:[['Object distance','cm',18,60,1,36],['Focal length','cm',8,16,.5,12]],
  plan:{settings:[24,30,36,45,55], measure:'Image distance'},
  columns:['Object distance (cm)','Focal length (cm)','Image distance (cm)','1/object distance (cm⁻¹)','1/image distance (cm⁻¹)'],
  reading:([u,f])=>{const v=lensImage(u,f);return [u,f,v,1/u,1/v]},axes:[3,4],
  model:'Thin converging lens with paraxial rays. All object distances are greater than the focal length, so the image is real and inverted.',
  method:['Keep the focal length fixed. Record image distance for several object distances.','Plot reciprocal image distance against reciprocal object distance. The expected gradient is −1 and the vertical intercept is 1/f.'],
  ig:'Move a screen until the image is sharp. Measure object and screen distances from the centre of the lens.',
  as:'Focusing is subjective. Bracket the sharpest position and use half the interval as an estimate of focusing uncertainty.'
 },
 {
  id:'wave', title:'Travelling waves', topic:'Waves', levels:['0625','9702'], animated:true,
  description:'Explore how wavelength varies with frequency at fixed wave speed.',
  controls:[['Frequency','Hz',.5,3,.1,1.2],['Wave speed','m/s',1,4,.1,2],['Amplitude','m',.1,.6,.01,.35]],
  plan:{settings:[.6,.9,1.2,1.8,2.4], measure:'Wavelength'},
  columns:['Frequency (Hz)','Wave speed (m/s)','Amplitude (m)','Period (s)','Wavelength (m)'],
  reading:([f,v,a])=>[f,v,a,1/f,v/f],axes:[3,4],
  model:'One sinusoidal travelling wave in a nondispersive medium, with no damping or reflections. Vertical and horizontal drawing scales differ.',
  method:['Fix the wave speed and amplitude. Set several frequencies and record period and wavelength.','Plot wavelength against period. Compare the gradient with the selected wave speed.'],
  ig:'Measure wavelength between equivalent points on consecutive cycles. Use several wavelengths where possible and divide by the number measured.',
  as:'Describe how limited spatial resolution affects a single wavelength measurement, and why holding the medium constant matters.'
 }
];

const chapterNames={
 '0625':['Motion, forces and energy','Thermal physics','Waves','Electricity and magnetism','Nuclear physics','Space physics'],
 '9702':['Physical quantities and units','Kinematics','Dynamics','Forces, density and pressure','Work, energy and power','Deformation of solids','Waves','Superposition','Electricity','D.C. circuits','Particle physics','Motion in a circle','Gravitational fields','Temperature','Ideal gases','Thermodynamics','Oscillations','Electric fields','Capacitance','Magnetic fields','Alternating currents','Quantum physics','Nuclear physics','Medical physics','Astronomy and cosmology']
};
const originalChapters={
 pendulum:{'0625':[1],'9702':[17]},spring:{'0625':[1],'9702':[6]},circuit:{'0625':[4],'9702':[10]},
 refraction:{'0625':[3],'9702':[7]},lens:{'0625':[3]},wave:{'0625':[3],'9702':[7]}
};
for(const e of experiments){
 e.chapters=originalChapters[e.id];
 e.levels=Object.keys(e.chapters);
 e.kind='Apparatus simulation';
}

// Model lab schema: course chapter mappings, adjustable variables, measured
// quantity, model function, method, and a concrete evaluation prompt.
const range=(name,unit,min,max,step,value)=>[name,unit,min,max,step,value];
const modelLabs=[
 ['scale','Small-length measurement', [1],[1], 'Ruler and stacked sheets',
  range('Number of sheets','',5,50,1,20),[range('Sheet thickness','mm',.05,.2,.01,.1)],'Stack thickness','mm',
  (n,d)=>Math.round(n*d*2)/2,'Stack equal sheets and read the total thickness to the nearest 0.5 mm. Divide by the number of sheets.','Explain why using a thicker stack reduces the percentage reading uncertainty.'],
 ['density-solid','Density by water displacement',[1],[4],'Balance and measuring cylinder',
  range('Solid volume','cm³',10,60,5,25),[range('Material density','g/cm³',2,8,.1,2.7)],'Mass','g',
  (v,d)=>v*d,'Read the cylinder before and after immersion. The volume setting is the difference. Plot mass against displaced volume.','Read the bottom of the meniscus and remove trapped bubbles.'],
 ['density-liquid','Density of a liquid',[1],[4],'Balance and measuring cylinder',
  range('Liquid volume','cm³',10,100,5,40),[range('Liquid density','g/cm³',.8,1.4,.01,1)],'Mass of liquid','g',
  (v,d)=>v*d,'Tare the empty cylinder, add measured volumes, and plot liquid mass against volume.','Explain how a failure to tare changes the intercept.'],
 ['free-fall','Acceleration of free fall',[1],[2,13],'Release magnet, ruler and optical timer',
  range('Release height','m',.25,1.75,.01,.8),[],'Time of fall','s',
  h=>Math.sqrt(2*h/gravity),'Slide the release clamp or use the height control. Zero the timer, then release the ball and read the time at the optical gate. Plot release height against time squared and double the gradient to find g.','Measure from the bottom of the stationary ball to the detector beam. Repeat real trials and account for timing resolution.',h=>2*h/gravity,'Time² (s²)'],
 ['newton','Force and acceleration',[1],[3],'Trolley, pulley and light gates',
  range('Resultant force','N',.2,4,.2,1),[range('Total moving mass','kg',.5,3,.1,1)],'Acceleration','m/s²',
  (f,m)=>f/m,'Vary the resultant force while keeping the total mass of the moving system fixed.','Explain how pulley friction affects low-force readings.'],
 ['momentum','Momentum in trolley collisions',[1],[3],'Two trolleys and motion sensors',
  range('Incoming speed','m/s',.2,2,.1,.8),[range('Incoming mass','kg',.2,1,.1,.5),range('Target mass','kg',.2,1,.1,.5)],'Joined speed','m/s',
  (u,m,M)=>m*u/(m+M),'Let a trolley strike and stick to a stationary trolley. Compare total momentum before and after impact.','Level the track and discuss any external impulse during the collision.'],
 ['moments','Principle of moments',[1],[4],'Meter rule, pivot and slotted masses',
  range('Load arm','cm',5,40,1,15),[range('Load','N',.5,3,.1,1),range('Balance arm','cm',10,30,1,20)],'Balancing force','N',
  (d,f,b)=>f*d/b,'Balance the horizontal rule and plot the balancing force against the load arm.','Measure arms from the pivot to each line of action and account for the weight of the rule.'],
 ['coplanar','Equilibrium of coplanar forces',[1],[1,4],'Force table and pulleys',
  range('Angle between equal forces','°',20,150,5,60),[range('Tension in each string','N',1,5,.25,2)],'Equilibrant force','N',
  (a,f)=>2*f*Math.cos(rad(a/2)),'Change the angle and find the force that keeps the ring centred. Plot against cos(half angle).','Check that the strings lie in one plane and the ring does not touch the locating pin.',a=>Math.cos(rad(a/2)),'cos(half angle)'],
 ['fall-energy','Energy transfer during a fall',[1],[5],'Drop stand and photogate',
  range('Height','m',.1,1.5,.05,.4),[range('Mass','kg',.05,.5,.05,.2)],'Kinetic energy at bottom','J',
  (h,m)=>m*9.81*h,'Measure speed near the bottom and calculate kinetic energy. Compare with the gravitational energy lost.','Discuss drag and the vertical interval over which the photogate measures speed.'],
 ['pressure','Liquid pressure and depth',[1],[4],'Water column and pressure gauge',
  range('Depth','cm',5,100,5,30),[range('Liquid density','kg/m³',800,1200,10,1000)],'Gauge pressure','Pa',
  (d,rho)=>rho*9.81*d/100,'Zero the sensor in air and plot gauge pressure against depth.','Keep the sensor orientation fixed and measure depth from the free surface.'],
 ['gas-can','Cooling a sealed can: pressure model',[1],[],'Flexible can and gas-pressure model',
  range('Gas temperature','K',275,375,5,350),[],'Pressure difference','kPa',
  t=>101*(1-t/375),'Compare inside and outside pressures before the can deforms. The internal gas starts at 375 K and 101 kPa.','The classroom steam demonstration also involves condensation, which this dry-gas model omits. Use the model to explain the direction of the force.',t=>375-t,'Temperature drop (K)'],
 ['young','Young’s modulus of a wire',[],[6],'Long wire, micrometer and extension scale',
  range('Tensile force','N',1,10,.5,3),[range('Wire length','m',1,3,.1,2),range('Wire diameter','mm',.3,.7,.05,.5)],'Extension','mm',
  (f,L,d)=>1e3*f*L/(2e11*Math.PI*(d/2000)**2),'Load within the elastic region. Use the force–extension gradient and the original wire dimensions to calculate Young’s modulus.','Measure diameter at several points and orientations because area depends on diameter squared.'],
 ['cooling','Cooling curve and insulation',[2],[14,16],'Cup, insulation and thermometer',
  range('Elapsed time','min',0,25,1,5),[range('Cooling constant','min⁻¹',.03,.18,.01,.08)],'Water temperature','°C',
  (t,k)=>20+60*Math.exp(-k*t),'Record temperatures at equal intervals. Compare cooling curves from separate runs at different insulation settings.','Keep initial temperature, water volume and exposed surface fixed.'],
 ['heating','Electrical heating and specific heat capacity',[2],[14,16],'Immersion heater and thermometer',
  range('Heating time','s',0,240,10,60),[range('Heater power','W',20,80,5,40),range('Water mass','kg',.2,.6,.05,.3)],'Temperature rise','°C',
  (t,p,m)=>p*t/(4180*m),'Record the temperature rise at regular intervals. Use electrical energy and mass to estimate the specific heat capacity.','Stir gently and explain the effect of energy transfer to the surroundings.'],
 ['melting','Electrical method for latent heat',[2],[16],'Immersion heater and melting ice',
  range('Heating time','s',30,300,10,90),[range('Heater power','W',20,70,5,40)],'Meltwater mass','g',
  (t,p)=>p*t/334,'Collect and weigh meltwater while ice remains present. Use the power and mass–time gradient to estimate latent heat.','Use an unheated control to estimate melting due to the surroundings.'],
 ['conduction','Thermal conduction along a rod',[2],[],'Heated rod and temperature probes',
  range('Distance from hot end','cm',0,25,1,5),[range('Hot-end temperature','°C',40,90,5,70)],'Rod temperature','°C',
  (x,h)=>20+(h-20)*Math.exp(-x/9),'Map temperature along a simple rod model with heat loss to air. Compare patterns for different rods in class.','Control rod dimensions and heat input when comparing materials. The model uses a fixed decay length.'],
 ['convection','Convection in water',[2],[],'Heated beaker and tracer',
  range('Elapsed time','s',0,12,.5,3),[range('Ideal plume speed','cm/s',.2,1,.1,.5)],'Tracer height','cm',
  (t,v)=>Math.min(12,t*v),'Track a tracer in the rising portion of a convection current. Relate the motion to the density of heated water.','The model represents the rising plume. A real tracer also moves sideways and returns down the cooler side.'],
 ['radiation','Surface and thermal radiation',[2],[16],'Heated surface and radiation sensor',
  range('Surface temperature','K',300,390,5,330),[range('Surface emissivity','',.1,1,.05,.9)],'Net radiant flux','W/m²',
  (t,e)=>e*5.67e-8*(t**4-295**4),'Compare how the predicted net flux changes with temperature and surface finish in separate runs.','Keep detector distance and orientation fixed. The model includes net radiation to a 295 K environment.'],
 ['brownian','Brownian motion',[2],[15],'Microscope and suspended particles',
  range('Observation interval','s',.2,8,.2,2),[range('Diffusion coefficient','µm²/s',.1,2,.1,.5)],'Mean squared displacement','µm²',
  (t,D)=>4*D*t,'Compare ensemble mean squared displacement for different time intervals. Discuss the motion of individual particles.','Distinguish random motion from bulk drift. The instrument shows the two-dimensional ensemble prediction.'],
 ['boyle','Boyle’s law',[],[15],'Gas syringe and pressure sensor',
  range('Gas volume','cm³',20,80,2,40),[range('Initial pressure at 80 cm³','kPa',90,110,1,100)],'Gas pressure','kPa',
  (v,p)=>80*p/v,'Compress a fixed sample slowly, allow thermal equilibrium, and plot pressure against reciprocal volume.','Explain the slip and friction of a real piston and why rapid compression alters the result.',v=>1/v,'1/volume (cm⁻³)'],
 ['wave-tank','Ripple tank: refraction of water waves',[3],[7],'Ripple tank, dipper and shallow insert',
  range('Dipper frequency','Hz',2,12,.5,4),[range('Shallow-water speed','m/s',.12,.32,.01,.2)],'Wavelength in shallow water','m',
  (f,v)=>v/f,'Compare wavelength as frequency changes at fixed depth. In separate runs, compare the same frequency at two wave speeds.','Measure across multiple crests and keep water depth uniform.',f=>1/f,'1/frequency (s)'],
 ['diffraction','Diffraction through a gap',[3],[8],'Wave source and single slit',
  range('Slit width','cm',2,12,.5,5),[range('Wavelength','cm',1,2,.1,1.5)],'First-minimum angle','°',
  (a,l)=>degrees(Math.asin(l/a)),'Record the first-minimum angle at a series of slit widths. Plot sin(angle) against reciprocal slit width.','Keep wavelength constant. This far-field model applies where the first minimum is defined.',a=>1/a,'1/slit width (cm⁻¹)',a=>Math.sin(rad(a)),'sin(angle)'],
 ['cro','Sound waves on an oscilloscope',[3],[7],'Signal generator, microphone and CRO',
  range('Sound frequency','Hz',100,1000,25,250),[range('Timebase','ms/div',1,5,.5,2)],'Horizontal cycle width','div',
  (f,b)=>1000/(f*b),'Read the number of horizontal divisions per cycle and multiply by the timebase. Check the frequency from the reciprocal of the period.','Measure several cycles to reduce the uncertainty in reading the trace.',f=>1000/f,'Period (ms)'],
 ['reflection','Reflection from a plane mirror',[3],[],'Plane mirror, ray box and protractor',
  range('Incidence angle','°',5,80,5,30),[],'Reflection angle','°',
  a=>a,'Draw the normal, mark the centre of each ray, and measure both angles from the normal.','Use a narrow ray and compare any angular offset with protractor uncertainty.'],
 ['tir','Critical angle and total internal reflection',[3],[],'Semicircular block and ray box',
  range('Incidence angle in block','°',20,65,1,35),[range('Block refractive index','',1.4,1.65,.01,1.5)],'Refraction possible (1 = yes)','',
  (a,n)=>n*Math.sin(rad(a))<1?1:0,'Increase the angle until the transmitted ray disappears. Compare the threshold with arcsin(1/n).','Aim through the centre of the curved face to avoid refraction at entry. At the critical angle the transmitted ray is grazing.'],
 ['prism','Minimum deviation of a prism',[3],[],'Triangular prism, ray box and protractor',
  range('Incidence angle','°',35,75,1,48),[range('Prism index','',1.45,1.55,.01,1.5)],'Deviation angle','°',
  (i,n)=>i+degrees(Math.asin(n*Math.sin(rad(60)-Math.asin(Math.sin(rad(i))/n))))-60,
  'Trace entrance and exit rays at several angles for a 60° prism. Find the smallest deviation.','Use monochromatic light to reduce ambiguity from dispersion.'],
 ['transmission','Light transmission through materials',[3],[],'Light source, samples and light sensor',
  range('Number of layers','',0,8,1,2),[range('Transmission per layer','%',0,100,5,70)],'Relative transmitted intensity','%',
  (n,p)=>100*(p/100)**n,'Compare representative transparent, translucent and opaque samples by adjusting transmission per layer between runs. Also compare whether a sharp image is visible in a physical setup.','Shield the detector from ambient light. The model compares transmitted intensity and does not calculate scattering.'],
 ['stationary','Stationary waves on a string',[],[8],'Vibration generator, string and pulley',
  range('Harmonic number','',1,7,1,2),[range('String length','m',.5,2,.1,1),range('Wave speed','m/s',10,50,1,20)],'Resonant frequency','Hz',
  (n,L,v)=>n*v/(2*L),'Find successive modes and count the loops. Plot resonant frequency against harmonic number.','Keep tension and vibrating length fixed and distinguish nodes from antinodes.'],
 ['double-slit','Young double-slit interference',[],[8],'Monochromatic source, slits and screen',
  range('Screen distance','m',.5,3,.1,1),[range('Slit separation','mm',.1,.6,.05,.25),range('Wavelength','nm',450,700,10,600)],'Fringe spacing','mm',
  (D,a,l)=>l*D/(1000*a),'Measure the spacing across several bright fringes. Plot spacing against screen distance.','Align the screen perpendicular to the central ray and estimate uncertainty across multiple fringes.'],
 ['grating','Wavelength using a diffraction grating',[],[8],'Grating and angular scale',
  range('Diffraction order','',1,3,1,1),[range('Grating density','lines/mm',250,500,25,300),range('Wavelength','nm',450,650,10,550)],'Diffraction angle','°',
  (n,g,l)=>degrees(Math.asin(n*g*l/1e6)),'Measure the angle of each order. Plot sin(angle) against order number.','Average the magnitudes of the left and right angles to reduce alignment error.',null,null,a=>Math.sin(rad(a)),'sin(angle)'],
 ['wire','Wire resistance and resistivity',[4],[9],'Resistance wire, clips and meters',
  range('Wire length','m',.1,1,.05,.25),[range('Wire diameter','mm',.2,.6,.05,.3)],'Resistance','Ω',
  (L,d)=>1.1e-6*L/(Math.PI*(d/2000)**2),'Use V/I for different lengths of the same wire. Multiply the resistance–length gradient by cross-sectional area.','Use a low current and measure diameter in several orientations.'],
 ['wire-divider','Potential difference along a wire',[4],[10],'Uniform resistance wire and voltmeter',
  range('Contact position','cm',5,100,5,25),[range('End-to-end voltage','V',1,6,.1,3)],'Voltage from reference end','V',
  (x,v)=>x*v/100,'Move the contact along a uniform 100 cm wire and record voltage relative to the same end.','Use a high-resistance voltmeter to minimise loading.'],
 ['parallel','Resistors in parallel',[4],[10],'Parallel branches and current meter',
  range('Supply voltage','V',0,10,.2,2),[range('First branch','Ω',10,100,1,30),range('Second branch','Ω',10,100,1,60)],'Total current','A',
  (v,a,b)=>v/a+v/b,'Record total current at different voltages and compare the branches using I = V/R. Reconnect with different resistance values for another series.','Connect the supply and meters with power off between changes in a physical circuit.'],
 ['lamp','Current–voltage characteristic of a lamp',[4],[9],'Filament lamp and meters',
  range('Potential difference','V',0,6,.1,1),[],'Current','A',
  v=>v/(8+3*Math.sqrt(v)),'Record current as voltage increases. Compare V/I for different points and describe the curve.','Allow readings to settle. The resistance increase is a simplified representation of filament heating.'],
 ['cell','EMF and internal resistance',[],[10],'Cell, variable load and two meters',
  range('Load current','A',0,.8,.02,.16),[range('Cell EMF','V',1.3,1.6,.01,1.5),range('Internal resistance','Ω',.1,1.5,.05,.5)],'Terminal voltage','V',
  (i,e,r)=>e-i*r,'Take terminal voltage and current readings at several loads. The intercept gives EMF and the gradient is minus the internal resistance.','Open the circuit between readings to limit cell heating.'],
 ['charge','Static electricity and electrostatic force',[4],[18],'Charged spheres and force sensor',
  range('Centre separation','cm',3,25,1,8),[range('Charge magnitude per sphere','nC',5,40,1,15)],'Repulsive force','µN',
  (r,q)=>8.99e9*(q*1e-9)**2/(r/100)**2*1e6,'Compare forces for different separations of equal like charges. In a classroom electrostatics demonstration, observe attraction or repulsion after charging.','Avoid interpreting a nearby neutral body as having charge of the opposite sign. Polarisation can also produce attraction.',r=>1/r**2,'1/separation² (cm⁻²)'],
 ['electromagnet','Strength of an electromagnet',[4],[20],'Solenoid, core and field probe',
  range('Coil current','A',.1,1.5,.1,.4),[range('Turns per metre','m⁻¹',200,1500,50,600),range('Effective relative permeability','',1,50,1,12)],'Central field','mT',
  (i,n,mu)=>4*Math.PI*1e-4*n*i*mu,'Plot field against current. In another series compare a different coil or core setting.','Limit heating. The long-coil approximation uses constant permeability and ignores saturation.'],
 ['induction','Electromagnetic induction',[4],[20],'Coil, moving field and voltage sensor',
  range('Flux change rate per turn','mWb/s',.2,4,.2,1),[range('Number of turns','',50,500,10,200)],'Induced EMF magnitude','V',
  (rate,n)=>rate*n/1000,'Vary the rate of flux change through the coil and record the induced EMF. Compare the gradient with the turns count.','Explain what happens to the polarity when the magnet motion reverses.'],
 ['circle','Centripetal force',[],[12],'Rotating mass and radial force sensor',
  range('Rotation frequency','Hz',.5,3,.1,1),[range('Radius','m',.1,.5,.05,.25),range('Mass','kg',.02,.2,.01,.05)],'Radial force','N',
  (f,r,m)=>m*r*(2*Math.PI*f)**2,'Keep radius and mass fixed. Plot measured radial force against frequency squared.','Use a rotation sensor and explain why changing the radius affects the comparison.',f=>f*f,'Frequency² (Hz²)'],
 ['shm','Mass–spring oscillations',[],[17],'Spring, masses and timer',
  range('Oscillating mass','kg',.05,.5,.01,.12),[range('Spring constant','N/m',5,40,1,15)],'Period','s',
  (m,k)=>2*Math.PI*Math.sqrt(m/k),'Time several cycles for each mass and divide by the number of cycles. Plot the period squared against mass.','Discuss the influence of the spring’s own mass on the intercept.',null,null,t=>t*t,'Period² (s²)'],
 ['capacitor','Capacitor discharge',[],[19],'Capacitor, resistor and voltage logger',
  range('Elapsed time','s',0,20,.5,3),[range('Resistance','kΩ',10,40,1,20),range('Capacitance','µF',150,600,10,250)],'Capacitor voltage','V',
  (t,r,c)=>5*Math.exp(-1000*t/(r*c)),'Start each run at 5 V. Plot ln(5 V / voltage) against time to find the inverse time constant.','Use a high input impedance voltage logger and identify its effect on the time constant.',null,null,v=>Math.log(5/v),'ln(5 V / voltage)'],
 ['transformer','Transformer turns ratio',[4],[21],'Ideal AC transformer and voltmeter',
  range('Secondary turns','',50,400,10,100),[range('Primary turns','',100,300,10,200),range('Primary RMS voltage','V',1,6,.1,3)],'Secondary RMS voltage','V',
  (n,N,v)=>v*n/N,'Record secondary RMS voltage for several winding ratios at constant primary input.','Compare the ideal result with the effect of imperfect flux linkage and load current.'],
 ['rectifier','Rectification and smoothing',[],[21],'Bridge rectifier, capacitor and load',
  range('Filter capacitance','µF',100,1000,50,250),[range('Load current','mA',2,10,.5,5)],'Ripple amplitude','V',
  (c,i)=>10*i/c,'At a 50 Hz input, compare the ripple for several capacitances and plot against reciprocal capacitance.','The small-ripple approximation assumes approximately constant discharge current and a 100 Hz recharge rate.',c=>1/c,'1/capacitance (µF⁻¹)'],
 ['led','Planck constant using LEDs',[],[22],'LEDs, variable supply and meters',
  range('LED wavelength','nm',420,670,10,480),[],'Model turn-on voltage','V',
  l=>1240/l,'Estimate a threshold voltage for LEDs of different wavelengths. Fit voltage against frequency to estimate h/e.','A real LED has no sharp threshold. Use a consistent low-current criterion and compare semiconductor effects.',l=>299.792458/l,'Frequency (PHz)'],
 ['decay','Half-life from a decay model',[5],[23],'Idealised radioactive sample and counter',
  range('Elapsed time','s',0,240,5,45),[range('Half-life','s',20,120,5,60)],'Mean count rate','counts/s',
  (t,h)=>80*2**(-t/h),'Use the curve to find successive halving times. The model shows expected counts after subtracting background.','In real count data, measure background separately and repeat to quantify fluctuations.'],
 ['absorption','Radiation attenuation',[5],[23,24],'Absorber and radiation detector',
  range('Absorber thickness','mm',0,20,1,5),[range('Attenuation coefficient','mm⁻¹',.03,.25,.01,.1)],'Mean transmitted count rate','counts/s',
  (x,k)=>120*Math.exp(-k*x),'Record how absorber thickness changes the expected count rate. The exponential law represents a narrow monoenergetic photon beam.','In a supervised demonstration, distinguish alpha, beta and gamma using suitable absorbers and account for background.'],
 ['particle','Pair-production energy balance',[],[11,22],'Photon energy model',
  range('Photon energy','MeV',1.1,4,.1,1.5),[],'Kinetic energy available','MeV',
  E=>E-1.022,'Compare available kinetic energy at several photon energies above threshold near a nucleus.','The graph neglects nuclear recoil energy. Identify why the nucleus is needed for momentum conservation.'],
 ['ultrasound','Pulse-echo ultrasound',[],[24],'Pulse transmitter, receiver and reflector',
  range('Reflector depth','cm',1,20,1,5),[range('Sound speed','m/s',1450,1620,10,1540)],'Round-trip time','µs',
  (d,v)=>20000*d/v,'Record echo delay for different reflector depths and explain the factor of two.','The model uses a uniform medium. Real echoes can originate at multiple interfaces.'],
 ['orbit','Orbital periods',[6],[13,25],'Circular orbit model',
  range('Orbital radius','million km',50,250,5,100),[],'Orbital period','days',
  r=>2*Math.PI*Math.sqrt((r*1e9)**3/1.3271244e20)/86400,'Compare circular orbits around a star of solar mass. Plot period squared against radius cubed.','The model neglects eccentricity and any gravitational influence from other bodies.',r=>r**3,'Radius³ ((million km)³)',t=>t*t,'Period² (days²)'],
 ['hubble','Hubble plot',[6],[25],'Galaxy recession model',
  range('Galaxy distance','Mpc',10,300,5,80),[range('Hubble constant','km/s/Mpc',60,80,1,70)],'Recession speed','km/s',
  (d,h)=>d*h,'Record recession speed for several distances and interpret the gradient.','The model uses the nearby Hubble relation and omits peculiar velocities and measurement uncertainty.']
];

const nonlinearModels=new Set(['gas-can','cooling','conduction','convection','radiation','tir','prism','transmission','lamp','decay','absorption']);
// Compile concise investigation definitions into the same bench interface used by the original six labs.
for(const [id,title,ig,as,apparatus,input,fixed,measure,unit,formula,method,evaluation,
           xTransform,xLabel,yTransform,yLabel] of modelLabs){
 const chapters={};
 if(ig.length)chapters['0625']=ig;
 if(as.length)chapters['9702']=as;
 const setting=(i)=>Number((input[2]+Math.round((input[3]-input[2])/input[4]*i/4)*input[4]).toPrecision(8));
 const resultLabel=unit?measure+' ('+unit+')':measure;
 const settings=[...new Set(Array.from({length:5},(_,i)=>setting(i)))];
 const standardColumns=[input,...fixed].map(([name,unit])=>unit?name+' ('+unit+')':name);
 const columns=[...standardColumns,resultLabel];
 const outputIndex=columns.length-1;
 const axes=[xTransform?columns.push(xLabel)-1:0,yTransform?columns.push(yLabel)-1:outputIndex];
 experiments.push({
  id,title,chapters,levels:Object.keys(chapters),topic:apparatus,kind:'Interactive model',
  description:method,controls:[input,...fixed],columns,axes,outputIndex,
  plan:{settings,measure},fit:!nonlinearModels.has(id),model:'Virtual instruments: '+apparatus+'. Readings are generated by a simplified mathematical model.',
  measurement:(values)=>formula(...values),
  reading(values){
   const result=formula(...values), row=[...values,result];
   if(xTransform)row.push(xTransform(values[0]));
   if(yTransform)row.push(yTransform(result));
   return row;
  },
  method:[method,'Collect a series of readings and use the graph to justify a conclusion.'],
  ig:evaluation,as:evaluation
 });
}

experiments.push({
 id:'motion',title:'Trolley on an adjustable ramp',topic:'Ramp and motion sensor',kind:'Apparatus simulation',
 chapters:{'0625':[1],'9702':[2,3]},levels:['0625','9702'],
 description:'Raise or lower the ramp, release the trolley from rest, and watch its speed rise all the way to the finish.',
 controls:[range('Ramp height','m',.1,.9,.01,.35)],
 columns:['Ramp height (m)','Ramp angle (°)','Travel time (s)','Bottom speed (m/s)','Acceleration (m/s²)','Bottom speed² (m²/s²)'],
 axes:[0,5],outputIndex:3,
 reading([height]){
  const state=trolleyState(height);
  return [height,degrees(state.angle),state.travelTime,state.speed,state.acceleration,state.speed**2];
 },
 plan:{settings:[.35,.2,.5,.65,.8],measure:'Travel time, speed and acceleration'},
 model:'Ideal point-mass model released from rest on a 2.00 m ramp. Acceleration along the ramp is g sin θ. Resistance and the rotational inertia of the wheels are ignored. Readings stop as the trolley crosses the finish mark.',
 method:[
  'Raise or lower the ramp using the height slider or the handle at the upper end. Leave the track length fixed.',
  'Prepare the trolley and release it without pushing. Watch the position and the speed–time graph throughout the run.',
  'Record the travel time and bottom speed. Repeat at different heights and use the graph of bottom speed squared against ramp height to compare the runs.'
 ],
 ig:'Use the gradient of one speed–time trace to estimate acceleration. In a physical setup, release the trolley from the same mark each time.',
 as:'For this ideal model the gradient of bottom speed squared against height is 2g. Explain how rolling resistance and wheel inertia affect a real estimate.'
});

const freeFall=experiments.find(experiment=>experiment.id==='free-fall');
freeFall.axes=[2,0];
freeFall.kind='Apparatus simulation';
freeFall.model='The ideal ball starts from rest. The clock starts at release and stops at the optical gate. Air resistance is ignored.';

const $ = id => document.getElementById(id);
const mint='#68427e', amber='#925100', muted='#62596a';
const format = value => Number(value.toPrecision(5)).toString();
function line(ctx, coordinates, color=mint, width=2, dash=[]) {
 ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
 coordinates.forEach(([x,y],index)=>index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
 ctx.stroke();ctx.setLineDash([]);
}
function dot(ctx,x,y,r=5,color=mint){
 ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function label(ctx,string,x,y,color=muted,align='left'){
 ctx.fillStyle=color;ctx.font='16px system-ui';ctx.textAlign=align;ctx.fillText(string,x,y);
}
function grid(ctx){
 ctx.clearRect(0,0,650,360);
 for(let x=5;x<650;x+=20) line(ctx,[[x,0],[x,360]],'#f0e9f2',1);
 for(let y=0;y<360;y+=20) line(ctx,[[0,y],[650,y]],'#f0e9f2',1);
}
function arrow(ctx,x,y,end,color){
 line(ctx,[[x,y],[x,end]],color,3);
 const back=end+Math.sign(y-end)*10;
 line(ctx,[[x-6,back],[x,end],[x+6,back]],color,3);
}
const diagrams = {
 pendulum(ctx,[length,angle],time){
  const pivot=[325,56], radius=100+length*105, swing=rad(angle)*Math.cos(time*2*Math.PI/period(length));
  const x=pivot[0]+radius*Math.sin(swing),y=pivot[1]+radius*Math.cos(swing);
  line(ctx,[[260,48],[390,48]],muted,4);
  line(ctx,[pivot,[325,322]],muted,1,[5,6]);
  ctx.beginPath();ctx.strokeStyle=amber;ctx.lineWidth=2;
  ctx.arc(325,56,radius,Math.PI/2-rad(angle),Math.PI/2+rad(angle));ctx.stroke();
  line(ctx,[pivot,[x,y]],mint,3);dot(ctx,...pivot,6,amber);dot(ctx,x,y,15);
  label(ctx,'Pivot',405,52);label(ctx,'Equilibrium',303,324,muted,'right');
  label(ctx,'L = '+format(length)+' m',x+34,(y+56)/2,mint);
 },
 spring(ctx,[force,k],time=0,attached=true){
  const stretch=force/k*340, end=163+stretch;
  line(ctx,[[210,44],[385,44]],muted,4);
  const coils=Array.from({length:22},(_,i)=>[i===0||i===21?300:300+(i%2?14:-14),53+i*(end-53)/21]);
  line(ctx,[[300,44],...coils,[300,end+8]],mint,3);
  ctx.fillStyle=amber;
  if(attached)ctx.fillRect(276,end+8,48,32);
  else ctx.fillRect(157,217,43,30);
  line(ctx,[[330,171],[480,171]],muted,1,[5,4]);
  line(ctx,[[330,end+8],[480,end+8]],mint,2);
  line(ctx,[[466,105],[466,319]],muted);
  for(let y=111;y<320;y+=17) line(ctx,[[456,y],[466,y]],muted,1);
  label(ctx,'Unloaded',481,166);label(ctx,'Load '+format(force)+' N',103,end+29,amber);
 },
 circuit(ctx,[voltage,r1,r2],time=0,closed=true){
  line(ctx,[[90,140],[90,275],[306,275]],mint,3);
  line(ctx,[[334,275],[560,275],[560,242]],mint,3);
  line(ctx,[[560,204],[560,140],[485,140]],mint,3);
  dot(ctx,560,204,4);dot(ctx,560,242,4);
  line(ctx,closed?[[560,204],[560,242]]:[[560,242],[544,211]],amber,3);
  line(ctx,[[410,140],[332,140]],mint,3);line(ctx,[[274,140],[90,140]],mint,3);
  for(const [x,r] of [[274,r1],[410,r2]]){
   ctx.strokeStyle=mint;ctx.lineWidth=3;ctx.strokeRect(x,126,x===274?58:75,28);
   label(ctx,(x===274?'R₁':'R₂')+' = '+r+' Ω',x-8,185);
  }
  line(ctx,[[306,256],[306,294]],amber,3);line(ctx,[[334,264],[334,286]],amber,3);
  label(ctx,'Supply '+format(voltage)+' V',265,320,amber);
  line(ctx,[[248,140],[248,69],[279,69]],muted); line(ctx,[[323,69],[352,69],[352,140]],muted);
  dot(ctx,248,140);dot(ctx,352,140);dot(ctx,301,69,21,'#eee4f3');label(ctx,'V',301,75,mint,'center');
  dot(ctx,90,204,21,'#eee4f3');label(ctx,'A',90,210,mint,'center');
 },
 refraction(ctx,[angle,index],time=0,lit=true){
  ctx.fillStyle='#76548712';ctx.fillRect(0,180,650,180);
  line(ctx,[[0,180],[650,180]],muted);
  line(ctx,[[325,30],[325,331]],muted,1,[5,6]);
  const start=[325-145*Math.sin(rad(angle)),180-145*Math.cos(rad(angle))];
  const r=refracted(angle,index);
  const end=[325+150*Math.sin(r),180+150*Math.cos(r)];
  if(lit){
   line(ctx,[start,[325,180],end],amber,3);dot(ctx,325,180);
  }else line(ctx,[start,[325,180]],'#6c9492',1.2,[6,4]);
  ctx.save();ctx.translate(...start);ctx.rotate(Math.atan2(180-start[1],325-start[0]));
  sceneBox(ctx,-25,-10,28,20,'#354f54','#233b3e',4);
  dot(ctx,3,0,5,lit?'#f8c269':'#91a8a1');
  ctx.restore();
  label(ctx,'Air',38,50);label(ctx,'Material · n = '+format(index),38,322);
  label(ctx,'i = '+format(angle)+'°',125,95,amber);if(lit)label(ctx,'r = '+format(degrees(r))+'°',495,302,amber);
 },
 lens(ctx,[u,f],time=0,lit=true){
  const v=lensImage(u,f),scale=1.75;
  const axis=163,lens=325,object=lens-u*scale,image=lens+v*scale;
  const height=Math.min(62,110*u/v), imageHeight=height*v/u;
  line(ctx,[[25,axis],[625,axis]],muted,1,[5,6]);
  tableShadow(ctx,325,284,255,15);
  sceneBox(ctx,51,270,548,11,'#819b9b','#496466',3);
  sceneBox(ctx,lens-24,249,48,21,'#4b6164','#31474b',3);
  ctx.beginPath();ctx.ellipse(lens,axis,13,83,0,0,Math.PI*2);
  ctx.fillStyle=material(ctx,lens-13,0,lens+13,0,[[0,'#80aeb2'],[.52,'#e4f3ed'],[1,'#7fa9ae']]);ctx.fill();
  ctx.strokeStyle='#517b84';ctx.stroke();
  line(ctx,[[object,axis+3],[object,267]],'#546b6e',3);
  sceneBox(ctx,object-17,259,34,11,'#496466','#334f51',3);
  arrow(ctx,object,axis,axis-height,mint);
  if(lit){
   sceneBox(ctx,image-4,axis-18,8,Math.min(125,imageHeight+27),'#f9fcf6','#637e80',2);
   arrow(ctx,image,axis,axis+imageHeight,mint);
   line(ctx,[[object,axis-height],[lens,axis-height],[image,axis+imageHeight]],amber,2);
   line(ctx,[[object,axis-height],[image,axis+imageHeight]],amber,2);
  }
  dot(ctx,lens+f*scale,axis,4);dot(ctx,lens-f*scale,axis,4);
  label(ctx,'Object: '+format(u)+' cm',28,329);if(lit)label(ctx,'Image: '+format(v)+' cm',622,329,mint,'right');
 },
 wave(ctx,[f,v,a],time){
  const left=44,right=608, axis=173, metres=8, height=125;
  line(ctx,[[left,axis],[right,axis]],muted,1,[4,4]);
  const points=Array.from({length:565},(_,p)=>[left+p,axis-height*a*Math.sin(2*Math.PI*(p/(right-left)*metres*f/v-f*time))]);
  line(ctx,points,mint,3);
  for(let m=0;m<=8;m+=2){const x=left+m/8*(right-left);label(ctx,m+' m',x,321,muted,'center');}
  const span=(right-left)*v/f/metres;
  line(ctx,[[left,269],[left,283],[left,276],[left+span,276],[left+span,269],[left+span,283]],amber,2);
  label(ctx,'λ = '+format(v/f)+' m',left+span/2,260,amber,'center');
 }
};


const courseName=code=>code==='0625'?'IGCSE 0625':'AS & A Level 9702';
const pageParams=new URLSearchParams(location.search);
const requestedCourse=pageParams.get('course');
const selectedCourse=Object.hasOwn(chapterNames,requestedCourse)?requestedCourse:'all';
