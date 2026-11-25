import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// -----------------------------------------------------------------------------
// FROM RED BAG TO RESOURCE — Global Summit Edition
// Procedural, self-contained Three.js scene. All visible assets are built here.
// -----------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const STAGES = [
  {
    tab: '01 · Hospital', title: '01 — A Living, Multi-Department Hospital',
    sub: 'Wards · ICU · Operation Theatres · Laboratory · Pharmacy · Service Corridors',
    desc: 'A detailed cutaway tertiary-care hospital shows separate clinical rooms, occupied beds, nurses, physicians, technicians and environmental-services staff. Clean packaging and patient-contact plastics are generated in different care environments and captured where they arise.',
    kv: [['Facility model', '3,000-bed shared hub'], ['Illustrative occupancy', '85% occupied-bed basis'], ['Plastic input model', '574 kg/day · harmonised scenario']],
    note: 'The building is intentionally shown as a cutaway so viewers can see distinct departments, staff roles, clinical equipment and point-of-generation waste stations.',
    camPos: [-33, 13, 22], camTarget: [-33, 3.1, -1]
  },
  {
    tab: '02 · Segregation', title: '02 — Point-of-Generation Smart Segregation',
    sub: 'Foot-pedal / touch-free lids · Fill sensors · Dedicated colour-coded streams',
    desc: 'Staff approach correctly shaped, wheeled bins and place representative plastic items into the correct stream. Each lid opens for the disposal event, remains open while the item enters, then closes. Sealed internal holding containers preserve separation between clean recyclables and biomedical waste.',
    kv: [['Green stream', 'Eligible clean PP / HDPE / PET'], ['Red stream', 'Patient-contact BMW plastics'], ['Other stream', 'Amber / yellow review & non-plastic']],
    note: 'Clean and potentially infectious materials remain physically segregated. Red-stream material is contained and never manually opened before a validated treatment cycle.',
    camPos: [-19.5, 8.5, 14], camTarget: [-19.5, 1.3, 3]
  },
  {
    tab: '03 · Traceability', title: '03 — Smart Collection, QR/RFID & AI Dispatch',
    sub: 'Weighbridge · Scan portal · Digital manifest · Separate enclosed vehicles',
    desc: 'Sealed containers are weighed and scanned through an instrumented portal. The digital manifest links batch ID, department, timestamp, stream, weight and vehicle. An AI dispatch console schedules separate clean-stream and biomedical routes to the processing hub.',
    kv: [['Illustrative batch', 'BATCH-IN-2026-884'], ['Scan event', 'QR + RFID + gross / tare weight'], ['Dispatch logic', 'Fill level · route · custody status']],
    note: 'Traceability is represented as a chain-of-custody workflow. Vehicle bodies and lanes remain separate for clean and biomedical streams.',
    camPos: [-8, 10, 16], camTarget: [-8, 2.1, 4.7]
  },
  {
    tab: '04 · Decontamination', title: '04 — Controlled Biomedical Decontamination',
    sub: 'Sealed-load transfer · Steam autoclave · Instrumented validation gate',
    desc: 'The sealed red-stream load enters a closed steam-treatment chamber. Temperature, pressure, dwell time and cycle status are monitored. Only a validated release signal permits downstream handling; failed or incomplete cycles remain locked for retreatment or approved rejection.',
    kv: [['Illustrative set point', '134 °C · 2.2 bar'], ['Validation gate', 'Cycle record + release interlock'], ['Load handling', 'Sealed trolley / closed chamber']],
    note: 'The process is visualised as a controlled treatment concept. Actual operating parameters and release criteria must be set by the validated facility SOP and applicable approvals.',
    camPos: [1, 9.5, 13], camTarget: [1, 2.1, -2.5]
  },
  {
    tab: '05 · CNN Vision', title: '05 — AI / CNN Vision Inspection',
    sub: 'Singulation conveyor · RGB cameras · Classification · Human exception review',
    desc: 'A metered conveyor presents one item at a time under a machine-vision hood. The CNN inspection layer detects objects, estimates polymer / item class and confidence, and sends low-confidence or anomalous items to a staffed review position.',
    kv: [['AI pipeline', 'RGB capture → CNN inference → class score'], ['Illustrative confidence', 'HDPE bottle · 96.4%'], ['Human review threshold', 'Items below 85% confidence']],
    note: 'AI assists sorting; the model does not replace trained operator review, contamination checks or documented acceptance criteria.',
    camPos: [9, 8.5, 10], camTarget: [9, 1.7, -2.7]
  },
  {
    tab: '06 · NIR & Robotics', title: '06 — NIR Optical Verification & Robotic Separation',
    sub: 'Near-infrared sensing · Six-axis robot · Polymer-specific discharge lanes',
    desc: 'NIR sensing verifies resin signatures while a multi-axis robot picks and places accepted items into dedicated PP, HDPE and PET lanes. Review and reject fractions are isolated so uncertain, black, multilayer or incompatible materials do not contaminate the recovered polymer stream.',
    kv: [['Polymer lanes', 'PP · HDPE · PET'], ['Automation concept', 'NIR + robot pick-and-place'], ['Exception routes', 'Human review · reject / residuals']],
    note: 'The visual model shows illustrative sorting logic. Actual NIR performance depends on resin, colour, surface condition, item geometry and sensor configuration.',
    camPos: [16, 8.5, 10], camTarget: [16, 1.6, -2.4]
  },
  {
    tab: '07 · Reprocessing & QC', title: '07 — Industrial Reprocessing & QC Laboratory',
    sub: 'Shredding · Friction washing · Drying · Extrusion · Pelletising · Material tests',
    desc: 'Accepted mono-polymer fractions pass through guarded size reduction, washing, drying, melt filtration, extrusion and pelletising. A separate QC laboratory checks material identity, moisture, melt behaviour, colour and mechanical properties before a batch is released.',
    kv: [['Purity target in model', '>95% single-polymer target'], ['Moisture target in model', '<5% before melt processing'], ['Illustrative recovered output', '68.05 tonnes/year · hub scenario']],
    note: 'Clean production offcuts and sprues can be returned as controlled regrind where the polymer and quality specification permit. Unsuitable rejects remain segregated for authorised downstream management.',
    camPos: [26, 12, 13], camTarget: [26, 2.5, -2]
  },
  {
    tab: '08 · Product Forge', title: '08 — Polymer-Specific Circular Product Forge',
    sub: 'Injection moulding · Extrusion / board pressing · Rotational / thermoforming lines',
    desc: 'Released pellets feed dedicated manufacturing cells. The film shows a chair and utility components emerging from injection moulding, boards and table parts formed on a press, and vase / planter shapes produced in a polymer-forming cell. Clean sprues and trim return to a controlled regrind loop.',
    kv: [['PP / HDPE', 'Chairs · crates · bins · pallets'], ['HDPE / PP boards', 'Tables · benches · panels'], ['PET / compatible grades', 'Fibre / non-food packaging pathways']],
    note: '“Product Forge” is the showcase name for polymer fabrication—not a metal foundry. Finished goods are non-clinical products only; no sterile, medical-device or patient-contact reuse is implied.',
    camPos: [41, 12.5, 15], camTarget: [41, 3, -1]
  },
  {
    tab: '09 · Circularity', title: '09 — Quality Release, Product Passport & Circular Return',
    sub: 'Finished-goods QC · QR product passport · Palletisation · Hospital / market return',
    desc: 'Tables, chairs, vases, planters, benches, crates and utility products are inspected, labelled with a product passport and packed for delivery. Non-clinical goods return to suitable hospital support spaces or move to external customers, closing the material loop.',
    kv: [['Product families', 'Furniture · utility · logistics · décor'], ['Digital record', 'Batch → resin → QC → product lot'], ['End use boundary', 'Non-clinical applications only']],
    note: 'The circular loop is a controlled materials pathway—not a claim that every hospital plastic item is recyclable. Contaminated or incompatible fractions remain on their approved treatment / disposal route.',
    camPos: [51, 22, 37], camTarget: [41, 2.4, 8.5]
  }
];

// A deliberately paced, chronological film timeline. Each operation has enough
// screen time to be understood before the camera moves to the next department.
const STAGE_STARTS = [0, 20, 40, 56, 74, 93, 112, 140, 160];
const TOTAL_DURATION = 180;
const FPS = 30;
const TOTAL_FRAMES = TOTAL_DURATION * FPS;
const state = { progress: 0, currentStage: 1, duration: TOTAL_DURATION, playing: true, autoCam: true, exporting: false, captureTrack: null };
const container = $('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#c8d7dc');
scene.fog = new THREE.Fog('#c8d7dc', 70, 150);

const camera = new THREE.PerspectiveCamera(43, innerWidth / innerHeight, 0.1, 260);
camera.position.set(...STAGES[0].camPos);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI / 2 - 0.035;
controls.minDistance = 3.5;
controls.maxDistance = 115;
controls.target.set(...STAGES[0].camTarget);
controls.addEventListener('start', () => { if (state.autoCam) setAutoCam(false); });

// Procedural reflection environment for more credible metal, glass and polymer.
const envCanvas = document.createElement('canvas');
envCanvas.width = 1024; envCanvas.height = 512;
const envCtx = envCanvas.getContext('2d');
const envGrad = envCtx.createLinearGradient(0, 0, 0, 512);
envGrad.addColorStop(0, '#dcecf5'); envGrad.addColorStop(0.42, '#b8cbd2'); envGrad.addColorStop(0.56, '#899ba2'); envGrad.addColorStop(1, '#283b43');
envCtx.fillStyle = envGrad; envCtx.fillRect(0, 0, 1024, 512);
for (let i = 0; i < 9; i++) { envCtx.fillStyle = `rgba(255,255,255,${0.08 + (i % 3) * 0.035})`; envCtx.fillRect(40 + i * 112, 160 + (i % 2) * 22, 70, 150); }
const envMap = new THREE.CanvasTexture(envCanvas); envMap.mapping = THREE.EquirectangularReflectionMapping; envMap.colorSpace = THREE.SRGBColorSpace; scene.environment = envMap;

scene.add(new THREE.HemisphereLight('#eef9ff', '#64747a', 1.25));
const sun = new THREE.DirectionalLight('#fff5e7', 2.35);
sun.position.set(-28, 48, 35); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -62; sun.shadow.camera.right = 62; sun.shadow.camera.top = 58; sun.shadow.camera.bottom = -58;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; scene.add(sun);
const fill = new THREE.DirectionalLight('#c6e9ff', 0.48); fill.position.set(42, 22, -28); scene.add(fill);
const warm = new THREE.PointLight('#ffe4c2', 0.8, 65); warm.position.set(42, 12, 1); scene.add(warm);

const M = {};
function material(name, color, roughness = 0.52, metalness = 0.08, extras = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extras });
  m.userData.category = name; m.userData.baseEmissive = m.emissiveIntensity || 0; (M._tagged ||= []).push(m); return m;
}
M.white = material('neutral', '#e8edf0', 0.76); M.wall = material('neutral', '#dce4e7', 0.8); M.floor = material('neutral', '#cbd4d5', 0.88);
M.tile = material('neutral', '#e7edef', 0.7); M.glass = material('trace', '#8dc9df', 0.2, 0.1, { transparent: true, opacity: 0.42, side: THREE.DoubleSide });
M.steel = material('neutral', '#82939a', 0.34, 0.76); M.darkSteel = material('neutral', '#34434a', 0.42, 0.72); M.chrome = material('neutral', '#c2cdd1', 0.2, 0.86);
M.rubber = material('neutral', '#20282c', 0.92, 0.02); M.black = material('neutral', '#12191d', 0.84, 0.06);
M.green = material('clean', '#168d62', 0.46, 0.12, { emissive: '#075a3b', emissiveIntensity: 0.08 });
M.red = material('contaminated', '#ba2638', 0.48, 0.1, { emissive: '#5e101a', emissiveIntensity: 0.08 });
M.amber = material('review', '#e3a42f', 0.46, 0.12); M.yellow = material('review', '#e7c547', 0.55, 0.08);
M.cyan = material('trace', '#20a8bb', 0.32, 0.42, { emissive: '#087e91', emissiveIntensity: 0.16 });
M.purple = material('ai', '#7546b5', 0.36, 0.34, { emissive: '#4b1b83', emissiveIntensity: 0.18 });
M.blue = material('neutral', '#2678a9', 0.55, 0.12); M.scrubs = material('neutral', '#247f9f', 0.7, 0.04);
M.whiteCoat = material('neutral', '#f4f4ef', 0.72, 0.02); M.teal = material('neutral', '#277b75', 0.7, 0.04);
M.skin = material('neutral', '#c88f70', 0.78, 0.01); M.hair = material('neutral', '#292a2c', 0.9, 0.01);
M.wood = material('neutral', '#a77a4e', 0.74, 0.02); M.recycledPP = material('clean', '#247b70', 0.38, 0.1); M.recycledHDPE = material('clean', '#477f57', 0.42, 0.08); M.recycledPET = material('clean', '#5b9da7', 0.3, 0.12);
M.orange = material('review', '#e87932', 0.45, 0.18); M.steelHot = material('ai', '#c16a30', 0.35, 0.45, { emissive: '#7d2e06', emissiveIntensity: 0.25 });
// A continuous architectural site surface ties all departments and process zones together.
const siteGround = addMesh(scene, new THREE.PlaneGeometry(190, 58), material('neutral', '#aeb9b6', 0.96, 0.0), [2, -0.09, 1], [-Math.PI / 2, 0, 0]); siteGround.receiveShadow = true;

