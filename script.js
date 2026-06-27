/* ============ PRELOADER ============ */
window.addEventListener('load', ()=>{
  setTimeout(()=>{
    document.getElementById('preloader').classList.add('done');
  }, 3300);
});

/* ============ CUSTOM CURSOR ============ */
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
window.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';});
function ringLoop(){rx+=(mx-rx)*0.16;ry+=(my-ry)*0.16;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(ringLoop);}
ringLoop();
document.querySelectorAll('a,button,.magnetic,.capsule,.project-cube').forEach(el=>{
  el.addEventListener('mouseenter',()=>ring.classList.add('hovered'));
  el.addEventListener('mouseleave',()=>ring.classList.remove('hovered'));
});

/* ============ MAGNETIC BUTTONS ============ */
document.querySelectorAll('.magnetic').forEach(el=>{
  el.addEventListener('mousemove', e=>{
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    el.style.transform = `translate(${x*0.18}px, ${y*0.28}px)`;
  });
  el.addEventListener('mouseleave', ()=>{ el.style.transform='translate(0,0)'; });
});

/* ============ NAV SCROLL STATE ============ */
const navEl = document.getElementById('mainNav');
window.addEventListener('scroll', ()=>{ navEl.classList.toggle('scrolled', window.scrollY>40); });

/* ============ SCROLL REVEAL ============ */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); } });
},{threshold:0.18});
document.querySelectorAll('.reveal,.reveal-stagger').forEach(el=>io.observe(el));

/* ============ SKILL CAPSULES (data-driven) ============ */
const skills = [
  {name:'JavaScript', level:92, years:'4 yrs', proj:'Used in every Hayah Lab build, from particle systems to interaction logic.'},
  {name:'React', level:80, years:'2 yrs', proj:'Powers HireLab\'s dashboard and component architecture.'},
  {name:'HTML / CSS', level:96, years:'5 yrs', proj:'The foundation of every single-file site Hayah Lab ships.'},
  {name:'PHP', level:70, years:'2 yrs', proj:'Backend logic for early client booking and contact systems.'},
  {name:'MySQL', level:74, years:'2 yrs', proj:'Structured data for HireLab\'s candidate pipeline.'},
  {name:'Git', level:85, years:'3 yrs', proj:'Version control across every lab project, solo or collaborative.'},
  {name:'UI / UX Design', level:90, years:'3 yrs', proj:'Defines the dark-luxury, editorial signature across all builds.'},
  {name:'Motion / GSAP', level:83, years:'2 yrs', proj:'Scroll reveals, magnetic buttons, and the hologram sequences here.'},
];
const grid = document.getElementById('capsuleGrid');
skills.forEach(s=>{
  const el = document.createElement('div');
  el.className = 'capsule';
  el.style.setProperty('--lvl', s.level+'%');
  el.innerHTML = `<div class="glow"></div><h4>${s.name}</h4><div class="bar-track"><div class="bar-fill"></div></div><div class="meta">${s.level}% proficiency · ${s.years}</div><div class="detail"><p>${s.proj}</p></div>`;
  el.addEventListener('click', ()=> el.classList.toggle('open'));
  grid.appendChild(el);
});
const capIO = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting) en.target.classList.add('in'); });
},{threshold:0.3});
setTimeout(()=>document.querySelectorAll('.capsule').forEach(c=>capIO.observe(c)), 50);

/* ============ EASTER EGG: type "hayah" ============ */
let buffer = '';
const toast = document.getElementById('egg-toast');
window.addEventListener('keydown', e=>{
  if(e.key.length===1){ buffer += e.key.toLowerCase(); buffer = buffer.slice(-10); }
  if(buffer.includes('hayah')){
    toast.textContent = "⚡ You found the lab's signature word. Hayah means \"life\" — thanks for looking closely.";
    toast.classList.add('show');
    setTimeout(()=>toast.classList.remove('show'), 4200);
    buffer='';
  }
});

/* ============ AMBIENT MOTION TOGGLE ============ */
let ambientOn = true;
document.getElementById('muteFab').addEventListener('click', ()=>{
  ambientOn = !ambientOn;
  document.getElementById('muteFab').style.opacity = ambientOn ? 1 : .45;
});

/* ============ HANDLE FORM ============ */
function handleSubmit(e){
  e.preventDefault();
  const btn = e.target.querySelector('button');
  const original = btn.textContent;
  btn.textContent = 'Message Sent ✓';
  btn.style.opacity = .7;
  setTimeout(()=>{ btn.textContent = original; btn.style.opacity=1; e.target.reset(); }, 2400);
  return false;
}