function addMesh(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const o = new THREE.Mesh(geo, mat); o.position.set(...pos); o.rotation.set(...rot); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent = scene, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; }
function box(parent, w, h, d, mat, pos = [0, 0, 0], rot = [0, 0, 0]) { return addMesh(parent, new THREE.BoxGeometry(w, h, d), mat, pos, rot); }
function cyl(parent, rt, rb, h, mat, pos = [0, 0, 0], rot = [0, 0, 0], seg = 24) { return addMesh(parent, new THREE.CylinderGeometry(rt, rb, h, seg), mat, pos, rot); }
function torus(parent, r, tube, mat, pos = [0, 0, 0], rot = [0, 0, 0]) { return addMesh(parent, new THREE.TorusGeometry(r, tube, 12, 40), mat, pos, rot); }
function line(parent, pts, color = '#168d62', radius = 0.045, opacity = 1) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const mesh = addMesh(parent, new THREE.TubeGeometry(curve, Math.max(36, pts.length * 12), radius, 8, false), material('neutral', color, 0.34, 0.24, { emissive: color, emissiveIntensity: 0.12, transparent: opacity < 1, opacity }), [0, 0, 0]);
  return curve;
}
function textTexture(title, subtitle = '', accent = '#159a82', width = 1024, height = 256) {
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  const x = c.getContext('2d'); x.fillStyle = '#13252c'; x.fillRect(0, 0, width, height);
  x.fillStyle = accent; x.fillRect(0, 0, 14, height);
  x.fillStyle = '#f6fbfc'; x.font = '700 46px Inter,Arial,sans-serif'; x.textAlign = 'left'; x.fillText(title, 42, height * 0.48, width - 70);
  x.fillStyle = '#a9c3c9'; x.font = '500 25px Inter,Arial,sans-serif'; x.fillText(subtitle, 44, height * 0.77, width - 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function sign(parent, title, subtitle, pos, width = 4.5, height = 1.05, accent = '#159a82') {
  const g = group(parent, pos);
  box(g, width + 0.12, height + 0.12, 0.12, M.darkSteel, [0, 0, 0]);
  const plane = addMesh(g, new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: textTexture(title, subtitle, accent) }), [0, 0, 0.075]);
  return g;
}
function labelPlane(parent, text, color = '#142a31', pos = [0, 0, 0], w = 0.9, h = 0.22, rot = [0, 0, 0]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 512, 128); x.fillStyle = '#ffffff'; x.font = '700 54px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 66, 480);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return addMesh(parent, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: false, side: THREE.DoubleSide }), pos, rot);
}
function screen(parent, title, detail, pos, w = 1.1, h = 0.72, accent = '#20b6c8') {
  const g = group(parent, pos); box(g, w + 0.12, h + 0.12, 0.12, M.black);
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d');
  x.fillStyle = '#08151b'; x.fillRect(0, 0, 512, 340); x.fillStyle = accent; x.fillRect(0, 0, 512, 14);
  x.fillStyle = '#ddf3f4'; x.font = '700 28px Arial'; x.fillText(title, 24, 64);
  x.fillStyle = '#6dd3c0'; x.font = '600 21px Arial'; x.fillText(detail, 24, 103);
  for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(65,200,180,${0.25 + i * 0.08})`; x.fillRect(25 + i * 88, 150, 58, 92); x.fillStyle = '#9fd3d4'; x.fillRect(30 + i * 88, 262, 48, 8); }
  x.strokeStyle = accent; x.lineWidth = 4; x.strokeRect(18, 126, 476, 155);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  addMesh(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), [0, 0, 0.068]);
  return g;
}
function addZonePad(x, z, w, d, color = '#87969a') {
  const p = box(scene, w, 0.13, d, material('neutral', color, 0.9, 0.02), [x, 0.035, z]);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.13, d)), new THREE.LineBasicMaterial({ color: '#60747b', transparent: true, opacity: 0.55 })); p.add(edge);
  return p;
}
function addRoad() {
  box(scene, 105, 0.12, 9, material('neutral', '#404b50', 0.95, 0.02), [1, 0.02, 8.7]);
  for (let x = -48; x < 53; x += 5.5) box(scene, 2.6, 0.025, 0.12, M.yellow, [x, 0.09, 8.7]);
  box(scene, 105, 0.12, 0.18, M.white, [1, 0.09, 4.15]);
  box(scene, 105, 0.12, 0.18, M.white, [1, 0.09, 13.2]);
  for (let x = -45; x < 45; x += 8) {
    const lamp = group(scene, [x, 0, 15.3]); cyl(lamp, 0.075, 0.09, 5, M.darkSteel, [0, 2.5, 0]); box(lamp, 0.95, 0.12, 0.35, M.steel, [0.36, 4.98, 0]);
    const l = new THREE.PointLight('#e5f3ef', 0.22, 8); l.position.set(0.45, 4.8, 0); lamp.add(l);
  }
}
function addTree(x, z, s = 1) {
  const g = group(scene, [x, 0, z]); cyl(g, 0.17 * s, 0.24 * s, 1.8 * s, M.wood, [0, 0.9 * s, 0]);
  const leafMat = material('neutral', '#527b62', 0.92, 0.0);
  addMesh(g, new THREE.IcosahedronGeometry(1.15 * s, 1), leafMat, [0, 2.05 * s, 0]);
  addMesh(g, new THREE.IcosahedronGeometry(0.78 * s, 1), material('neutral', '#6e956e', 0.95, 0), [0.55 * s, 2.42 * s, 0.08 * s]);
}

// -----------------------------------------------------------------------------
// Human figures: articulated shoulder / elbow / hip / knee joints, hands, feet,
// facial details, role accessories and gait / reach / throw animation.
// -----------------------------------------------------------------------------
function makePerson(opts = {}, parent = scene) {
  const outfit = new THREE.MeshStandardMaterial({ color: opts.outfit || '#247f9f', roughness: 0.72 });
  const skin = new THREE.MeshStandardMaterial({ color: opts.skin || '#c88f70', roughness: 0.79 });
  const hair = new THREE.MeshStandardMaterial({ color: opts.hair || '#292a2c', roughness: 0.9 });
  const coat = opts.coat ? M.whiteCoat : outfit;
  const g = group(parent);
  const pelvis = cyl(g, 0.17, 0.19, 0.27, outfit, [0, 0.91, 0], [0, 0, 0], 14);
  const torso = cyl(g, 0.19, 0.24, 0.61, coat, [0, 1.29, 0], [0, 0, 0], 16);
  const neck = cyl(g, 0.065, 0.07, 0.13, skin, [0, 1.66, 0], [0, 0, 0], 12);
  const head = addMesh(g, new THREE.SphereGeometry(0.18, 18, 16), skin, [0, 1.84, 0]);
  // Facial features face +Z.
  addMesh(g, new THREE.SphereGeometry(0.024, 10, 8), hair, [-0.06, 1.87, 0.158]);
  addMesh(g, new THREE.SphereGeometry(0.024, 10, 8), hair, [0.06, 1.87, 0.158]);
  addMesh(g, new THREE.SphereGeometry(0.025, 10, 8), skin, [0, 1.81, 0.18]);
  box(g, 0.07, 0.012, 0.015, hair, [0, 1.765, 0.177]);
  addMesh(g, new THREE.SphereGeometry(0.045, 12, 8), skin, [-0.18, 1.84, 0]);
  addMesh(g, new THREE.SphereGeometry(0.045, 12, 8), skin, [0.18, 1.84, 0]);
  addMesh(g, new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), hair, [0, 1.91, -0.005]);
  if (opts.cap) addMesh(g, new THREE.SphereGeometry(0.195, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.47), material('neutral', opts.capColor || '#e6f1f1', 0.65), [0, 1.94, 0]);
  if (opts.mask) {
    box(g, 0.24, 0.13, 0.045, material('neutral', '#dce9e9', 0.82), [0, 1.81, 0.176]);
    line(g, [[-0.12, 1.84, 0.18], [-0.19, 1.85, 0.14]], '#c6d8db', 0.009);
    line(g, [[0.12, 1.84, 0.18], [0.19, 1.85, 0.14]], '#c6d8db', 0.009);
  }
  // coat lapels / front opening, badge and role cues.
  if (opts.coat) {
    box(g, 0.07, 0.42, 0.025, M.wall, [-0.065, 1.31, 0.205], [0, 0, -0.2]);
    box(g, 0.07, 0.42, 0.025, M.wall, [0.065, 1.31, 0.205], [0, 0, 0.2]);
    box(g, 0.12, 0.12, 0.025, M.cyan, [0.105, 1.42, 0.235]);
  } else {
    box(g, 0.12, 0.12, 0.025, M.white, [0.105, 1.38, 0.215]);
  }
  if (opts.stethoscope) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.12, 1.54, 0.21), new THREE.Vector3(-0.1, 1.27, 0.24), new THREE.Vector3(0, 1.17, 0.25), new THREE.Vector3(0.1, 1.27, 0.24)]);
    addMesh(g, new THREE.TubeGeometry(curve, 20, 0.018, 7), M.darkSteel);
  }
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = group(g, [side * 0.235, 1.5, 0]);
    const upper = cyl(shoulder, 0.073, 0.085, 0.39, coat, [0, -0.2, 0], [0, 0, 0], 12);
    const elbow = group(shoulder, [0, -0.4, 0]);
    addMesh(elbow, new THREE.SphereGeometry(0.075, 10, 8), outfit, [0, 0, 0]);
    cyl(elbow, 0.057, 0.065, 0.37, outfit, [0, -0.19, 0], [0, 0, 0], 12);
    const hand = group(elbow, [0, -0.41, 0]);
    addMesh(hand, new THREE.SphereGeometry(0.064, 12, 10), skin, [0, 0, 0.02]);
    // Small visible fingers and thumb make the articulated hand read as a hand,
    // especially in the source-segregation and operator close-up shots.
    for (let finger = 0; finger < 4; finger++) {
      const fx = (finger - 1.5) * 0.031;
      cyl(hand, 0.014, 0.018, 0.082, skin, [fx, -0.064, 0.028], [0.08, 0, (finger - 1.5) * 0.055], 7);
      addMesh(hand, new THREE.SphereGeometry(0.014, 7, 6), skin, [fx, -0.105, 0.028]);
    }
    cyl(hand, 0.015, 0.02, 0.075, skin, [0.064, -0.006, 0.035], [0.1, 0, 0.72], 7);
    arms.push({ shoulder, elbow, hand });
  }
  const legs = [];
  for (const side of [-1, 1]) {
    const hip = group(g, [side * 0.12, 0.82, 0]);
    cyl(hip, 0.095, 0.105, 0.43, outfit, [0, -0.22, 0], [0, 0, 0], 12);
    const knee = group(hip, [0, -0.44, 0]);
    addMesh(knee, new THREE.SphereGeometry(0.083, 10, 8), outfit);
    cyl(knee, 0.065, 0.075, 0.4, material('neutral', '#34434a', 0.82, 0.02), [0, -0.2, 0], [0, 0, 0], 12);
    box(knee, 0.14, 0.095, 0.27, M.rubber, [0, -0.43, 0.07]);
    legs.push({ hip, knee });
  }
  if (opts.apron) box(g, 0.34, 0.46, 0.035, material('neutral', '#c9d5d3', 0.82), [0, 1.19, 0.23]);
  // Small role-specific task props are parented to the articulated hand so
  // tablets, clipboards and scanners move naturally with the staff animation.
  if (opts.tablet || opts.clipboard || opts.scanner) {
    const prop = group(arms[0].hand, [0.015, -0.08, 0.085]);
    box(prop, opts.clipboard ? 0.17 : 0.19, opts.clipboard ? 0.24 : 0.27, 0.035, M.darkSteel, [0, 0, 0], [0.12, 0, -0.08]);
    box(prop, opts.clipboard ? 0.145 : 0.16, opts.clipboard ? 0.19 : 0.21, 0.012, opts.clipboard ? M.white : M.cyan, [0, 0.005, 0.024], [0.12, 0, -0.08]);
    if (opts.scanner) box(prop, 0.10, 0.075, 0.055, M.amber, [0.12, -0.07, 0.025]);
  }
  g.userData = { arms, legs, head, torso, home: new THREE.Vector3(), role: opts.role || 'staff', activity: opts.activity || 'general', baseY: 0 };
  return g;
}
function posePerson(p, phase, walk = 0, reach = 0, idle = 0) {
  const { arms, legs, head, torso } = p.userData;
  legs[0].hip.rotation.x = Math.sin(phase) * 0.48 * walk;
  legs[1].hip.rotation.x = -Math.sin(phase) * 0.48 * walk;
  legs[0].knee.rotation.x = Math.max(0, Math.sin(phase + 0.6)) * 0.25 * walk;
  legs[1].knee.rotation.x = Math.max(0, -Math.sin(phase + 0.6)) * 0.25 * walk;
  arms[0].shoulder.rotation.x = -Math.sin(phase) * 0.36 * walk - 0.56 * reach;
  arms[1].shoulder.rotation.x = Math.sin(phase) * 0.36 * walk - 1.12 * reach;
  arms[0].shoulder.rotation.z = -0.06 * walk + 0.1 * reach;
  arms[1].shoulder.rotation.z = 0.06 * walk - 0.12 * reach;
  arms[0].elbow.rotation.x = 0.08 + 0.16 * Math.sin(phase + 0.4) - 0.24 * reach;
  arms[1].elbow.rotation.x = -0.2 - 0.68 * reach + 0.08 * Math.sin(phase + 1.1) * walk;
  arms[0].elbow.rotation.z = -0.08 * reach;
  arms[1].elbow.rotation.z = 0.16 * reach;
  torso.rotation.z = Math.sin(phase * 0.5) * 0.045 * walk;
  torso.rotation.x = -0.035 * reach + Math.sin(phase * 2) * 0.012 * walk;
  head.rotation.x = -0.08 * reach + Math.sin(phase * 0.42) * 0.025;
  head.rotation.y = Math.sin(phase * 0.35) * 0.07 + idle * 0.02;
  // Distinct work cycles: care, charting, procedure, monitoring, inspection,
  // scanning, cleaning and material handling. The motion blends out while walking.
  const work = THREE.MathUtils.clamp(Math.max(reach, idle) * 1.6, 0, 1) * (1 - Math.min(1, walk));
  const pulse = Math.sin(phase * 1.45), slowPulse = Math.sin(phase * 0.72);
  const activity = p.userData.activity;
  if (activity === 'clinical-care') {
    arms[0].shoulder.rotation.x += -0.5 * work + pulse * 0.08 * work;
    arms[1].shoulder.rotation.x += -0.72 * work + slowPulse * 0.10 * work;
    arms[0].elbow.rotation.x += -0.42 * work; arms[1].elbow.rotation.x += -0.28 * work;
    head.rotation.x -= 0.14 * work;
  } else if (activity === 'charting' || activity === 'typing') {
    arms[0].shoulder.rotation.x += -0.82 * work; arms[1].shoulder.rotation.x += -0.72 * work;
    arms[0].elbow.rotation.x += -0.5 * work; arms[1].elbow.rotation.x += -0.5 * work;
    arms[1].hand.rotation.x = -0.25 + pulse * 0.16 * work;
    head.rotation.x -= 0.12 * work;
  } else if (activity === 'procedure') {
    arms[0].shoulder.rotation.x += -0.9 * work; arms[1].shoulder.rotation.x += -1.0 * work;
    arms[0].elbow.rotation.x += -0.55 * work; arms[1].elbow.rotation.x += -0.62 * work;
    arms[0].shoulder.rotation.z += -0.18 * work; arms[1].shoulder.rotation.z += 0.18 * work;
    head.rotation.x -= 0.16 * work;
  } else if (activity === 'monitoring' || activity === 'scanning') {
    arms[1].shoulder.rotation.x += -0.9 * work; arms[1].elbow.rotation.x += -0.5 * work;
    arms[1].hand.rotation.x = pulse * 0.24 * work; arms[1].hand.rotation.z = pulse * 0.1 * work;
    head.rotation.x -= 0.08 * work;
  } else if (activity === 'inspection') {
    arms[0].shoulder.rotation.x += -0.68 * work; arms[1].shoulder.rotation.x += -0.98 * work;
    arms[0].elbow.rotation.x += -0.35 * work; arms[1].elbow.rotation.x += -0.42 * work;
    arms[1].hand.rotation.z = pulse * 0.22 * work; head.rotation.x -= 0.13 * work;
  } else if (activity === 'cleaning' || activity === 'handling') {
    arms[0].shoulder.rotation.x += -0.24 * work + pulse * 0.1 * work;
    arms[1].shoulder.rotation.x += -0.44 * work + slowPulse * 0.14 * work;
    arms[0].elbow.rotation.x += -0.22 * work; arms[1].elbow.rotation.x += -0.34 * work;
    torso.rotation.x += 0.07 * work;
  }
  if (p.userData.baseY !== undefined) p.position.y = p.userData.baseY + Math.abs(Math.sin(phase * 2)) * 0.035 * walk;
}
function makeBed(parent, pos, kind = 'ward') {
  const g = group(parent, pos); const frame = M.steel;
  box(g, 1.2, 0.12, 2.3, frame, [0, 0.66, 0]); box(g, 1.12, 0.18, 2.12, M.white, [0, 0.8, 0]);
  box(g, 1.08, 0.12, 1.8, M.tile, [0, 0.95, 0.1]); box(g, 1.08, 0.12, 0.5, M.white, [0, 1.02, -0.72]);
  for (const x of [-0.52, 0.52]) for (const z of [-0.95, 0.95]) cyl(g, 0.035, 0.04, 0.65, frame, [x, 0.34, z]);
  box(g, 1.23, 0.18, 0.12, frame, [0, 0.98, 1.12]);
  box(g, 0.12, 0.18, 1.6, frame, [-0.62, 1.08, 0.05]); box(g, 0.12, 0.18, 1.6, frame, [0.62, 1.08, 0.05]);
  if (kind === 'icu') {
    box(g, 0.55, 0.42, 0.12, M.black, [0.82, 1.38, -0.65]); screen(g, 'ICU MONITOR', 'SpO₂ · ECG · HR', [0.82, 1.4, -0.57], 0.45, 0.28, '#4bc4b5');
  }
  return g;
}
function makeIVStand(parent, pos) {
  const g = group(parent, pos); cyl(g, 0.025, 0.035, 1.8, M.chrome, [0, 0.9, 0]); cyl(g, 0.18, 0.18, 0.07, M.darkSteel, [0, 0.05, 0]);
  box(g, 0.42, 0.32, 0.08, M.glass, [0, 1.54, 0]); box(g, 0.48, 0.045, 0.035, M.white, [0, 1.7, 0]);
  line(g, [[0.03, 1.35, 0], [0.03, 0.75, 0.03], [0.0, 0.22, 0.03]], '#b4c3c6', 0.012); return g;
}
function makeMonitor(parent, pos, label = 'PATIENT MONITOR') {
  const g = group(parent, pos); box(g, 0.58, 0.47, 0.13, M.darkSteel, [0, 0, 0]); screen(g, label, 'ECG · SpO₂ · NIBP', [0, 0.02, 0.075], 0.48, 0.33, '#4cdbb7');
  cyl(g, 0.025, 0.025, 0.56, M.steel, [0, -0.48, 0]); box(g, 0.52, 0.06, 0.38, M.darkSteel, [0, -0.77, 0]); return g;
}

// -----------------------------------------------------------------------------
// Hospital: cutaway shell with multiple departments, beds, clinical assets,
// room-level bins, corridors and a varied team of staff.
// -----------------------------------------------------------------------------
const hospital = group(scene, [-33, 0, -2]);
addZonePad(-33, -2, 16.5, 12.5, '#d7dfde');
box(hospital, 15.5, 0.28, 11.5, M.darkSteel, [0, 0.14, 0]);
box(hospital, 15.2, 0.16, 11.2, M.tile, [0, 0.35, 0]);
box(hospital, 15.5, 0.2, 11.5, M.darkSteel, [0, 3.4, 0]);
box(hospital, 15.2, 0.16, 11.2, M.tile, [0, 3.58, 0]);
// Back and side walls; front remains open for a readable architectural cutaway.
box(hospital, 15.3, 6.3, 0.22, M.wall, [0, 3.25, -5.6]);
box(hospital, 0.22, 6.3, 11.2, M.wall, [-7.65, 3.25, 0]);
box(hospital, 0.22, 6.3, 11.2, M.wall, [7.65, 3.25, 0]);
for (const y of [1.9, 5.0]) {
  for (const x of [-2.55, 2.55]) box(hospital, 0.14, 2.9, 7.6, M.wall, [x, y, -1.45]);
  box(hospital, 15.2, 0.12, 0.18, M.darkSteel, [0, y + 1.4, 0]);
}
// Upper floor open front glass balustrade and blue glazing panels.
for (const x of [-6.3, -3.9, 0, 3.9, 6.3]) {
  box(hospital, 1.7, 1.22, 0.075, M.glass, [x, 4.45, 5.55]);
  box(hospital, 1.75, 0.08, 0.12, M.chrome, [x, 3.82, 5.55]);
}
// Ground floor doors, front pillars and canopy.
for (const x of [-7.1, -2.7, 2.7, 7.1]) box(hospital, 0.22, 3.0, 0.24, M.white, [x, 1.85, 5.55]);
box(hospital, 15.8, 0.25, 1.1, M.blue, [0, 6.55, 5.35]);
box(hospital, 16, 0.16, 1.2, M.darkSteel, [0, 6.39, 5.35]);
// Room-specific details and architecture.
const roomNames = [
  ['WARD A', -5.05, 1.12], ['ICU / HDU', 0, 1.12], ['OPERATION THEATRE', 5.05, 1.12],
  ['DIAGNOSTIC LAB', -5.05, 4.25], ['PHARMACY', 0, 4.25], ['STERILE STORE', 5.05, 4.25]
];
roomNames.forEach(([n, x, y], i) => {
  sign(hospital, n, i < 3 ? 'GROUND FLOOR · CLINICAL CARE' : 'LEVEL 1 · SUPPORT SERVICES', [x, y + 1.15, 4.45], 2.7, 0.52, i === 2 ? '#a44c77' : '#168d9a');
  // doorway frame / room ceiling light
  box(hospital, 0.06, 1.95, 0.12, M.chrome, [x - 1.23, y, 5.47]);
  box(hospital, 0.06, 1.95, 0.12, M.chrome, [x + 1.23, y, 5.47]);
  box(hospital, 2.15, 0.035, 0.06, M.white, [x, y + 1.15, 2.9]);
});
// Ward A: two occupied beds, bedside units and IV stands.
makeBed(hospital, [-5.75, 0, -2.25], 'ward'); makeBed(hospital, [-3.9, 0, -2.25], 'ward');
const patients = [];
function makePatient(parent, pos, skinTone = '#b77e62', gownTone = '#b9d7d5') {
  const patient = group(parent, pos);
  const skin = material('neutral', skinTone, 0.82); const gown = material('neutral', gownTone, 0.88);
  const chest = cyl(patient, 0.22, 0.25, 1.12, gown, [0, 1.08, 0.0], [Math.PI / 2, 0, 0], 16);
  box(patient, 0.58, 0.24, 0.72, M.white, [0, 1.12, 0.25]);
  box(patient, 0.54, 0.08, 0.68, material('neutral', '#b8c7c5', 0.94), [0, 1.27, 0.25]);
  const head = group(patient, [0, 1.12, -0.68]);
  addMesh(head, new THREE.SphereGeometry(0.17, 16, 14), skin);
  addMesh(head, new THREE.SphereGeometry(0.175, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), material('neutral', '#4b4140', 0.94), [0, 0.1, -0.05]);
  for (const side of [-1,1]) {
    cyl(patient, 0.055, 0.06, 0.66, skin, [side * 0.34, 1.06, 0.12], [0, 0, Math.PI / 2], 10);
    addMesh(patient, new THREE.SphereGeometry(0.06, 10, 8), skin, [side * 0.68, 1.06, 0.12]);
  }
  box(patient, 0.12, 0.04, 0.12, M.cyan, [0.18, 1.38, -0.05]);
  patient.userData.patientMotion = { chest, head, phase: patients.length * 1.7 };
  patients.push(patient);
  return patient;
}
makePatient(hospital, [-5.75, 0, -2.25], '#bd8a70', '#cbdedb');
makePatient(hospital, [-3.9, 0, -2.25], '#9e7059', '#b9d1df');
box(hospital, 0.5, 0.76, 0.45, M.white, [-6.95, 0.75, -0.7]); box(hospital, 0.5, 0.76, 0.45, M.white, [-2.85, 0.75, -0.7]);
makeIVStand(hospital, [-6.75, 0, -3.5]); makeIVStand(hospital, [-3.0, 0, -3.6]);
// ICU / HDU and patient monitoring.
makeBed(hospital, [-0.9, 0, -2.1], 'icu'); makeBed(hospital, [0.95, 0, -2.1], 'icu');
makePatient(hospital, [-0.9, 0, -2.1], '#d3a180', '#d5e0e5'); makePatient(hospital, [0.95, 0, -2.1], '#a9755b', '#cbd9e7');
makeMonitor(hospital, [-1.6, 1.55, -3.7]); makeMonitor(hospital, [1.25, 1.55, -3.7]);
// Operation theatre: table, surgical lamp, instrument trolley and cabinets.
box(hospital, 1.45, 0.22, 2.25, M.chrome, [5.0, 0.98, -2.0]); box(hospital, 1.15, 0.18, 1.85, M.white, [5.0, 1.18, -2.0]);
cyl(hospital, 0.11, 0.12, 1.7, M.steel, [5.0, 0.75, -2.0]); box(hospital, 0.24, 0.08, 1.0, M.darkSteel, [3.75, 0.65, -2.0]);
cyl(hospital, 0.82, 0.82, 0.09, M.white, [5.0, 2.85, -1.8]);
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; addMesh(hospital, new THREE.SphereGeometry(0.07, 8, 6), M.amber, [5 + Math.cos(a) * 0.55, 2.78, -1.8 + Math.sin(a) * 0.55]); }
box(hospital, 0.8, 1.5, 0.7, M.white, [6.6, 0.8, -3.9]);
// Diagnostic lab, pharmacy and sterile store on level one.
for (let x of [-5.0, -0.1, 4.9]) {
  box(hospital, 2.0, 0.14, 0.72, M.white, [x, 4.0, -2.5]);
  box(hospital, 2.05, 0.72, 0.08, M.darkSteel, [x, 3.58, -2.85]);
  for (let i = 0; i < 4; i++) cyl(hospital, 0.06, 0.06, 0.22, i % 2 ? M.cyan : M.amber, [x - 0.65 + i * 0.42, 4.25, -2.55]);
  box(hospital, 1.55, 0.65, 0.48, M.white, [x, 4.85, -4.45]);
}
// Clinical utility pipes, service corridor trolley, wall panels and fire safety.
line(hospital, [[-7.5, 2.72, -4.9], [-3.5, 2.72, -4.9], [1.5, 2.72, -4.9], [7.2, 2.72, -4.9]], '#5cabb6', 0.035);
for (const x of [-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2]) box(hospital, 0.5, 0.08, 0.45, M.white, [x, 6.25, 3.7]);
// Room waste bins. Each room receives stream-specific, lidded containers.
const hospitalBins = [];
[[-6.9, 0.5, 2.7, M.green, 'CLEAN'], [-2.9, 0.5, 2.7, M.red, 'BMW'], [1.2, 0.5, 2.7, M.red, 'BMW'], [6.8, 0.5, 2.7, M.green, 'CLEAN'], [-5.9, 3.75, 2.7, M.green, 'CLEAN'], [1.7, 3.75, 2.7, M.yellow, 'OTHER']].forEach(([x, y, z, col, label]) => {
  const b = makeBin(hospital, [x, y, z], col, label, 0.52); hospitalBins.push(b);
});
// Exterior hospital signage and medical cross.
sign(hospital, 'TERTIARY CARE HOSPITAL', 'MULTI-DEPARTMENT CLINICAL CAMPUS', [0, 7.25, 5.45], 6.8, 0.9, '#168a9d');
box(hospital, 0.32, 1.2, 0.14, M.red, [7.0, 6.1, 5.65]); box(hospital, 1.1, 0.32, 0.14, M.red, [7.0, 6.1, 5.65]);
// Occupants and staff across different departments.
const hospitalPeople = [];
const hospitalRoleRoutes = {
  physician: [[-37.8,-1.4],[-37.9,-2.75],[-36.25,-2.95],[-35.9,-1.2]],
  nurse: [[-35.9,-2.2],[-35.0,-0.75],[-37.35,-0.85],[-37.15,-2.8]],
  surgeon: [[-28.7,-2.05],[-27.55,-3.15],[-26.35,-2.15],[-27.2,-0.95]],
  anaesthesia: [[-27.1,-2.75],[-28.25,-1.25],[-26.55,-0.85],[-26.1,-2.5]],
  'lab technologist': [[-38.7,-2.65],[-37.65,-3.2],[-36.95,-2.35],[-38.25,-1.7]],
  pharmacist: [[-32.3,-2.4],[-33.05,-3.0],[-31.45,-3.0],[-31.15,-1.8]],
  'environmental services': [[-34.9,1.0],[-33.65,0.75],[-32.8,1.65],[-34.05,2.6]],
  'ward assistant': [[-26.2,0.4],[-26.55,-0.55],[-27.15,0.5],[-26.0,1.5]],
  'ward attendant': [[-33.1,0.2],[-32.3,-0.1],[-33.0,-1.2],[-33.7,-0.5]],
  'icu nurse': [[-32.0,-2.3],[-31.2,-3.1],[-31.2,-1.8],[-32.1,-1.4]],
  'ot nurse': [[-27.0,0.1],[-26.1,-0.5],[-26.3,-1.7],[-27.2,-1.0]],
  'sample courier': [[-37.8,0.2],[-36.9,-0.3],[-36.8,0.8],[-37.7,1.0]],
  'sterile store officer': [[-28.2,0.2],[-27.2,-0.4],[-27.1,0.8],[-28.1,1.0]],
  'reception coordinator': [[-25.8,1.3],[-25.0,0.6],[-25.6,-0.1],[-26.4,0.4]]
};
function addHospPerson(opts, pos, rot = 0, floorY = 0) {
  const p = makePerson(opts); const y = (pos[1] < 1 ? 0.43 : 3.62) + floorY;
  p.position.set(-33 + pos[0], y, -2 + pos[2]); p.rotation.y = rot; p.userData.baseY = y;
  const route2D = hospitalRoleRoutes[opts.role] || [[p.position.x,p.position.z],[p.position.x+0.6,p.position.z+0.35],[p.position.x-0.35,p.position.z+0.55]];
  const route = route2D.map(([x,z]) => new THREE.Vector3(x,y,z));
  hospitalPeople.push({ p, phase: Math.random() * 4.5, route, walkDuration: 3.1, workDuration: 1.65, workBias: Math.random() });
  return p;
}
addHospPerson({ outfit: '#167f9c', coat: true, cap: true, mask: true, stethoscope: true, tablet: true, role: 'physician', activity: 'charting' }, [-4.8, 0, 0.6], Math.PI);
addHospPerson({ outfit: '#2b9b9a', cap: true, mask: true, clipboard: true, role: 'nurse', activity: 'clinical-care' }, [-2.9, 0, -0.2], Math.PI * 0.8);
addHospPerson({ outfit: '#2774a5', coat: true, cap: true, mask: true, role: 'surgeon', activity: 'procedure' }, [4.3, 0, -0.05], Math.PI);
addHospPerson({ outfit: '#147f80', cap: true, mask: true, tablet: true, role: 'anaesthesia', activity: 'monitoring' }, [5.9, 0, -0.75], Math.PI * 0.8);
addHospPerson({ outfit: '#e9e9e2', coat: true, clipboard: true, role: 'lab technologist', activity: 'inspection' }, [-5.7, 3.75, -0.65], Math.PI);
addHospPerson({ outfit: '#237c9d', coat: true, tablet: true, role: 'pharmacist', activity: 'scanning' }, [0.7, 3.75, -0.4], Math.PI);
addHospPerson({ outfit: '#8a7653', apron: true, role: 'environmental services', activity: 'cleaning' }, [-1.9, 0, 3.0], Math.PI * 0.85);
addHospPerson({ outfit: '#247c69', cap: true, role: 'ward assistant', activity: 'handling' }, [6.8, 0, 2.4], Math.PI * 1.1);
addHospPerson({ outfit: '#2d9991', cap: true, mask: true, clipboard: true, role: 'ward attendant', activity: 'clinical-care' }, [-0.1, 0, 2.2], Math.PI);
addHospPerson({ outfit: '#2784a0', cap: true, mask: true, tablet: true, role: 'icu nurse', activity: 'monitoring' }, [1.0, 0, -0.3], Math.PI * 0.8);
addHospPerson({ outfit: '#2b6f93', cap: true, mask: true, role: 'ot nurse', activity: 'procedure' }, [6.0, 0, 2.0], Math.PI);
addHospPerson({ outfit: '#e8e9e3', coat: true, tablet: true, role: 'sample courier', activity: 'handling' }, [-4.8, 3.75, 2.2], Math.PI * 0.8);
addHospPerson({ outfit: '#d5e0df', coat: true, clipboard: true, role: 'sterile store officer', activity: 'inspection' }, [4.8, 3.75, 2.2], Math.PI);
addHospPerson({ outfit: '#376e82', role: 'reception coordinator', activity: 'typing' }, [7.2, 0, 3.3], Math.PI * 0.7);
// A patient trolley and a service cart in the front corridor.
const gurney = group(hospital, [-0.6, 0, 3.6]); box(gurney, 0.8, 0.13, 1.8, M.steel, [0, 0.6, 0]); box(gurney, 0.72, 0.13, 1.6, M.white, [0, 0.72, 0]);
for (const x of [-0.32, 0.32]) for (const z of [-0.72, 0.72]) cyl(gurney, 0.09, 0.09, 0.08, M.rubber, [x, 0.13, z], [Math.PI / 2, 0, 0]);

// -----------------------------------------------------------------------------
// Smart bins: tapered wheeled body, hinged circular lid, IR sensor, foot pedal,
// fill sensor and readable stream label. Lid opens for each individual throw.
// -----------------------------------------------------------------------------
function makeBin(parent, pos, streamMat, label, scale = 1) {
  const g = group(parent, pos); g.scale.setScalar(scale);
  // Slightly tapered shell with a dark inner cavity and robust bottom plinth.
  addMesh(g, new THREE.CylinderGeometry(0.5, 0.39, 1.18, 22, 1, true), streamMat, [0, 0.72, 0]);
  cyl(g, 0.39, 0.39, 0.08, M.darkSteel, [0, 0.13, 0]);
  cyl(g, 0.42, 0.42, 0.045, M.black, [0, 1.32, 0]);
  torus(g, 0.43, 0.035, M.chrome, [0, 1.34, 0]);
  // Lid pivots at the back edge; top disc swings away from the opening.
  const lidPivot = group(g, [0, 1.35, -0.38]);
  cyl(lidPivot, 0.49, 0.49, 0.09, M.darkSteel, [0, 0, 0.39]);
  cyl(lidPivot, 0.39, 0.39, 0.025, streamMat, [0, 0.055, 0.39]);
  box(g, 0.16, 0.08, 0.12, M.chrome, [0, 1.36, -0.43]);
  box(g, 0.32, 0.09, 0.22, M.darkSteel, [0, 0.16, 0.55]);
  box(g, 0.12, 0.12, 0.09, M.chrome, [0, 0.29, 0.64]);
  // Wheels and side axles.
  for (const side of [-1, 1]) {
    const w = cyl(g, 0.12, 0.12, 0.11, M.rubber, [side * 0.39, 0.14, -0.2], [Math.PI / 2, 0, 0], 14);
    torus(g, 0.076, 0.014, M.chrome, [side * 0.39, 0.14, -0.2], [Math.PI / 2, 0, 0]);
  }
  const sensor = addMesh(g, new THREE.SphereGeometry(0.075, 12, 10), M.cyan, [0.28, 1.46, 0.1]);
  const ir = addMesh(g, new THREE.SphereGeometry(0.055, 12, 8), M.purple, [-0.24, 1.44, 0.12]);
  const labelMesh = labelPlane(g, label, '#17343a', [0, 0.82, 0.48], 0.64, 0.23);
  const lid = { g, lidPivot, sensor, ir, open: 0, target: 0, fill: 0, stream: labelMesh };
  // Small QR / foot-pedal details.
  box(g, 0.12, 0.15, 0.025, M.white, [0.31, 0.56, 0.49]);
  labelPlane(g, 'QR', '#182d32', [0.31, 0.56, 0.51], 0.09, 0.09);
  return lid;
}
const sourceBins = [
  makeBin(scene, [-20.1, 0, 3.0], M.green, 'CLEAN PP / HDPE'),
  makeBin(scene, [-18.25, 0, 3.0], M.red, 'RED BMW STREAM'),
  makeBin(scene, [-16.4, 0, 3.0], M.yellow, 'OTHER / REVIEW')
];
const sourceActors = [];
function makeWasteObject(kind, colorMat) {
  const g = group(scene);
  if (kind === 'bottle') {
    cyl(g, 0.12, 0.13, 0.34, colorMat, [0, 0, 0], [0, 0, 0], 16); cyl(g, 0.055, 0.065, 0.13, colorMat, [0, 0.22, 0], [0, 0, 0], 12); cyl(g, 0.062, 0.062, 0.045, M.cyan, [0, 0.31, 0], [0, 0, 0], 12); box(g, 0.2, 0.09, 0.012, M.white, [0, 0, 0.128]);
  } else if (kind === 'ivbag') {
    box(g, 0.24, 0.3, 0.075, colorMat); box(g, 0.05, 0.08, 0.09, M.white, [0, 0.11, 0.025]); line(g, [[0, -0.15, 0], [0.04, -0.28, 0.02], [0.01, -0.39, 0.02]], '#cfe3e6', 0.016);
  } else if (kind === 'tubing') {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.16, -0.04, 0), new THREE.Vector3(-0.07, 0.12, 0), new THREE.Vector3(0.08, -0.1, 0), new THREE.Vector3(0.17, 0.08, 0.02)]);
    addMesh(g, new THREE.TubeGeometry(c, 30, 0.028, 9, false), colorMat);
  } else {
    box(g, 0.29, 0.12, 0.24, colorMat); box(g, 0.23, 0.035, 0.18, M.white, [0, 0.075, 0]);
  }
  g.visible = false; return g;
}
const tosses = [
  { start: [-25.9, 0, 4.8], bin: 0, kind: 'bottle', mat: M.green, offset: 0.2 },
  { start: [-24.7, 0, 5.2], bin: 1, kind: 'ivbag', mat: M.red, offset: 2.8 },
  { start: [-23.3, 0, 4.8], bin: 0, kind: 'wrap', mat: M.green, offset: 5.1 },
  { start: [-22.7, 0, 5.8], bin: 2, kind: 'tubing', mat: M.yellow, offset: 7.4 },
  { start: [-26.6, 0, 5.7], bin: 1, kind: 'ivbag', mat: M.red, offset: 9.6 }
];
function registerDisposalActor(config, targetBin, approach, binArray) {
  const p = makePerson(config.person || { outfit: '#247fa0', cap: true, mask: true, role: 'clinical staff' });
  p.position.set(...config.start); p.userData.baseY = config.start[1];
  const waste = makeWasteObject(config.kind, config.mat);
  waste.scale.setScalar(0.58); waste.position.set(0, -0.05, 0.13); waste.visible = true; p.userData.arms[1].hand.add(waste);
  const flight = makeWasteObject(config.kind, config.mat); flight.scale.setScalar(0.68);
  const actor = {
    person: p, held: waste, flight, bin: targetBin, bins: binArray,
    home: new THREE.Vector3(...config.start), approach: new THREE.Vector3(...approach),
    offset: config.offset || 0, cycle: config.cycle || 12.5
  };
  actor.bins = binArray;
  return actor;
}
tosses.forEach((a, i) => {
  const approach = [-19.9 + a.bin * 1.85, 0, 3.9];
  sourceActors.push(registerDisposalActor({
    ...a, person: { outfit: ['#247fa0','#2c9a8b','#e9ece7','#287ba0','#7e8a8c'][i], coat: i === 2, mask: i !== 3, cap: i === 1 || i === 3, skin: ['#bd866a','#9b674e','#d8a27f','#ad785c','#c88c70'][i], role: 'clinical / EVS staff' }
  }, a.bin, approach, sourceBins));
});
// Real point-of-generation bin use inside the hospital: staff walk to the room
// station, trigger its proximity lid, drop the item, and return to their task.
const hospitalTossActors = [
  registerDisposalActor({ start: [-38.2,0.43,-3.65], bin:0, kind:'wrap', mat:M.green, offset:0.0, person:{outfit:'#2387a0',coat:true,mask:true,role:'ward nurse'} }, 0, [-39.1,0.43,0.15], hospitalBins),
  registerDisposalActor({ start: [-34.9,0.43,-3.4], bin:1, kind:'ivbag', mat:M.red, offset:2.5, person:{outfit:'#2a8a82',cap:true,mask:true,role:'clinical nurse'} }, 1, [-35.7,0.43,0.15], hospitalBins),
  registerDisposalActor({ start: [-28.7,0.43,-3.4], bin:2, kind:'tubing', mat:M.red, offset:5.0, person:{outfit:'#287ba0',coat:true,cap:true,mask:true,role:'OT technician'} }, 2, [-31.6,0.43,0.15], hospitalBins),
  registerDisposalActor({ start: [-38.1,3.62,-3.7], bin:4, kind:'wrap', mat:M.green, offset:7.5, person:{outfit:'#e8ece7',coat:true,role:'laboratory technologist'} }, 4, [-38.8,3.62,0.15], hospitalBins),
  registerDisposalActor({ start: [-32.4,3.62,-3.6], bin:5, kind:'wrap', mat:M.yellow, offset:10.0, person:{outfit:'#247d9b',coat:true,role:'pharmacy staff'} }, 5, [-31.4,3.62,0.15], hospitalBins)
];
// Consolidated, sealed internal waste holding bay and colour-coded carts.
const holding = group(scene, [-13.6, 0, 1.8]);
box(holding, 5.5, 0.18, 4.6, M.darkSteel, [0, 0.12, 0]); box(holding, 5.35, 0.1, 4.45, M.tile, [0, 0.24, 0]);
sign(holding, 'SEALED WASTE HOLDING BAY', 'SEPARATE CUSTODY · LOCKED LIDS', [0, 2.85, 2.2], 4.6, 0.66, '#168d62');
function makeHoldContainer(parent, pos, col, title) {
  const g = group(parent, pos); box(g, 1.25, 1.55, 1.1, col, [0, 0.85, 0]); box(g, 1.35, 0.13, 1.18, M.darkSteel, [0, 1.68, 0]);
  box(g, 1.1, 0.1, 0.06, M.chrome, [0, 1.75, 0.58]); labelPlane(g, title, '#17343a', [0, 0.94, 0.57], 0.85, 0.2);
  for (const x of [-0.45, 0.45]) cyl(g, 0.13, 0.13, 0.08, M.rubber, [x, 0.12, 0.46], [Math.PI / 2, 0, 0]); return g;
}
makeHoldContainer(holding, [-1.55, 0, -0.6], M.green, 'CLEAN');
makeHoldContainer(holding, [0, 0, -0.6], M.red, 'BMW');
makeHoldContainer(holding, [1.55, 0, -0.6], M.yellow, 'OTHER');
const evsWorker = makePerson({ outfit: '#6c7b62', apron: true, mask: true, role: 'environmental services', activity: 'handling' }); evsWorker.position.set(-15.7, 0, 1.1); evsWorker.rotation.y = Math.PI / 2;
const serviceCart = group(scene, [-15.1, 0, 0.4]); box(serviceCart, 1.0, 0.72, 0.85, M.steel, [0, 0.72, 0]); box(serviceCart, 0.9, 0.09, 0.75, M.red, [0, 1.13, 0]);
const serviceCartWheels = [];
for (const x of [-0.37, 0.37]) for (const z of [-0.3, 0.3]) serviceCartWheels.push(cyl(serviceCart, 0.08, 0.08, 0.07, M.rubber, [x, 0.15, z], [Math.PI / 2, 0, 0]));
line(serviceCart, [[-0.44, 1.22, -0.25], [-0.58, 1.46, -0.25], [-0.58, 1.46, 0.25], [-0.44, 1.22, 0.25]], '#829399', 0.035);

// -----------------------------------------------------------------------------
// QR / RFID traceability portal, weighbridge, AI dispatch console and trucks.
// -----------------------------------------------------------------------------
const traceZone = group(scene, [-8.0, 0, 4.6]); addZonePad(-8, 4.6, 10.5, 8.2, '#c8d3d5');
box(traceZone, 5.4, 0.18, 5.1, M.darkSteel, [0, 0.16, 0]); box(traceZone, 5.1, 0.12, 4.8, M.steel, [0, 0.3, 0]);
// Scanner portal aligned across the two independent truck lanes.
for (const z of [-2.7, 2.7]) box(traceZone, 0.42, 4.2, 0.42, M.darkSteel, [-0.15, 2.1, z]);
box(traceZone, 0.55, 0.42, 6.0, M.cyan, [-0.15, 4.2, 0]);
for (const z of [-2.7, 2.7]) {
  box(traceZone, 0.07, 3.2, 0.08, M.purple, [-0.42, 2.35, z > 0 ? 2.3 : -2.3]);
  const led = new THREE.PointLight('#3be3d8', 0.8, 4); led.position.set(-0.1, 4.15, z); traceZone.add(led);
}
sign(traceZone, 'QR / RFID TRACEABILITY PORTAL', 'WEIGH · IDENTIFY · VALIDATE · DISPATCH', [0, 5.15, 0], 5.8, 0.85, '#20aeb9');
const dispatchDesk = group(traceZone, [3.7, 0, -1.1]); box(dispatchDesk, 1.45, 1.05, 0.9, M.darkSteel, [0, 0.65, 0]); screen(dispatchDesk, 'AI DISPATCH', 'FLEET · ROUTE · FILL', [0, 1.4, 0.48], 1.2, 0.75, '#9a6ad0');
const dispatchPerson = makePerson({ outfit: '#d8e5e3', coat: true, role: 'logistics coordinator' }); dispatchPerson.position.set(-4.0, 0, 2.1); dispatchPerson.rotation.y = -Math.PI / 2;
dispatchPerson.userData.baseY = 0;
const stationRoutes = [];
function registerTaskRoute(person, points, offset = 0, walkDuration = 2.9, workDuration = 2.0, activeAfter = 0) {
  const route = points.map(([x,y,z]) => new THREE.Vector3(x,y,z));
  const role = (person.userData.role || '').toLowerCase();
  if (person.userData.activity === 'general') {
    person.userData.activity = /review|qc|scientist|quality|technician/.test(role) ? 'inspection'
      : /dispatch|coordinator|planner/.test(role) ? 'typing'
      : /operator|engineer|handling/.test(role) ? 'handling' : 'monitoring';
  }
  stationRoutes.push({ p: person, route, phase: offset, walkDuration, workDuration, workBias: 0.5, startTime: activeAfter });
}
registerTaskRoute(dispatchPerson, [[-4.0,0,2.1],[-3.7,0,3.0],[-2.7,0,2.5],[-3.4,0,1.9]], 1.1, 2.5, 2.1);
// After completing their source-disposal demonstration, the same people resume
// normal ward / logistics duties rather than freezing at their bins.
hospitalTossActors.forEach((actor, i) => {
  const h = actor.home; const lateral = i % 2 ? 0.85 : -0.85;
  actor.person.userData.activity = 'handling';
  registerTaskRoute(actor.person, [
    [h.x,h.y,h.z], [h.x + lateral,h.y,h.z + 1.15],
    [h.x + lateral * 1.4,h.y,h.z + 2.0], [h.x - lateral * 0.35,h.y,h.z + 1.25]
  ], 0.7 + i * 1.1, 2.7, 2.4, 40);
});
sourceActors.forEach((actor, i) => {
  const h = actor.home; actor.person.userData.activity = 'handling';
  registerTaskRoute(actor.person, [
    [h.x,h.y,h.z], [h.x + 1.4,h.y,h.z - 0.9],
    [h.x + 2.3,h.y,h.z + 0.1], [h.x + 0.8,h.y,h.z + 1.0]
  ], 2.2 + i * 1.4, 2.8, 2.3, 40);
});
function makeTruck(col, accent, label) {
  const g = group(scene);
  const wheels = [];
  box(g, 6.0, 0.26, 1.95, M.darkSteel, [-0.15, 0.66, 0]);
  box(g, 3.95, 2.3, 1.86, M.white, [-1.05, 1.96, 0]);
  box(g, 3.97, 0.34, 1.9, accent, [-1.05, 1.22, 0]);
  box(g, 0.16, 1.85, 1.8, M.darkSteel, [-3.03, 1.9, 0]);
  box(g, 0.14, 1.85, 1.8, M.darkSteel, [0.95, 1.9, 0]);
  box(g, 1.9, 1.98, 1.82, col, [1.95, 1.78, 0]);
  box(g, 0.1, 0.74, 1.55, M.glass, [2.92, 2.0, 0]);
  box(g, 0.1, 0.38, 0.9, M.glass, [1.98, 2.68, 0.48]);
  box(g, 2.02, 0.16, 1.94, M.darkSteel, [1.9, 0.78, 0]);
  box(g, 0.28, 0.22, 1.92, M.chrome, [2.92, 1.02, 0]);
  // A seated, articulated fleet driver is visible through the cab glazing.
  box(g, 0.58, 0.16, 0.66, M.darkSteel, [1.68, 0.72, 0]);
  const steeringWheel = torus(g, 0.25, 0.035, M.darkSteel, [2.42, 1.48, 0], [0, Math.PI / 2, 0]);
  const driver = makePerson({ outfit: '#293d49', cap: true, role: 'fleet driver', activity: 'handling', skin: '#b77e62' }, g);
  driver.position.set(1.78, 0.11, 0); driver.rotation.y = Math.PI / 2; driver.scale.setScalar(0.76); driver.userData.baseY = 0.11;
  for (const z of [-0.99, 0.99]) {
    for (const x of [-2.35, -0.45, 1.95]) {
      const w = cyl(g, 0.46, 0.46, 0.2, M.rubber, [x, 0.46, z], [Math.PI / 2, 0, 0], 20); torus(g, 0.27, 0.065, M.chrome, [x, 0.46, z > 0 ? z + 0.11 : z - 0.11], [Math.PI / 2, 0, 0]); wheels.push(w);
    }
  }
  // mirrors, headlights, indicators, front grille and side batch placard.
  box(g, 0.08, 0.3, 0.17, M.darkSteel, [2.65, 2.06, 1.0]); box(g, 0.08, 0.3, 0.17, M.darkSteel, [2.65, 2.06, -1.0]);
  box(g, 0.08, 0.28, 0.38, M.white, [2.99, 1.38, 0.58]); box(g, 0.08, 0.28, 0.38, M.white, [2.99, 1.38, -0.58]);
  box(g, 0.04, 0.4, 0.9, M.black, [3.01, 1.75, 0]);
  labelPlane(g, label, '#1b3036', [-1.0, 2.0, 0.94], 2.3, 0.42);
  const beacon = addMesh(g, new THREE.CylinderGeometry(0.13, 0.13, 0.18, 16), M.amber, [2.1, 2.82, 0]);
  g.userData = { wheels, beacon, driver, steeringWheel }; return g;
}
const cleanTruck = makeTruck(M.green, M.cyan, 'CLEAN RECOVERABLES · QR VERIFIED'); cleanTruck.position.set(-16, 0, 2.35);
const redTruck = makeTruck(M.white, M.red, 'SEALED BMW LOAD · RFID VERIFIED'); redTruck.position.set(-16, 0, 7.25);
// Loading dock, bollards, route labels and custody information kiosk.
for (let z of [0.4, 4.3, 5.35, 9.3]) cyl(scene, 0.13, 0.13, 0.85, M.yellow, [-13.2, 0.42, z]);
const traceKiosk = group(scene, [-4.25, 0, 0.5]); box(traceKiosk, 0.95, 1.4, 0.7, M.darkSteel, [0, 0.7, 0]); screen(traceKiosk, 'BATCH LEDGER', '48.6 kg · OT-02', [0, 1.3, 0.37], 0.8, 0.62, '#20b6c8');

// -----------------------------------------------------------------------------
// Biomedical decontamination cell: sealed red load, autoclave shell, door,
// interlocks, valves, steam line, temperature / pressure displays.
// -----------------------------------------------------------------------------
addZonePad(1, -2.3, 10.8, 9.6, '#d1d8d7');
const auto = group(scene, [1, 0, -2.6]);
box(auto, 5.5, 0.36, 2.9, M.darkSteel, [0, 0.2, 0]);
// Chamber barrel axis X.
cyl(auto, 1.24, 1.24, 4.55, M.steel, [0, 1.75, 0], [0, 0, Math.PI / 2], 36);
for (const x of [-2.3, -1.55, -0.78, 0, 0.78, 1.55, 2.3]) torus(auto, 1.22, 0.055, M.darkSteel, [x, 1.75, 0], [0, Math.PI / 2, 0]);
// Interlocked front door on a vertical hinge: it only swings during the
// sealed loading / validated release windows of the process timeline.
const autoDoor = group(auto, [-2.42, 1.75, 0]);
cyl(autoDoor, 1.08, 1.08, 0.18, M.darkSteel, [0, 0, 0], [0, 0, Math.PI / 2], 36);
torus(autoDoor, 1.13, 0.095, M.red, [0, 0, 0.06], [0, Math.PI / 2, 0]);
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cyl(autoDoor, 0.035, 0.035, 0.26, M.chrome, [-0.08, Math.sin(a) * 0.78, Math.cos(a) * 0.78], [0, 0, Math.PI / 2]); }
// Steam / condensate piping and gauge stack.
line(auto, [[-1.4, 2.9, -0.8], [-1.4, 3.6, -0.8], [0.4, 3.6, -0.8], [0.4, 2.9, -0.8]], '#8c9da2', 0.09);
line(auto, [[1.2, 2.8, 0.75], [1.2, 3.35, 0.75], [2.3, 3.35, 0.75]], '#b5c2c3', 0.06);
for (const x of [-1.55, 0, 1.55]) box(auto, 0.12, 0.28, 0.35, M.steelHot, [x, 0.42, 0]);
const gauge = group(auto, [1.9, 2.68, 0.8]); cyl(gauge, 0.26, 0.26, 0.13, M.darkSteel, [0, 0, 0], [Math.PI / 2, 0, 0]); torus(gauge, 0.205, 0.022, M.chrome, [0, 0, 0.08]);
box(gauge, 0.025, 0.2, 0.025, M.red, [0, 0.02, 0.1], [0, 0, -0.4]);
screen(auto, 'CYCLE VALIDATION', '134°C · 2.2 BAR · HOLD', [2.5, 2.45, 0.9], 1.45, 0.8, '#28b6c1');
sign(auto, 'CONTROLLED DECONTAMINATION', 'SEALED LOAD · VALIDATION INTERLOCK', [0, 4.35, 0], 5.4, 0.75, '#b52d3d');
// Sealed trolley moving on rails into / out of the chamber.
const sealedCart = group(auto, [-3.4, 0, 0]); box(sealedCart, 1.05, 1.05, 1.0, M.red, [0, 0.88, 0]); box(sealedCart, 1.12, 0.1, 1.07, M.darkSteel, [0, 1.46, 0]);
labelPlane(sealedCart, 'SEALED BMW', '#481a21', [0, 0.95, 0.54], 0.82, 0.22);
for (const x of [-0.38, 0.38]) cyl(sealedCart, 0.12, 0.12, 0.08, M.rubber, [x, 0.15, 0.5], [Math.PI / 2, 0, 0]);
box(auto, 5.6, 0.08, 0.12, M.steel, [0, 0.13, 0.85]);
// Sterile release trolley after the validation pass.
const releaseCart = group(auto, [3.3, 0, -0.4]); box(releaseCart, 1.05, 0.98, 0.96, M.green, [0, 0.82, 0]); box(releaseCart, 1.14, 0.12, 1.04, M.darkSteel, [0, 1.4, 0]);
labelPlane(releaseCart, 'PASS / RELEASE', '#174b3c', [0, 0.9, 0.5], 0.9, 0.2);

// -----------------------------------------------------------------------------
// AI/CNN line: guarded conveyor, rollers, singularised medical plastic objects,
// vision hood, camera / light bar, operator review desk and confidence display.
// -----------------------------------------------------------------------------
const lineZ = -3.0, beltY = 1.08;
addZonePad(9.5, -2.7, 18.4, 7.8, '#cbd3d2');
const belt = group(scene);
box(belt, 17.5, 0.22, 1.65, M.black, [10.1, beltY, lineZ]);
box(belt, 17.6, 0.22, 0.1, M.steel, [10.1, beltY + 0.14, lineZ + 0.86]);
box(belt, 17.6, 0.22, 0.1, M.steel, [10.1, beltY + 0.14, lineZ - 0.86]);
const rollers = [];
for (let x = 1.8; x < 18.8; x += 0.65) {
  const r = cyl(belt, 0.095, 0.095, 1.55, M.chrome, [x, beltY - 0.01, lineZ], [Math.PI / 2, 0, 0], 12); rollers.push(r);
  box(belt, 0.12, 0.83, 0.12, M.darkSteel, [x, 0.45, lineZ + 0.64]); box(belt, 0.12, 0.83, 0.12, M.darkSteel, [x, 0.45, lineZ - 0.64]);
}
for (let x = 2.6; x < 19; x += 1.3) box(belt, 0.22, 0.025, 1.25, M.steel, [x, beltY + 0.12, lineZ]);
// Vision gantry with RGB camera, soft light arrays and a glass inspection tunnel.
const vision = group(scene, [7.4, 0, lineZ]);
for (const z of [-1.0, 1.0]) box(vision, 0.15, 2.8, 0.15, M.darkSteel, [0, 2.05, z]);
box(vision, 1.5, 0.22, 2.15, M.darkSteel, [0, 3.45, 0]);
box(vision, 1.3, 0.12, 1.8, M.glass, [0, 2.55, 0]);
cyl(vision, 0.25, 0.25, 0.28, M.purple, [0, 3.14, 0], [Math.PI / 2, 0, 0]);
for (const z of [-0.72, 0.72]) box(vision, 0.12, 0.14, 1.55, M.white, [0.52, 2.9, z]);
const visionScreen = screen(vision, 'CNN VISION', 'HDPE · 96.4% CONF.', [0, 4.2, 0.2], 1.55, 0.8, '#9565c2');
sign(vision, 'AI / CNN INSPECTION', 'OBJECT DETECTION · CONFIDENCE GATE', [0, 5.25, 0], 4.8, 0.68, '#7951af');
// Human-in-the-loop review workstation.
const reviewDesk = group(scene, [8.1, 0, 0.4]); box(reviewDesk, 1.65, 0.9, 0.9, M.steel, [0, 0.8, 0]); box(reviewDesk, 1.45, 0.09, 0.8, M.white, [0, 1.28, 0]);
screen(reviewDesk, 'HUMAN REVIEW', 'LOW CONFIDENCE QUEUE', [0, 1.85, 0.45], 1.25, 0.72, '#e2a63b');
const reviewer = makePerson({ outfit: '#f1f2ed', coat: true, role: 'AI quality reviewer', skin: '#b77b5f' }); reviewer.position.set(8.1, 0, 1.85); reviewer.rotation.y = Math.PI;
reviewer.userData.baseY = 0;
registerTaskRoute(reviewer, [[8.1,0,1.85],[7.4,0,1.2],[8.65,0,0.8],[8.1,0,1.85]], 2.4, 2.5, 2.2);
// NIR optics gantry / spectrometer.
const nir = group(scene, [14.2, 0, lineZ]);
for (const z of [-0.96, 0.96]) box(nir, 0.14, 2.95, 0.14, M.darkSteel, [0, 1.9, z]);
box(nir, 1.15, 0.22, 2.0, M.steel, [0, 3.42, 0]);
box(nir, 0.55, 0.44, 0.72, M.purple, [0, 3.08, 0]);
const scanBar = box(nir, 0.06, 1.65, 1.5, M.cyan, [0.05, 1.85, 0]); scanBar.material.transparent = true; scanBar.material.opacity = 0.22;
sign(nir, 'NIR RESIN VERIFICATION', 'SPECTRAL ID · POLYMER CONFIRMATION', [0, 4.9, 0], 4.5, 0.65, '#1f9eae');
// Six-axis articulated industrial sorting robot.
function createRobot(parent, pos) {
  const root = group(parent, pos); cyl(root, 0.58, 0.65, 0.42, M.darkSteel, [0, 0.22, 0]); cyl(root, 0.4, 0.45, 0.42, M.steel, [0, 0.64, 0]);
  const shoulder = group(root, [0, 0.86, 0]); cyl(shoulder, 0.36, 0.38, 0.58, M.amber, [0, 0.2, 0]);
  box(shoulder, 0.38, 1.38, 0.38, M.amber, [0, 0.95, 0]);
  const elbow = group(shoulder, [0, 1.55, 0]); cyl(elbow, 0.28, 0.3, 0.48, M.darkSteel, [0, 0, 0], [0, 0, Math.PI / 2]);
  box(elbow, 0.28, 1.12, 0.28, M.white, [0.0, 0.55, 0.32], [0.45, 0, 0]);
  const wrist = group(elbow, [0, 0.85, 0.72]); cyl(wrist, 0.2, 0.22, 0.32, M.darkSteel, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const gripper = group(wrist, [0, 0.02, 0.24]);
  box(gripper, 0.12, 0.38, 0.12, M.darkSteel, [0, -0.05, 0]);
  box(gripper, 0.08, 0.34, 0.08, M.chrome, [-0.13, -0.27, 0.1], [0, 0, -0.25]);
  box(gripper, 0.08, 0.34, 0.08, M.chrome, [0.13, -0.27, 0.1], [0, 0, 0.25]);
  return { root, shoulder, elbow, wrist, gripper };
}
const robot = createRobot(scene, [16.7, 0, -2.1]);
const robotPayload = makeWasteObject('bottle', M.recycledHDPE);
robotPayload.visible = false; robotPayload.scale.setScalar(0.58);
// Separate polymer hoppers / discharge lanes.
const sortHoppers = [];
[[15.5, 0.7, M.recycledPP, 'PP'], [17.1, 0.7, M.recycledHDPE, 'HDPE'], [18.7, 0.7, M.recycledPET, 'PET'], [20.3, 0.7, M.red, 'REJECT']].forEach(([x, z, col, label]) => {
  const h = group(scene, [x, 0, z]); box(h, 1.25, 0.92, 1.1, col, [0, 0.48, 0]);
  const rim = box(h, 1.34, 0.11, 1.18, M.darkSteel, [0, 0.99, 0]); box(h, 1.0, 0.04, 0.88, M.black, [0, 1.05, 0]);
  labelPlane(h, label, '#14282c', [0, 0.6, 0.57], 0.74, 0.22); sortHoppers.push(h);
});
// Items on the belt; they advance through the vision / NIR stations.
const beltTypes = ['bottle', 'ivbag', 'tubing', 'wrap', 'bottle', 'wrap', 'ivbag', 'tubing', 'bottle', 'wrap'];
const beltItems = beltTypes.map((kind, i) => {
  const col = i % 4 === 0 ? M.recycledHDPE : i % 4 === 1 ? M.recycledPP : i % 4 === 2 ? M.recycledPET : M.red;
  const mesh = makeWasteObject(kind, col); mesh.visible = false; mesh.scale.setScalar(0.85);
  mesh.position.set(2.1, beltY + 0.33, lineZ);
  return { mesh, kind, index: i, lane: i % 4, divertedAt: Infinity, entryTime: 74 + i * 1.7, baseZ: lineZ + (i % 3 - 1) * 0.18, lastCycle: -1 };
});
// A short angled transfer belt bridges the optical line to the shredder's
// enclosed infeed; items remain visible as they cross the stage boundary.
const transferBelt = group(scene, [20.25, 0, -3.95]);
box(transferBelt, 3.9, 0.18, 1.48, M.black, [0, 1.02, 0], [0, 0.56, 0]);
for (const side of [-1, 1]) box(transferBelt, 3.9, 0.16, 0.11, M.steel, [0, 1.16, side * 0.72], [0, 0.56, 0]);
const transferRollers = [];
for (let i = 0; i < 7; i++) {
  const roller = cyl(transferBelt, 0.075, 0.075, 1.35, M.chrome, [-1.65 + i * 0.55, 1.0, 0], [Math.PI / 2, 0, 0], 12);
  roller.rotation.y = 0.56; transferRollers.push(roller);
}

// -----------------------------------------------------------------------------
// Industrial reprocessing: guarded shredder, washing, dryer, twin-screw extruder,
// strand bath, pelletiser, dust extraction and a physically separate QC lab.
// -----------------------------------------------------------------------------
addZonePad(26, -2, 18.5, 11.8, '#d0d9d8');
const processing = group(scene, [20, 0, -2]);
// Infeed belt / hopper.
box(processing, 4.0, 0.2, 1.2, M.black, [1.7, 1.02, -2.9]);
const shredder = group(processing, [4.2, 0, -2.8]);
box(shredder, 2.25, 1.75, 2.05, M.darkSteel, [0, 0.95, 0]);
box(shredder, 1.85, 0.65, 1.65, M.steel, [0, 2.12, 0]);
const shredBlades = group(shredder, [0, 0.95, 0.3]);
for (let x of [-0.42, -0.14, 0.14, 0.42]) {
  cyl(shredBlades, 0.14, 0.14, 1.3, M.steel, [x, 0, 0], [Math.PI / 2, 0, 0], 14);
  for (let a = 0; a < 6; a++) box(shredBlades, 0.09, 0.42, 0.18, M.chrome, [x, 0, 0], [0, 0, a * Math.PI / 3]);
}
screen(shredder, 'SHREDDER', 'GUARDED TWIN SHAFT', [0, 1.95, 1.1], 1.3, 0.62, '#2ca98c');
sign(shredder, 'SIZE REDUCTION', 'LOCKED GUARD · INTERLOCKED ACCESS', [0, 3.25, 0], 4.1, 0.62, '#16906c');
// Friction washer with water window, rotating paddles and water level.
const washer = group(processing, [8.0, 0, -2.6]);
cyl(washer, 1.0, 1.0, 2.7, M.steel, [0, 1.4, 0], [Math.PI / 2, 0, Math.PI / 2], 32);
cyl(washer, 0.82, 0.82, 2.48, M.glass, [0, 1.4, 0], [Math.PI / 2, 0, Math.PI / 2], 32);
box(washer, 2.0, 0.35, 1.3, M.cyan, [0, 0.55, 0]);
const washRotor = group(washer, [0, 1.4, 0]);
cyl(washRotor, 0.13, 0.13, 2.45, M.darkSteel, [0, 0, 0], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 8; i++) box(washRotor, 0.14, 0.16, 0.76, M.steel, [0, 0, 0], [0, i * Math.PI / 4, 0]);
sign(washer, 'FRICTION WASH', 'WATER + CONTROLLED AGITATION', [0, 3.2, 0], 4.0, 0.6, '#169bb2');
// Hot-air dryer drum.
const dryer = group(processing, [11.8, 0, -2.6]);
cyl(dryer, 0.82, 0.82, 2.4, M.steel, [0, 1.25, 0], [0, 0, Math.PI / 2], 32);
for (let x = -1.05; x <= 1.05; x += 0.35) torus(dryer, 0.79, 0.035, M.chrome, [x, 1.25, 0], [0, Math.PI / 2, 0]);
for (const x of [-0.75, -0.25, 0.25, 0.75]) box(dryer, 0.22, 0.25, 1.0, M.orange, [x, 2.25, 0]);
sign(dryer, 'THERMAL DRYER', 'MOISTURE CONTROL', [0, 3.15, 0], 3.4, 0.58, '#d47c32');
// Twin-screw extruder, feed hopper, heater bands, die and strand cooling bath.
const extruder = group(processing, [15.8, 0, -2.5]);
box(extruder, 3.5, 0.72, 0.85, M.darkSteel, [0, 1.45, 0]);
for (let x = -1.25; x <= 1.25; x += 0.5) cyl(extruder, 0.55, 0.55, 0.12, M.steelHot, [x, 1.45, 0], [0, 0, Math.PI / 2], 20);
cyl(extruder, 0.32, 0.32, 1.1, M.steel, [-1.95, 1.7, 0], [0, 0, Math.PI / 2], 20);
const hopper = addMesh(extruder, new THREE.CylinderGeometry(0.35, 0.7, 0.95, 4), M.steel, [-1.3, 2.35, 0], [0, Math.PI / 4, 0]);
box(extruder, 1.9, 0.32, 0.82, M.black, [1.35, 1.45, 0]);
line(extruder, [[1.8, 1.45, -0.18], [2.35, 1.18, -0.18], [3.0, 1.18, -0.18]], '#6bb6a2', 0.035);
sign(extruder, 'TWIN-SCREW EXTRUSION', 'MELT FILTER · DIE · STRAND COOLING', [0, 3.3, 0], 4.8, 0.62, '#b87334');
const coolingBath = group(processing, [19.0, 0, -1.9]); box(coolingBath, 3.0, 0.52, 1.0, M.cyan, [0, 0.45, 0]); box(coolingBath, 3.05, 0.22, 1.05, M.steel, [0, 0.75, 0]);
for (let i = 0; i < 4; i++) line(coolingBath, [[-1.2 + i * 0.12, 1.18, -0.32], [0, 1.18, -0.32 + i * 0.2], [1.1, 1.18, -0.32 + i * 0.2]], '#b9e1dc', 0.018);
// Pelletiser / cutter.
const pelletiser = group(processing, [21.4, 0, -1.7]); box(pelletiser, 1.45, 1.05, 1.25, M.darkSteel, [0, 0.72, 0]); cyl(pelletiser, 0.33, 0.33, 0.75, M.chrome, [-0.3, 1.45, 0], [0, 0, Math.PI / 2]);
for (let i = 0; i < 8; i++) box(pelletiser, 0.06, 0.55, 0.12, M.steelHot, [-0.3, 1.45, 0], [0, i * Math.PI / 4, 0]);
box(pelletiser, 1.1, 0.44, 1.05, M.green, [0, 0.1, 0.1]); labelPlane(pelletiser, 'rPP / rHDPE', '#164c3d', [0, 0.8, 0.64], 0.85, 0.18);
sign(pelletiser, 'PELLETISING', 'UNIFORM RECYCLED RESIN LOTS', [0, 2.5, 0], 3.6, 0.58, '#168d62');
// A visible, metered material stream now carries flakes through each physical
// operation and gradually becomes pellets at the cutter. This is paced by the
// same master process clock as the hospital and sorting line.
const reprocessPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(24.45, 1.02, -4.78),
  new THREE.Vector3(26.35, 1.12, -4.58),
  new THREE.Vector3(28.0, 1.18, -4.58),
  new THREE.Vector3(31.75, 1.22, -4.58),
  new THREE.Vector3(34.6, 1.28, -4.52),
  new THREE.Vector3(37.25, 1.28, -4.35),
  new THREE.Vector3(39.15, 1.02, -3.95),
  new THREE.Vector3(41.25, 1.08, -3.55)
], false, 'centripetal');
const flakeMaterial = new THREE.MeshStandardMaterial({ color: '#74b99a', roughness: 0.72, metalness: 0.02 });
const pelletMaterial = new THREE.MeshStandardMaterial({ color: '#1c8d68', roughness: 0.48, metalness: 0.04 });
const reprocessParticles = Array.from({ length: 24 }, (_, i) => {
  const flake = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), flakeMaterial);
  const pellet = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), pelletMaterial);
  flake.visible = false; pellet.visible = false;
  scene.add(flake, pellet);
  return { flake, pellet, offset: i * 0.72, phase: i * 1.73 };
});
// Clean offcut / regrind return loop and dust extraction.
line(processing, [[4.2, 0.25, 1.8], [8.0, 0.25, 1.8], [13.0, 0.25, 1.8], [15.0, 0.25, 1.0], [16.4, 0.6, -1.0]], '#27a87c', 0.075);
const dustHood = group(processing, [4.2, 3.4, -2.8]); cyl(dustHood, 0.34, 0.46, 0.55, M.steel, [0, 0, 0]); line(dustHood, [[0, 0, 0], [0, 0.85, 0], [0.8, 0.85, 0]], '#89989b', 0.065);

// QC laboratory: enclosed room, technicians and instruments / samples.
const qc = group(scene, [29.2, 0, 3.4]); addZonePad(29.2, 3.4, 9.5, 7.0, '#dce3df');
box(qc, 9.2, 0.18, 6.7, M.darkSteel, [0, 0.12, 0]); box(qc, 9.0, 0.12, 6.5, M.tile, [0, 0.27, 0]);
box(qc, 9.0, 2.7, 0.12, M.glass, [0, 1.65, -3.2]);
box(qc, 0.12, 2.7, 6.3, M.wall, [-4.45, 1.65, 0]); box(qc, 0.12, 2.7, 6.3, M.wall, [4.45, 1.65, 0]);
box(qc, 9.0, 0.12, 0.12, M.white, [0, 3.0, 3.2]);
sign(qc, 'MATERIALS QC LABORATORY', 'RESIN ID · MOISTURE · MELT FLOW · TENSILE', [0, 3.8, 3.15], 6.8, 0.75, '#218b9d');
for (let x of [-3.0, -0.9, 1.25, 3.15]) {
  box(qc, 1.45, 0.9, 0.85, M.white, [x, 0.82, -1.9]); box(qc, 1.45, 0.09, 0.88, M.steel, [x, 1.3, -1.9]);
  cyl(qc, 0.11, 0.11, 0.24, M.cyan, [x - 0.35, 1.49, -1.9]); cyl(qc, 0.11, 0.11, 0.24, M.amber, [x, 1.49, -1.9]);
}
const qcTech1 = makePerson({ outfit: '#f1f1eb', coat: true, role: 'polymer scientist', skin: '#a97155' }); qcTech1.position.set(-2.3, 0, 0.65); qcTech1.rotation.y = Math.PI; qcTech1.userData.baseY = 0;
const qcTech2 = makePerson({ outfit: '#267b9d', coat: true, cap: true, role: 'QC technician', skin: '#d29a78' }); qcTech2.position.set(2.8, 0, 0.55); qcTech2.rotation.y = Math.PI; qcTech2.userData.baseY = 0;
registerTaskRoute(qcTech1, [[26.9,0,4.05],[27.5,0,2.0],[28.4,0,2.1],[27.8,0,4.0]], 0.6, 2.8, 2.2);
registerTaskRoute(qcTech2, [[32.0,0,3.95],[31.3,0,2.0],[30.2,0,2.0],[31.0,0,4.0]], 2.8, 2.8, 2.2);
screen(qc, 'BATCH QC RELEASE', 'PURITY · MI · MOISTURE', [0, 2.0, 2.75], 1.8, 0.9, '#1da58d');
// Sample vials and test fixtures in the lab.
for (let i = 0; i < 6; i++) { const x = -3.6 + i * 1.25; cyl(qc, 0.07, 0.07, 0.34, i % 2 ? M.recycledHDPE : M.recycledPP, [x, 1.55, -1.3]); cyl(qc, 0.075, 0.075, 0.07, M.chrome, [x, 1.75, -1.3]); }

// -----------------------------------------------------------------------------
// Circular Product Forge: injection moulding, board press, product-forming cell,
// clean regrind return and an array of finished products (table / chairs / vases).
// -----------------------------------------------------------------------------
addZonePad(41, -1.1, 19.5, 14.0, '#cbd5d3');
const forge = group(scene, [41, 0, -1.1]);
box(forge, 19.0, 0.24, 13.5, M.darkSteel, [0, 0.16, 0]); box(forge, 18.7, 0.12, 13.1, M.tile, [0, 0.34, 0]);
// Tall back wall and high-bay roof trusses; front is open for viewing.
box(forge, 19.0, 6.8, 0.2, M.wall, [0, 3.7, -6.55]);
for (const x of [-8.8, -4.4, 0, 4.4, 8.8]) {
  box(forge, 0.24, 6.9, 0.24, M.darkSteel, [x, 3.7, -6.3]);
  box(forge, 0.22, 6.9, 0.22, M.darkSteel, [x, 3.7, 6.2]);
  box(forge, 4.3, 0.16, 0.18, M.steel, [x / 2, 6.8, -6.3]);
}
for (let x = -8.5; x < 9; x += 1.5) box(forge, 0.12, 0.14, 12.2, M.steel, [x, 6.9, -0.1]);
sign(forge, 'CIRCULAR PRODUCT FORGE', 'POLYMER FABRICATION · NON-CLINICAL GOODS', [0, 7.9, 6.0], 7.2, 0.82, '#168d62');
// Recycled pellet hopper and feed silos.
for (let x of [-7.0, -4.7, -2.4]) {
  cyl(forge, 0.58, 0.82, 2.2, M.steel, [x, 1.8, -4.65]); cyl(forge, 0.28, 0.58, 0.65, M.steel, [x, 0.35, -4.65]);
  torus(forge, 0.55, 0.035, M.chrome, [x, 2.88, -4.65]);
}
labelPlane(forge, 'RESIN FEED SILOS · PP / HDPE', '#173b34', [-4.7, 2.1, -3.75], 4.2, 0.34);
// Injection moulding cell on left.
const injection = group(forge, [-5.0, 0, 0.1]);
box(injection, 4.3, 1.5, 2.0, M.darkSteel, [0, 0.95, 0]);
box(injection, 0.65, 2.05, 2.1, M.steel, [-1.55, 1.25, 0]);
box(injection, 0.55, 2.05, 2.1, M.steel, [1.55, 1.25, 0]);
box(injection, 1.35, 1.3, 1.2, M.amber, [0, 1.25, 0]);
box(injection, 0.6, 0.45, 0.6, M.darkSteel, [-1.15, 2.15, -0.05]);
cyl(injection, 0.27, 0.27, 1.55, M.steelHot, [-2.55, 1.65, 0], [0, 0, Math.PI / 2]);
cyl(injection, 0.62, 0.62, 0.75, M.steel, [-3.05, 2.6, -0.1], [0, 0, Math.PI / 2], 4);
screen(injection, 'INJECTION PRESS', 'MOLD CLOSE · INJECT · EJECT', [0, 2.75, 1.05], 1.65, 0.72, '#d08a35');
sign(injection, 'INJECTION MOULDING', 'CHAIRS · CRATES · UTILITY COMPONENTS', [0, 4.0, 0], 4.8, 0.62, '#d08a35');
// Board / table line with heated platens and hydraulic compression press.
const press = group(forge, [0.15, 0, 0.1]);
box(press, 3.9, 0.45, 2.8, M.darkSteel, [0, 0.35, 0]);
for (const x of [-1.45, 1.45]) box(press, 0.24, 3.0, 0.24, M.steel, [x, 1.75, 0]);
box(press, 3.2, 0.5, 2.1, M.steel, [0, 2.35, 0]);
box(press, 2.9, 0.15, 1.9, M.steelHot, [0, 1.2, 0]);
for (let x of [-0.8, 0, 0.8]) cyl(press, 0.13, 0.13, 0.85, M.chrome, [x, 2.85, 0]);
box(press, 2.8, 0.11, 1.8, M.recycledHDPE, [0, 0.95, 0]);
screen(press, 'BOARD PRESS', 'RECYCLED PLASTIC PANELS', [0, 3.1, 1.0], 1.55, 0.68, '#218d7e');
sign(press, 'COMPRESSION / BOARD LINE', 'TABLE TOPS · BENCH PANELS · BOARDS', [0, 4.1, 0], 4.9, 0.6, '#1c907b');
// Product-forming cell: rotating mould / thermoforming demonstration for vases.
const forming = group(forge, [5.2, 0, 0.2]);
box(forming, 3.5, 0.42, 2.4, M.darkSteel, [0, 0.25, 0]);
box(forming, 0.28, 2.5, 0.28, M.steel, [-1.35, 1.65, 0]); box(forming, 0.28, 2.5, 0.28, M.steel, [1.35, 1.65, 0]);
const moldCarrier = group(forming, [0, 1.5, 0]);
box(moldCarrier, 1.55, 1.15, 1.25, M.orange, [0, 0, 0]);
const vaseMold = cyl(moldCarrier, 0.38, 0.29, 0.9, M.steelHot, [0, 0.58, 0]);
torus(moldCarrier, 0.38, 0.05, M.chrome, [0, 1.04, 0]);
cyl(forming, 0.12, 0.12, 2.2, M.chrome, [0, 2.9, 0]);
screen(forming, 'FORMING CELL', 'PLANTERS · VASES · MOULDED GOODS', [0, 3.3, 1.08], 1.55, 0.7, '#a16fbc');
sign(forming, 'THERMO / ROTATIONAL FORMING', 'DECORATIVE & UTILITY PRODUCTS', [0, 4.2, 0], 5.0, 0.6, '#a16fbc');
// Machine operators / robotic pick-up unit.
const forgeWorker1 = makePerson({ outfit: '#e3e8e4', cap: true, mask: true, role: 'moulding operator', skin: '#bd8667' }); forgeWorker1.position.set(-7.7, 0, 3.25); forgeWorker1.rotation.y = Math.PI; forgeWorker1.userData.baseY = 0;
const forgeWorker2 = makePerson({ outfit: '#df9a32', cap: true, role: 'process engineer', skin: '#9c684c' }); forgeWorker2.position.set(2.2, 0, 3.15); forgeWorker2.rotation.y = Math.PI; forgeWorker2.userData.baseY = 0;
const forgeWorker3 = makePerson({ outfit: '#f2f1e9', coat: true, role: 'product QC', skin: '#d0a080' }); forgeWorker3.position.set(7.0, 0, 2.85); forgeWorker3.rotation.y = Math.PI; forgeWorker3.userData.baseY = 0;
registerTaskRoute(forgeWorker1, [[33.3,0,2.15],[34.2,0,1.3],[35.4,0,2.0],[34.3,0,3.4]], 1.8, 2.7, 2.0);
registerTaskRoute(forgeWorker2, [[43.2,0,2.05],[42.1,0,1.2],[41.0,0,2.6],[42.2,0,3.5]], 3.5, 2.7, 2.0);
registerTaskRoute(forgeWorker3, [[48.0,0,1.75],[47.2,0,3.0],[46.0,0,2.4],[47.1,0,1.0]], 0.2, 2.7, 2.0);
// Controlled regrind unit for clean sprues / trims.
const regrind = group(forge, [-7.4, 0, 4.2]); box(regrind, 1.65, 1.1, 1.4, M.darkSteel, [0, 0.6, 0]); box(regrind, 1.25, 0.65, 1.1, M.recycledHDPE, [0, 1.35, 0]);
sign(regrind, 'CLEAN REGRIND LOOP', 'SPRUES + OFFCUTS ONLY', [0, 2.55, 0], 3.8, 0.58, '#168d62');
line(forge, [[-3.4, 0.7, 3.7], [-6.8, 0.7, 4.1], [-7.2, 1.3, 4.1]], '#209b73', 0.065);
// Separate reject container and residuals route; visibly not fed into product moulding.
const rejectSkip = group(scene, [53, 0, -4.0]); box(rejectSkip, 2.2, 1.4, 1.7, M.red, [0, 0.82, 0]); box(rejectSkip, 2.35, 0.12, 1.84, M.darkSteel, [0, 1.6, 0]);
labelPlane(rejectSkip, 'SEGREGATED RESIDUALS', '#4d1820', [0, 0.9, 0.87], 1.8, 0.25);

// Finished product meshes: realistic proportions and multiple distinct goods.
function makeChair(parent, pos, mat) {
  const g = group(parent, pos); box(g, 0.92, 0.14, 0.82, mat, [0, 0.82, 0]);
  box(g, 0.92, 0.92, 0.14, mat, [0, 1.3, -0.35]);
  for (const x of [-0.36, 0.36]) for (const z of [-0.28, 0.28]) box(g, 0.13, 0.78, 0.13, mat, [x, 0.4, z]);
  box(g, 0.92, 0.1, 0.1, mat, [0, 1.62, -0.35]); return g;
}
function makeTable(parent, pos, mat) {
  const g = group(parent, pos); box(g, 1.6, 0.16, 1.2, mat, [0, 1.05, 0]);
  for (const x of [-0.62, 0.62]) for (const z of [-0.42, 0.42]) box(g, 0.13, 1.0, 0.13, mat, [x, 0.5, z]);
  box(g, 1.42, 0.08, 1.02, material('neutral', '#83a89e', 0.6, 0.04), [0, 0.91, 0]); return g;
}
function makeVase(parent, pos, mat) {
  const g = group(parent, pos); const pts = [new THREE.Vector2(0.16, 0), new THREE.Vector2(0.32, 0.08), new THREE.Vector2(0.38, 0.42), new THREE.Vector2(0.27, 0.82), new THREE.Vector2(0.18, 1.12), new THREE.Vector2(0.21, 1.26), new THREE.Vector2(0.24, 1.28)];
  addMesh(g, new THREE.LatheGeometry(pts, 32), mat, [0, 0, 0]); torus(g, 0.235, 0.025, M.chrome, [0, 1.27, 0]); return g;
}
function makeCrate(parent, pos, mat) {
  const g = group(parent, pos); box(g, 1.2, 0.75, 0.92, mat, [0, 0.42, 0]);
  for (let y = 0.2; y < 0.8; y += 0.22) { box(g, 1.23, 0.055, 0.05, M.darkSteel, [0, y, 0.48]); box(g, 0.05, 0.055, 0.9, M.darkSteel, [-0.58, y, 0]); }
  box(g, 0.45, 0.1, 0.08, M.darkSteel, [0, 0.44, 0.49]); return g;
}
const productYard = group(scene, [41, 0, 10.0]); addZonePad(41, 10, 16.5, 8.5, '#d4ddda');
sign(productYard, 'FINISHED-GOODS SHOWCASE', 'QC RELEASED · PRODUCT PASSPORT TAGGED', [0, 3.1, 3.75], 6.5, 0.65, '#168d62');
const showTable = makeTable(productYard, [-5.4, 0, -0.8], M.recycledHDPE);
const showChair1 = makeChair(productYard, [-2.9, 0, -0.75], M.recycledPP);
const showChair2 = makeChair(productYard, [-1.0, 0, -0.75], M.recycledPP); showChair2.rotation.y = -0.25;
const showVase1 = makeVase(productYard, [1.35, 0, -0.8], M.recycledPET);
const showVase2 = makeVase(productYard, [2.45, 0, -0.8], M.recycledHDPE); showVase2.scale.setScalar(0.82);
const showCrate1 = makeCrate(productYard, [4.3, 0, -0.9], M.recycledPP);
const showCrate2 = makeCrate(productYard, [5.75, 0, -0.9], M.recycledHDPE);
// Utility bin / planter / pallet / bench.
const showBin = group(productYard, [-5.3, 0, 1.5]); box(showBin, 0.95, 1.15, 0.88, M.recycledPP, [0, 0.62, 0]); box(showBin, 1.02, 0.1, 0.95, M.darkSteel, [0, 1.25, 0]);
const planter = makeVase(productYard, [-3.5, 0, 1.25], M.recycledHDPE); planter.scale.set(1.2, 0.78, 1.2);
const pallet = group(productYard, [-0.4, 0, 1.6]); for (let i = 0; i < 4; i++) box(pallet, 1.9, 0.12, 0.24, M.recycledHDPE, [0, 0.2 + i * 0.16, -0.55 + i * 0.36]);
const bench = group(productYard, [2.7, 0, 1.65]); box(bench, 2.3, 0.16, 0.62, M.recycledPP, [0, 0.72, 0]); box(bench, 2.3, 0.66, 0.14, M.recycledPP, [0, 1.05, -0.25]);
for (let x of [-0.95, 0.95]) box(bench, 0.15, 0.68, 0.5, M.darkSteel, [x, 0.34, 0]);
// Product ID station and QR passport terminal.
const passport = group(productYard, [5.4, 0, 1.7]); box(passport, 0.9, 1.35, 0.7, M.darkSteel, [0, 0.68, 0]); screen(passport, 'PRODUCT PASSPORT', 'LOT · RESIN · QC TRACE', [0, 1.35, 0.38], 0.82, 0.64, '#218d7e');

// Non-clinical return installation: a landscaped support courtyard at hospital.
const returnYard = group(scene, [-28, 0, 13.3]); addZonePad(-28, 13.3, 12.0, 7.0, '#c8d7cf');
sign(returnYard, 'NON-CLINICAL HOSPITAL RETURN', 'STAFF LOUNGE · CAMPUS · LOGISTICS AREAS', [0, 2.5, 2.8], 6.0, 0.62, '#168d62');
makeTable(returnYard, [-3.5, 0, -0.2], M.recycledHDPE); makeChair(returnYard, [0, 0, -0.25], M.recycledPP);
makeVase(returnYard, [2.2, 0, -0.15], M.recycledPET); makeVase(returnYard, [3.2, 0, 0.2], M.recycledHDPE).scale.setScalar(0.85);
// Returned-goods delivery van.
const deliveryTruck = makeTruck(M.white, M.green, 'QC-RELEASED CIRCULAR PRODUCTS'); deliveryTruck.position.set(52, 0, 8.2); deliveryTruck.rotation.y = Math.PI; deliveryTruck.scale.setScalar(0.66);

// Landscaped campus, pavement markings, bollards and wayfinding.
addRoad();
for (const [x, z, s] of [[-46, -12, 1.15], [-43, 2, 0.9], [-18, -12, 0.9], [-2, 13, 1.1], [8, 13, 0.85], [23, 10, 1.0], [55, 11, 1.2], [55, -13, 0.9]]) addTree(x, z, s);
// Building/plant exterior pipe bridges and physically separated stream routes.
line(scene, [[-20.2, 0.5, 3.0], [-16.0, 0.5, 3.0], [-13.8, 0.5, 1.3], [-11.2, 0.5, 1.3]], '#178f62', 0.07);
line(scene, [[-18.2, 0.65, 3.0], [-15.2, 0.65, 4.8], [-12.8, 0.65, 6.5], [-10.2, 0.65, 7.4]], '#ba2638', 0.065);
line(scene, [[-6.0, 0.5, 4.6], [-2.6, 0.5, 4.6], [0.6, 0.5, 1.0]], '#20a8bb', 0.045);

// Animated particles travelling along selected process pathways.
const flowSystems = [];
function makeFlow(points, color, count = 14, size = 0.08, speed = 0.055) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const parts = [];
  for (let i = 0; i < count; i++) {
    const mesh = addMesh(scene, new THREE.SphereGeometry(size, 8, 7), material('trace', color, 0.3, 0.1, { emissive: color, emissiveIntensity: 0.22 }), [0, 0, 0]); parts.push(mesh);
  }
  flowSystems.push({ curve, parts, speed });
}
makeFlow([[-20, 0.9, 3], [-16, 0.9, 3], [-14, 0.9, 1], [-11, 0.9, 1]], '#36c68d', 12, 0.075, 0.025);
makeFlow([[0.5, 1.1, -2.6], [3.2, 1.1, -2.9], [6.4, 1.1, -3.0], [9.5, 1.1, -3.0]], '#b52f3d', 12, 0.07, 0.018);
makeFlow([[20.5, 1.0, -1.7], [24.2, 1.0, -1.8], [28.0, 1.0, -1.8], [31.0, 1.0, 0.0]], '#36b88a', 15, 0.075, 0.023);
makeFlow([[33, 0.9, 1], [36, 0.9, 3], [40, 0.9, 6], [41, 0.9, 8]], '#21b7c4', 12, 0.07, 0.02);

// Subtle animated environmental cues: status lights, steam particles and safety beacons.
const steamParticles = [];
for (let i = 0; i < 24; i++) {
  const puff = addMesh(auto, new THREE.SphereGeometry(0.12 + Math.random() * 0.1, 8, 7), new THREE.MeshBasicMaterial({ color: '#f4ffff', transparent: true, opacity: 0.14, depthWrite: false }), [0, 0, 0]);
  steamParticles.push({ mesh: puff, seed: Math.random() * 8, scale: 0.7 + Math.random() * 0.8 });
}
const statusLights = [];
for (const [parent, pos] of [[auto, [2.52, 3.1, 1.1]], [vision, [0.62, 3.1, 0.1]], [nir, [0.65, 2.9, 0.1]], [dispatchDesk, [0.5, 1.6, 0.5]]]) {
  const l = addMesh(parent, new THREE.SphereGeometry(0.085, 10, 8), M.green, pos); statusLights.push(l);
}

// Forge products are animated from their respective machines into the display.
const outputChair = makeChair(scene, [34.1, -8, -4.2], M.recycledPP); outputChair.scale.setScalar(0.01);
const outputTable = makeTable(scene, [38.4, -8, -3.7], M.recycledHDPE); outputTable.scale.setScalar(0.01);
const outputVase = makeVase(scene, [44.5, -8, -3.5], M.recycledPET); outputVase.scale.setScalar(0.01);
const productAnimations = [
  { mesh: outputChair, start: new THREE.Vector3(34.1, 0, -4.2), end: new THREE.Vector3(36.4, 0, 5.2), delay: 0 },
  { mesh: outputTable, start: new THREE.Vector3(38.4, 0, -3.7), end: new THREE.Vector3(39.8, 0, 5.6), delay: 5.0 },
  { mesh: outputVase, start: new THREE.Vector3(44.5, 0, -3.5), end: new THREE.Vector3(43.4, 0, 5.0), delay: 9.0 }
];

// -----------------------------------------------------------------------------
// HUD, stage controls, scrubber, model data modal and JSON export.
// -----------------------------------------------------------------------------
const elTitle = $('st-title'), elSub = $('st-sub'), elDesc = $('st-desc'), elKv = $('st-kv'), elNote = $('st-note');
const elOutputs = $('st-outputs'), elFrame = $('frame-num'), elFill = $('scrub-fill'), elTabs = $('stage-tabs');
const btnPlay = $('btn-play'), btnAuto = $('btn-autocam'), scrubber = $('scrubber');
const tabEls = STAGES.map((st, i) => {
  const b = document.createElement('button'); b.className = 'stage-tab' + (i === 0 ? ' active' : ''); b.textContent = st.tab;
  b.addEventListener('click', () => { if (state.duration !== TOTAL_DURATION) setDuration(TOTAL_DURATION); state.progress = Math.min(0.9999, (STAGE_STARTS[i] + 0.05) / TOTAL_DURATION); setAutoCam(true); syncUI(true); }); elTabs.appendChild(b); return b;
});
function setAutoCam(value) { state.autoCam = value; btnAuto.classList.toggle('on', value); btnAuto.textContent = value ? '● Auto Cam: ON' : '○ Free Cam'; }
btnAuto.addEventListener('click', () => setAutoCam(!state.autoCam));
btnPlay.addEventListener('click', () => { state.playing = !state.playing; btnPlay.textContent = state.playing ? '❚❚' : '▶'; });
$('btn-10s').addEventListener('click', () => { setDuration(10); state.progress = 0; syncUI(true); }); $('btn-60s').addEventListener('click', () => setDuration(TOTAL_DURATION));
function setDuration(sec) { state.duration = sec; state.playing = true; btnPlay.textContent = '❚❚'; $('btn-10s').classList.toggle('active', sec === 10); $('btn-60s').classList.toggle('active', sec === TOTAL_DURATION); }
$('btn-overview').addEventListener('click', () => { setAutoCam(false); camera.position.set(-1, 49, 88); controls.target.set(2, 1.5, 0); });
const modal = $('data-modal'); $('btn-data').addEventListener('click', () => modal.classList.add('open'));
$('btn-close-modal').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
$('btn-export-json').addEventListener('click', () => {
  const payload = {
    version: 'global-summit-edition', project: 'AI-Optimized Sorting and Reprocessing of Hospital Plastic Waste for Circular Reuse',
    author: 'Khushbu Tripathi · ITM Skills University · November 2026',
    modelNote: 'Illustrative research model values retained from the supplied v3 blueprint; verify assumptions against the final paper before public release.',
    stageSequence: STAGES.map((s, i) => ({ stage: i + 1, name: s.title, description: s.desc })),
    configurations: {
      '500_beds_base': { occupied_beds: 400, plastic_kg_day: 90, recovered_t_yr: 4.86, net_benefit_lakh: -3.42, capex_lakh: 35, payback: 'Never', npv_lakh: -58.0 },
      '1000_beds_harmonised': { occupied_beds: 850, plastic_kg_day: 191, recovered_t_yr: 23.58, net_benefit_lakh: 6.71, capex_lakh: 60, payback_years: 8.9, npv_lakh: -15.0 },
      '3000_bed_hub_harmonised': { occupied_beds: 2550, plastic_kg_day: 574, recovered_t_yr: 68.05, net_benefit_lakh: 28.91, capex_lakh: 97, payback_years: 3.4, npv_lakh: 97.0 }
    }
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'hospital-plastic-circularity-global-summit-model.json'; a.click(); URL.revokeObjectURL(url);
});
// Legend filters only affect emissive emphasis; they never hide safety-critical geometry.
document.querySelectorAll('.legend-row').forEach(row => row.addEventListener('click', () => {
  document.querySelectorAll('.legend-row').forEach(r => r.classList.remove('selected')); row.classList.add('selected');
  const mode = row.dataset.filter;
  (M._tagged || []).forEach(m => { const match = mode === 'all' || m.userData.category === mode; m.emissiveIntensity = match ? m.userData.baseEmissive : 0.015; });
}));
let dragging = false;
function scrubAt(e) { const r = scrubber.getBoundingClientRect(); state.progress = THREE.MathUtils.clamp((e.clientX - r.left) / r.width, 0, 0.9999); syncUI(true); }
scrubber.addEventListener('pointerdown', e => { dragging = true; scrubber.setPointerCapture(e.pointerId); scrubAt(e); });
scrubber.addEventListener('pointermove', e => { if (dragging) scrubAt(e); });
scrubber.addEventListener('pointerup', () => dragging = false); scrubber.addEventListener('pointercancel', () => dragging = false);
function stageIndexAt(seconds) {
  let idx = 0;
  for (let i = 1; i < STAGE_STARTS.length; i++) if (seconds >= STAGE_STARTS[i]) idx = i;
  return idx;
}
function syncUI(force = false) {
  const idx = stageIndexAt(state.progress * state.duration); const frame = Math.max(1, Math.min(TOTAL_FRAMES, Math.floor(state.progress * state.duration * FPS) + 1));
  elFrame.textContent = String(frame).padStart(4, '0'); elFill.style.width = `${(state.progress * 100).toFixed(2)}%`;
  if (force || state.currentStage !== idx + 1) {
    state.currentStage = idx + 1; const st = STAGES[idx];
    elTitle.textContent = st.title; elSub.textContent = st.sub; elDesc.textContent = st.desc; elNote.textContent = st.note;
    elKv.innerHTML = st.kv.map(([k, v]) => `<div class="kv-row"><span class="kv-key">${k}</span><span class="kv-val">${v}</span></div>`).join('');
    elOutputs.style.display = idx === 7 ? 'grid' : 'none';
    tabEls.forEach((b, i) => b.classList.toggle('active', i === idx));
  }
}

// -----------------------------------------------------------------------------
// Animation controllers.
// -----------------------------------------------------------------------------
const clock = new THREE.Clock(); let animationTime = 0;
const cameraPos = new THREE.Vector3(), cameraTarget = new THREE.Vector3(), cameraGoal = new THREE.Vector3(), targetGoal = new THREE.Vector3();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
function ease(t) { return t * t * (3 - 2 * t); }
function updateDisposalGroup(actors, dt, processSec) {
  actors.forEach((a, idx) => {
    const local = ((processSec + a.offset) % a.cycle + a.cycle) % a.cycle;
    const walkTo = THREE.MathUtils.clamp(local / 3.7, 0, 1);
    const walkBack = THREE.MathUtils.clamp((local - 7.1) / 3.6, 0, 1);
    const pos = new THREE.Vector3().lerpVectors(a.home, a.approach, ease(walkTo));
    if (local > 7.1) pos.lerpVectors(a.approach, a.home, ease(walkBack));
    a.person.position.copy(pos); a.person.userData.baseY = pos.y;
    const dx = a.approach.x - a.home.x, dz = a.approach.z - a.home.z;
    a.person.rotation.y = (local < 7.1) ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz);
    const throwing = local > 4.15 && local < 6.55;
    const reach = throwing ? Math.sin(THREE.MathUtils.clamp((local - 4.15) / 2.0, 0, 1) * Math.PI) : 0;
    posePerson(a.person, processSec * 5 + idx, local < 3.8 || local > 7.1 ? 1 : 0, reach, 0);
    const b = a.bins[a.bin];
    b.target = Math.max(b.target, local > 4.0 && local < 6.75 ? 1 : 0);
    // The waste item leaves the hand only after the sensor has opened the lid.
    if (local > 4.85 && local < 5.95) {
      const ft = THREE.MathUtils.clamp((local - 4.85) / 1.1, 0, 1);
      a.held.visible = false; a.flight.visible = true;
      a.person.updateMatrixWorld(true); a.person.userData.arms[1].hand.getWorldPosition(_v1);
      _v2.set(a.approach.x, a.approach.y + 1.12, a.approach.z);
      a.flight.position.lerpVectors(_v1, _v2, ft); a.flight.position.y += Math.sin(ft * Math.PI) * 0.62;
      a.flight.rotation.set(ft * 2.4, ft * 4.5, ft * 1.4);
    } else {
      a.flight.visible = false; a.held.visible = true;
    }
  });
}
function updateTossers(dt, sec) {
  // Disposal demonstrations run in the first two hospital stages only.
  if (sec < 40.0) {
    [...sourceBins, ...hospitalBins].forEach(b => { b.target = 0; });
    updateDisposalGroup(sourceActors, dt, sec);
    updateDisposalGroup(hospitalTossActors, dt, sec);
  } else {
    [...sourceActors, ...hospitalTossActors].forEach(a => {
      a.bins[a.bin].target = 0;
      a.flight.visible = false; a.held.visible = false;
    });
  }
  [...sourceBins, ...hospitalBins].forEach(b => {
    b.open += (b.target - b.open) * Math.min(1, dt * 8);
    b.lidPivot.rotation.x = -1.28 * b.open;
    b.sensor.material = b.open > 0.25 ? M.cyan : M.purple;
  });
}
function updateRouteActor(actor, t) {
  const { p, route, phase, walkDuration = 3.0, workDuration = 2.0, workBias = 0.5 } = actor;
  const segmentDuration = walkDuration + workDuration;
  const cycleDuration = route.length * segmentDuration;
  const local = ((t + phase) % cycleDuration + cycleDuration) % cycleDuration;
  const segment = Math.floor(local / segmentDuration);
  const within = local - segment * segmentDuration;
  const from = route[segment], to = route[(segment + 1) % route.length];
  const moving = within < walkDuration;
  const travel = moving ? ease(within / walkDuration) : 1;
  p.position.set(THREE.MathUtils.lerp(from.x, to.x, travel), from.y + (moving ? Math.abs(Math.sin(within / walkDuration * Math.PI * 2)) * 0.03 : 0), THREE.MathUtils.lerp(from.z, to.z, travel));
  p.userData.baseY = from.y;
  const dx = to.x - from.x, dz = to.z - from.z;
  if (Math.hypot(dx, dz) > 0.001) p.rotation.y = Math.atan2(dx, dz);
  const task = moving ? 0 : (0.18 + 0.38 * (0.5 + 0.5 * Math.sin((within - walkDuration) * 2.2 + workBias)));
  posePerson(p, t * 5.2 + phase, moving ? 0.9 : 0, task, moving ? 0 : 0.45);
}
function updatePatients(t) {
  patients.forEach(patient => {
    const { chest, head, phase } = patient.userData.patientMotion;
    const breath = Math.sin(t * 1.35 + phase);
    chest.scale.x = 1 + breath * 0.012; chest.scale.z = 1 + breath * 0.012;
    head.rotation.y = Math.sin(t * 0.34 + phase) * 0.035;
    head.rotation.x = Math.sin(t * 0.28 + phase) * 0.018;
  });
}
function updatePeople(t) {
  hospitalPeople.forEach(actor => updateRouteActor(actor, t));
  stationRoutes.forEach(actor => { if (t >= (actor.startTime || 0)) updateRouteActor(actor, t * 0.92); });
  // Environmental-services staff push a cart on a continuous rounded route,
  // with forward-set arms and rolling wheels rather than a stop/start shuttle.
  const evsAngle = t * 0.42;
  const evsX = -14.9 + Math.cos(evsAngle) * 1.3;
  const evsZ = 1.45 + Math.sin(evsAngle) * 0.72;
  evsWorker.position.set(evsX, 0, evsZ);
  evsWorker.userData.baseY = 0;
  evsWorker.rotation.y = Math.atan2(-Math.sin(evsAngle) * 1.3, Math.cos(evsAngle) * 0.72);
  const pushX = -1.3 * Math.sin(evsAngle), pushZ = 0.72 * Math.cos(evsAngle);
  const pushLength = Math.hypot(pushX, pushZ) || 1;
  serviceCart.position.set(evsX + (pushX / pushLength) * 0.78, 0, evsZ + (pushZ / pushLength) * 0.78);
  serviceCart.rotation.y = evsWorker.rotation.y;
  serviceCartWheels.forEach((wheel) => { wheel.rotation.z = t * 3.4; });
  posePerson(evsWorker, t * 4.2, 0.72, 0.22, 0);
}
function updateTrucks(sec, dt) {
  // Separate clean and sealed-BMW vehicles enter the weighbridge, stop while
  // QR/RFID scans and manifest validation run, then dispatch toward the hub.
  let x = -16.0;
  if (sec >= 40 && sec < 44) x = THREE.MathUtils.lerp(-16, -8.0, ease((sec - 40) / 4));
  else if (sec >= 44 && sec < 48) x = -8.0;
  else if (sec >= 48 && sec < 54) x = THREE.MathUtils.lerp(-8.0, -1.0, ease((sec - 48) / 6));
  else if (sec >= 54) x = -1.0;
  const moving = (sec >= 40 && sec < 44) || (sec >= 48 && sec < 54);
  cleanTruck.position.x = x; redTruck.position.x = x - 0.8;
  const cleanWheelAngle = sec < 44 ? 0 : sec < 48 ? 4 * 2.3 : sec < 54 ? 4 * 2.3 + (sec - 48) * 2.2 : 4 * 2.3 + 6 * 2.2;
  const redWheelAngle = sec < 44 ? 0 : sec < 48 ? 4 * 2.2 : sec < 54 ? 4 * 2.2 + (sec - 48) * 2.2 : 10 * 2.2;
  cleanTruck.userData.wheels.forEach(w => { w.rotation.z = cleanWheelAngle; });
  redTruck.userData.wheels.forEach(w => { w.rotation.z = redWheelAngle; });
  cleanTruck.userData.beacon.material = sec >= 44 && sec < 48 ? M.cyan : M.amber;
  redTruck.userData.beacon.material = sec >= 44 && sec < 48 ? M.red : M.amber;
  deliveryTruck.position.x = sec >= 160 ? THREE.MathUtils.lerp(52, -23.5, ease(THREE.MathUtils.clamp((sec - 160) / 18, 0, 1))) : 52;
  deliveryTruck.userData.wheels.forEach(w => { w.rotation.z = THREE.MathUtils.clamp(sec - 160, 0, 18) * 2.5; });
  for (const [truck, driving] of [[cleanTruck, moving], [redTruck, moving], [deliveryTruck, sec >= 160 && sec < 178]]) {
    const driver = truck.userData.driver;
    posePerson(driver, sec * 2.1, 0, driving ? 0.24 : 0.16, 0.22);
    driver.userData.arms[0].shoulder.rotation.z += Math.sin(sec * 0.7) * 0.035;
    driver.userData.arms[1].shoulder.rotation.z -= Math.sin(sec * 0.7) * 0.035;
    truck.userData.steeringWheel.rotation.x = Math.sin(sec * 0.55) * 0.045;
  }
}
function updateAutoclave(sec, t) {
  const local = sec - 56;
  // Door opens for loading, closes for the validated treatment dwell, then
  // opens again only after the release interlock has passed.
  const doorOpening = ease(THREE.MathUtils.clamp(local / 0.8, 0, 1));
  const doorClosing = ease(THREE.MathUtils.clamp((local - 3.4) / 1.1, 0, 1));
  const releaseOpening = ease(THREE.MathUtils.clamp((local - 12.7) / 1.3, 0, 1));
  const doorOpen = local < 0.8 ? doorOpening : local < 3.4 ? 1 : local < 4.5 ? 1 - doorClosing : local < 12.7 ? 0 : local < 14.0 ? releaseOpening : 0;
  autoDoor.rotation.y = -0.92 * doorOpen;
  // The trolley enters only while the door is fully open, pauses for the
  // validated thermal/pressure dwell, then exits after the release interlock.
  sealedCart.position.x = local < 0.8 ? -3.4 : local < 3.0 ? THREE.MathUtils.lerp(-3.4, -1.1, ease((local - 0.8) / 2.2)) : -1.1;
  releaseCart.position.x = local < 14.0 ? 3.3 : THREE.MathUtils.lerp(3.3, 5.0, ease(THREE.MathUtils.clamp((local - 14.0) / 3.2, 0, 1)));
  const validated = local >= 4.5 && local < 12.7;
  gauge.rotation.z = -0.4 + 0.08 * Math.sin(t * 0.8) + (validated ? 0.48 : 0);
  statusLights[0].material = validated ? M.green : local >= 12.7 ? M.cyan : M.amber;
  steamParticles.forEach(p => {
    const a = (t * 0.23 + p.seed) % 1;
    p.mesh.position.set(0.5 + Math.sin(p.seed + t) * 0.28, 2.9 + a * 2.1, -2.6 + Math.cos(p.seed) * 0.22);
    p.mesh.scale.setScalar((0.35 + a) * p.scale);
    p.mesh.material.opacity = validated ? 0.18 * (1 - a * 0.55) : 0.012;
  });
}
function updateConveyor(dt, t, sec) {
  const conveyorActive = sec >= 74 && sec < 140;
  rollers.forEach(r => { r.rotation.z = conveyorActive ? Math.max(0, sec - 74) * 5.2 : 0; });
  transferRollers.forEach(r => { r.rotation.z = conveyorActive ? Math.max(0, sec - 74) * 5.0 : 0; });
  beltItems.forEach(item => {
    const age = sec - item.entryTime;
    const x = 2.1 + Math.max(0, age) * 0.55;
    const turn = THREE.MathUtils.clamp((x - 18.55) / 3.35, 0, 1);
    const z = THREE.MathUtils.lerp(item.baseZ, -4.85, ease(turn));
    item.mesh.visible = age >= 0 && conveyorActive && x <= 23.15 && sec < item.divertedAt;
    if (item.mesh.visible) {
      item.mesh.position.set(x, beltY + 0.3 + Math.sin(t * 4 + item.index) * 0.018, z);
      item.mesh.rotation.y = Math.sin(t * 0.65 + item.index) * 0.16;
      item.mesh.scale.setScalar(Math.abs(x - 7.4) < 0.28 && sec < 93 ? 0.92 + 0.045 * Math.sin(t * 16) : 0.85);
    }
  });
  scanBar.material.opacity = 0.12 + 0.16 * (0.5 + 0.5 * Math.sin(t * 5));
  if (sec >= 112 && sec < 140) {
    washRotor.rotation.x = (sec - 112) * 1.8;
    shredBlades.rotation.x = (sec - 112) * 2.1;
    dryer.rotation.x = Math.sin(t * 0.8) * 0.03;
    pelletiser.rotation.x = Math.sin(t * 2.0) * 0.025;
  }
  vaseMold.rotation.y = Math.sin(t * 0.9) * 0.32;
}
let robotPickIndex = -1;
let robotCycleIndex = -1;
function updateRobot(sec, t, dt) {
  const local = sec - 93;
  const active = local >= 0 && local < 19;
  const cycleIndex = Math.max(0, Math.floor(Math.max(0, local) / 7.2));
  const cycle = ((local % 7.2) + 7.2) % 7.2;
  if (cycleIndex !== robotCycleIndex) { robotCycleIndex = cycleIndex; robotPickIndex = -1; }
  if (active && cycle >= 1.45 && cycle < 2.05 && robotPickIndex < 0) {
    let bestDistance = Infinity;
    beltItems.forEach((item, i) => {
      if (!item.mesh.visible || sec >= item.divertedAt) return;
      const distance = Math.abs(item.mesh.position.x - 15.7);
      if (distance < bestDistance) { bestDistance = distance; robotPickIndex = i; }
    });
  }
  const kf = [
    [0.0, 0.08, -0.42, 0.9, 0.0],
    [1.35, 0.0, -0.72, 1.45, 0.1],
    [2.2, -0.12, -0.95, 1.65, 0.15],
    [3.8, -0.62, -0.32, 0.7, -0.3],
    [5.2, -0.72, -0.5, 1.1, -0.55],
    [6.1, -0.15, -0.65, 1.4, 0.0],
    [7.2, 0.08, -0.42, 0.9, 0.0]
  ];
  let j = 0;
  while (j < kf.length - 2 && cycle > kf[j + 1][0]) j++;
  const a = kf[j], b = kf[j + 1], u = ease(THREE.MathUtils.clamp((cycle - a[0]) / (b[0] - a[0]), 0, 1));
  const v = a.map((n, i) => THREE.MathUtils.lerp(n, b[i], u));
  robot.root.rotation.y = active ? v[1] : 0.08;
  robot.shoulder.rotation.z = active ? v[2] : -0.42;
  robot.elbow.rotation.z = active ? v[3] : 0.9;
  robot.wrist.rotation.y = active ? v[4] : 0;
  const gripping = active && cycle > 2.0 && cycle < 5.9;
  robot.gripper.scale.x = gripping ? 0.68 : 1.0;
  const lane = cycleIndex % 3;
  const drops = [new THREE.Vector3(15.5, 1.35, 0.7), new THREE.Vector3(17.1, 1.35, 0.7), new THREE.Vector3(18.7, 1.35, 0.7)];
  const pickup = new THREE.Vector3(16.2, 1.45, -3.0);
  const drop = drops[lane];
  if (active && cycle >= 1.9 && cycle <= 5.8) {
    if (cycle >= 2.05 && robotPickIndex >= 0) {
      const picked = beltItems[robotPickIndex];
      picked.divertedAt = Math.min(picked.divertedAt, 93 + cycleIndex * 7.2 + 2.05);
    }
    robotPayload.visible = true;
    const uMove = THREE.MathUtils.clamp((cycle - 2.0) / 3.55, 0, 1);
    robotPayload.position.lerpVectors(pickup, drop, ease(uMove));
    robotPayload.position.y += Math.sin(uMove * Math.PI) * 0.9;
    robotPayload.rotation.y = uMove * Math.PI * 2;
  } else {
    robotPayload.visible = false;
  }
  sortHoppers.forEach((h, i) => {
    const selected = active && cycle > 5.25 && i === lane;
    h.children[0].material = selected ? M.cyan : [M.recycledPP, M.recycledHDPE, M.recycledPET, M.red][i];
  });
}
function updateReprocessing(sec, t) {
  const processTime = sec - 112;
  reprocessParticles.forEach((particle) => {
    const age = processTime - particle.offset;
    const u = age / 13.2;
    const visible = age >= 0 && u <= 1.04 && sec < 141.5;
    particle.flake.visible = visible && u < 0.74;
    particle.pellet.visible = visible && u >= 0.74;
    if (!visible) return;
    const point = reprocessPath.getPointAt(THREE.MathUtils.clamp(u, 0, 1));
    const wobble = Math.sin(t * 3.2 + particle.phase) * 0.035;
    point.y += wobble;
    if (particle.flake.visible) {
      particle.flake.position.copy(point);
      particle.flake.rotation.set(t * 1.7 + particle.phase, t * 2.1 + particle.phase, t * 1.3);
      particle.flake.scale.set(0.8 + 0.25 * Math.sin(particle.phase), 0.48, 1.0);
    } else {
      particle.pellet.position.copy(point);
      particle.pellet.rotation.set(t * 1.3, t * 1.8 + particle.phase, t * 0.8);
      particle.pellet.scale.setScalar(0.82 + 0.16 * Math.sin(particle.phase + t));
    }
  });
}
function updateForge(sec, t) {
  const local = sec - 140;
  const cycle = ((local % 6.0) + 6.0) % 6.0;
  const pressStroke = local >= 0 && local < 20 ? Math.sin((cycle / 6.0) * Math.PI * 2) : 0;
  // Machine motions are phased: mould close / inject / dwell / eject rather
  // than a permanently bobbing machine assembly.
  const lineActive = local >= 0 && local < 20;
  injection.children[4].position.x = lineActive ? -0.18 + 0.18 * (0.5 + 0.5 * Math.sin(cycle * Math.PI / 3)) : -0.18;
  press.children[3].position.y = 1.9 + 0.28 * Math.max(0, pressStroke);
  moldCarrier.rotation.y = lineActive ? Math.sin(t * 0.75) * 0.24 : 0;
  productAnimations.forEach((a, i) => {
    const cycleTime = local - a.delay;
    const u = ease(THREE.MathUtils.clamp(cycleTime / 4.8, 0, 1));
    a.mesh.visible = cycleTime >= 0;
    a.mesh.position.lerpVectors(a.start, a.end, u);
    a.mesh.scale.setScalar(cycleTime >= 0 ? 0.2 + 0.8 * Math.sin(Math.min(1, cycleTime / 1.25) * Math.PI / 2) : 0.001);
    a.mesh.rotation.y = i * 0.22 + (u * 0.2);
  });
}
function updateFlow(t, sec) {
  flowSystems.forEach((s, si) => {
    const windows = [[40,56],[74,93],[112,140],[140,180]]; const [start,end] = windows[si] || [0,TOTAL_DURATION];
    s.parts.forEach((p, i) => { p.visible = sec >= start && sec < end; if (p.visible) p.position.copy(s.curve.getPointAt((t * s.speed + i / s.parts.length) % 1)); });
  });
  statusLights.forEach((l, i) => { const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4 + i)); l.scale.setScalar(0.8 + pulse * 0.35); });
}
let lastExportRenderAt = 0;
function animate(now = performance.now()) {
  requestAnimationFrame(animate);
  const wallDt = Math.min(clock.getDelta(), 0.04);
  let dt = wallDt;
  let exportCompletedAfterRender = false;
  if (state.exporting) {
    // One simulation tick per captured frame. Do not advance the process clock
    // by wall time: if a machine renders slowly, the film lengthens rather than
    // skipping stages or dropping process actions.
    if (now - lastExportRenderAt < 1000 / FPS - 0.5) return;
    lastExportRenderAt = now;
    dt = 1 / FPS;
  }
  if (state.playing && !dragging) {
    state.progress += dt / state.duration;
    if (state.progress >= 1) {
      if (state.exporting) {
        state.progress = 1; state.playing = false; btnPlay.textContent = '▶'; syncUI(true);
        // Stop only after the final frame at t=180s has actually rendered and
        // been requested from the manual capture track.
        exportCompletedAfterRender = true;
      } else {
        state.progress = 0;
      }
    }
    syncUI(false);
  }
  const sec = state.progress * state.duration;
  animationTime = sec;
  const simDt = state.playing ? dt : 0;
  if (state.autoCam) {
    const idx = stageIndexAt(sec); const st = STAGES[idx]; const previous = idx > 0 ? STAGES[idx - 1] : st;
    const stageEnd = idx < STAGE_STARTS.length - 1 ? STAGE_STARTS[idx + 1] : TOTAL_DURATION;
    const transitionLength = idx > 0 ? Math.min(5.5, Math.max(3.5, (stageEnd - STAGE_STARTS[idx]) * 0.28)) : 0;
    const transition = idx > 0 ? ease(THREE.MathUtils.clamp((sec - STAGE_STARTS[idx]) / transitionLength, 0, 1)) : 1;
    cameraGoal.set(...st.camPos); targetGoal.set(...st.camTarget);
    cameraPos.set(...previous.camPos).lerp(cameraGoal, transition);
    cameraTarget.set(...previous.camTarget).lerp(targetGoal, transition);
    if (idx === STAGES.length - 1 && sec > 174) {
      const pullback = ease(THREE.MathUtils.clamp((sec - 174) / 6, 0, 1));
      cameraPos.lerp(new THREE.Vector3(-2, 46, 96), pullback);
      cameraTarget.lerp(new THREE.Vector3(0, 2, 3), pullback);
    }
    // A planned eased camera move keeps neighbouring departments connected;
    // the following damping removes micro-jitter without racing ahead.
    camera.position.lerp(cameraPos, 1 - Math.exp(-3.1 * dt));
    controls.target.lerp(cameraTarget, 1 - Math.exp(-3.4 * dt));
  }
  updateTossers(simDt, sec); updatePeople(sec); updatePatients(sec); updateTrucks(sec, simDt); updateAutoclave(sec, sec);
  updateConveyor(simDt, sec, sec); updateRobot(sec, sec, simDt); updateReprocessing(sec, sec); updateForge(sec, sec); updateFlow(sec, sec);
  controls.update(); renderer.render(scene, camera);
  if (state.exporting && state.captureTrack?.requestFrame) state.captureTrack.requestFrame();
  if (exportCompletedAfterRender) window.dispatchEvent(new Event('hospital-animation-complete'));
}
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
});
window.addEventListener('keydown', e => {
  if (e.key === ' ') { e.preventDefault(); btnPlay.click(); }
  if (e.key === 'ArrowRight') { if (state.duration !== TOTAL_DURATION) setDuration(TOTAL_DURATION); state.progress = Math.min(0.999, (STAGE_STARTS[Math.min(STAGES.length - 1, state.currentStage)] + 0.05) / TOTAL_DURATION); setAutoCam(true); syncUI(true); }
  if (e.key === 'ArrowLeft') { if (state.duration !== TOTAL_DURATION) setDuration(TOTAL_DURATION); state.progress = Math.max(0, (STAGE_STARTS[Math.max(0, state.currentStage - 2)] + 0.05) / TOTAL_DURATION); setAutoCam(true); syncUI(true); }
  if (e.key === 'Escape') modal.classList.remove('open');
});
syncUI(true); animate();


// -----------------------------------------------------------------------------
// Cinematic export bridge. React records this WebGL canvas at native 1080p/720p.
// The scene runs the complete paced 180-second timeline and restores the viewer's
// exact playback position and renderer dimensions when capture ends.
// -----------------------------------------------------------------------------
window.hospitalCircularityScene = {
  canvas: renderer.domElement,
  getProgress: () => state.progress,
  attachCaptureTrack: (track) => { state.captureTrack = track || null; },
  beginExport: ({ width = 1920, height = 1080, duration = TOTAL_DURATION } = {}) => {
    if (state.exporting) throw new Error('A cinematic export is already running.');
    const snapshot = {
      progress: state.progress,
      duration: state.duration,
      playing: state.playing,
      autoCam: state.autoCam,
      pixelRatio: renderer.getPixelRatio(),
      animationTime,
      width: window.innerWidth,
      height: window.innerHeight
    };
    state.exporting = true;
    lastExportRenderAt = 0;
    state.duration = duration;
    state.progress = 0;
    state.playing = true;
    animationTime = 0;
    setAutoCam(true);
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    syncUI(true);
    document.body.classList.add('cinematic-recording');
    return snapshot;
  },
  endExport: (snapshot) => {
    state.exporting = false;
    state.captureTrack = null;
    lastExportRenderAt = 0;
    document.body.classList.remove('cinematic-recording');
    if (snapshot) {
      state.progress = snapshot.progress;
      state.duration = snapshot.duration;
      state.playing = snapshot.playing;
      animationTime = snapshot.animationTime;
      setAutoCam(snapshot.autoCam);
      renderer.setPixelRatio(snapshot.pixelRatio);
      renderer.setSize(window.innerWidth || snapshot.width, window.innerHeight || snapshot.height);
      camera.aspect = (window.innerWidth || snapshot.width) / (window.innerHeight || snapshot.height);
      camera.updateProjectionMatrix();
      btnPlay.textContent = state.playing ? '❚❚' : '▶';
      $('btn-10s').classList.toggle('active', state.duration === 10);
      $('btn-60s').classList.toggle('active', state.duration === TOTAL_DURATION);
      syncUI(true);
    }
  }
};