/* =====================================================================
   THREE.JS — background particle field (hero + ambient through page)
   ===================================================================== */
const bgCanvas = document.getElementById('bg-canvas');
const renderer = new THREE.WebGLRenderer({canvas:bgCanvas, alpha:true, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth, innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 100);
camera.position.z = 12;

// particle field — "lab data points"
const PCOUNT = 900;
const positions = new Float32Array(PCOUNT*3);
const colorsArr = new Float32Array(PCOUNT*3);
const tealC = new THREE.Color(0x1FB8C9);
const goldC = new THREE.Color(0xD6AE5C);
for(let i=0;i<PCOUNT;i++){
  positions[i*3] = (Math.random()-0.5)*30;
  positions[i*3+1] = (Math.random()-0.5)*18;
  positions[i*3+2] = (Math.random()-0.5)*20 - 4;
  const c = Math.random()>0.5 ? tealC : goldC;
  colorsArr[i*3]=c.r; colorsArr[i*3+1]=c.g; colorsArr[i*3+2]=c.b;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
pGeo.setAttribute('color', new THREE.BufferAttribute(colorsArr,3));
const pMat = new THREE.PointsMaterial({size:0.06, vertexColors:true, transparent:true, opacity:0.75, depthWrite:false});
const particles = new THREE.Points(pGeo, pMat);
scene.add(particles);

// faint connecting lines near center (network feel)
const lineGeo = new THREE.BufferGeometry();
const linePos = [];
for(let i=0;i<60;i++){
  const a = new THREE.Vector3((Math.random()-0.5)*8,(Math.random()-0.5)*5,(Math.random()-0.5)*4);
  const b = a.clone().add(new THREE.Vector3((Math.random()-0.5)*2,(Math.random()-0.5)*2,(Math.random()-0.5)*2));
  linePos.push(a.x,a.y,a.z,b.x,b.y,b.z);
}
lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePos),3));
const lineMat = new THREE.LineBasicMaterial({color:0x1FB8C9, transparent:true, opacity:0.12});
scene.add(new THREE.LineSegments(lineGeo, lineMat));

let scrollY = 0;
window.addEventListener('scroll', ()=>{ scrollY = window.scrollY; });

let t=0;
function animateBG(){
  requestAnimationFrame(animateBG);
  if(!ambientOn){ renderer.render(scene,camera); return; }
  t += 0.0026;
  particles.rotation.y = t*0.4;
  particles.rotation.x = Math.sin(t*0.3)*0.08;
  camera.position.y = -scrollY*0.0012;
  camera.position.x = Math.sin(t*0.5)*0.4;
  renderer.render(scene, camera);
}
animateBG();
window.addEventListener('resize', ()=>{
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

/* =====================================================================
   THREE.JS — Reception "hologram" mini-scene
   ===================================================================== */
(function(){
  const stage = document.getElementById('hologram-stage');
  const w = stage.clientWidth, h = stage.clientHeight;
  const hCam = new THREE.PerspectiveCamera(50, w/h, 0.1, 50);
  hCam.position.set(0,0,6);
  const hScene = new THREE.Scene();
  const hRenderer = new THREE.WebGLRenderer({alpha:true, antialias:true});
  hRenderer.setPixelRatio(Math.min(devicePixelRatio,2));
  hRenderer.setSize(w,h);
  stage.appendChild(hRenderer.domElement);

  const group = new THREE.Group();
  hScene.add(group);

  // core icosahedron wireframe — represents "innovation core"
  const coreGeo = new THREE.IcosahedronGeometry(1.6, 1);
  const coreMat = new THREE.MeshBasicMaterial({color:0x1FB8C9, wireframe:true, transparent:true, opacity:0.55});
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  const coreGeo2 = new THREE.IcosahedronGeometry(1.05, 0);
  const coreMat2 = new THREE.MeshBasicMaterial({color:0xD6AE5C, wireframe:true, transparent:true, opacity:0.5});
  const core2 = new THREE.Mesh(coreGeo2, coreMat2);
  group.add(core2);

  // orbiting rings
  for(let i=0;i<3;i++){
    const ringGeo = new THREE.TorusGeometry(2.2+i*0.35, 0.006, 8, 100);
    const ringMat = new THREE.MeshBasicMaterial({color: i%2===0?0x1FB8C9:0xD6AE5C, transparent:true, opacity:0.35});
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI/2 + i*0.5;
    ring.rotation.y = i*0.7;
    group.add(ring);
  }

  // orbiting points
  const orbCount = 40;
  const orbGeo = new THREE.BufferGeometry();
  const orbPos = new Float32Array(orbCount*3);
  for(let i=0;i<orbCount;i++){
    const a = Math.random()*Math.PI*2;
    const r = 2.4 + Math.random()*0.6;
    orbPos[i*3] = Math.cos(a)*r;
    orbPos[i*3+1] = (Math.random()-0.5)*1.5;
    orbPos[i*3+2] = Math.sin(a)*r;
  }
  orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPos,3));
  const orbMat = new THREE.PointsMaterial({color:0xf0d99a, size:0.05, transparent:true, opacity:0.8});
  const orbPoints = new THREE.Points(orbGeo, orbMat);
  group.add(orbPoints);

  let hov = false;
  stage.addEventListener('mouseenter', ()=>hov=true);
  stage.addEventListener('mouseleave', ()=>hov=false);
  let mxh=0;
  stage.addEventListener('mousemove', e=>{
    const r = stage.getBoundingClientRect();
    mxh = (e.clientX - r.left)/r.width - 0.5;
  });

  function hLoop(){
    requestAnimationFrame(hLoop);
    group.rotation.y += ambientOn ? (0.006 + (hov? mxh*0.02:0)) : 0;
    core.rotation.x += ambientOn? 0.002:0;
    core2.rotation.x -= ambientOn? 0.003:0;
    orbPoints.rotation.y -= ambientOn? 0.004:0;
    hRenderer.render(hScene, hCam);
  }
  hLoop();
  window.addEventListener('resize', ()=>{
    const w2 = stage.clientWidth, h2 = stage.clientHeight;
    hCam.aspect = w2/h2; hCam.updateProjectionMatrix();
    hRenderer.setSize(w2,h2);
  });
})();

/* =====================================================================
   THREE.JS — About "DNA helix" mini-scene
   ===================================================================== */
(function(){
  const stage = document.getElementById('dna-stage');
  const w = stage.clientWidth, h = stage.clientHeight;
  const dCam = new THREE.PerspectiveCamera(50, w/h, 0.1, 50);
  dCam.position.set(0,0,7);
  const dScene = new THREE.Scene();
  const dRenderer = new THREE.WebGLRenderer({alpha:true, antialias:true});
  dRenderer.setPixelRatio(Math.min(devicePixelRatio,2));
  dRenderer.setSize(w,h);
  stage.appendChild(dRenderer.domElement);

  const helix = new THREE.Group();
  dScene.add(helix);
  const strands = 60;
  const colorA = new THREE.Color(0x1FB8C9), colorB = new THREE.Color(0xD6AE5C);
  for(let i=0;i<strands;i++){
    const t = i/strands * Math.PI*4;
    const y = (i/strands)*6 - 3;
    [0,1].forEach(side=>{
      const angle = t + side*Math.PI;
      const x = Math.cos(angle)*1.2;
      const z = Math.sin(angle)*1.2;
      const geo = new THREE.SphereGeometry(0.045, 8, 8);
      const mat = new THREE.MeshBasicMaterial({color: side===0?colorA:colorB, transparent:true, opacity:0.85});
      const sph = new THREE.Mesh(geo, mat);
      sph.position.set(x,y,z);
      helix.add(sph);
    });
    if(i%4===0){
      const angle = t;
      const x1 = Math.cos(angle)*1.2, z1 = Math.sin(angle)*1.2;
      const x2 = Math.cos(angle+Math.PI)*1.2, z2 = Math.sin(angle+Math.PI)*1.2;
      const rungGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([x1,y,z1,x2,y,z2]),3));
      const rungMat = new THREE.LineBasicMaterial({color:0x8b93a0, transparent:true, opacity:0.25});
      helix.add(new THREE.LineSegments(rungGeo, rungMat));
    }
  }

  function dLoop(){
    requestAnimationFrame(dLoop);
    if(ambientOn) helix.rotation.y += 0.006;
    dRenderer.render(dScene, dCam);
  }
  dLoop();
  window.addEventListener('resize', ()=>{
    const w2 = stage.clientWidth, h2 = stage.clientHeight;
    dCam.aspect = w2/h2; dCam.updateProjectionMatrix();
    dRenderer.setSize(w2,h2);
  });
})();

