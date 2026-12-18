import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
const host=document.getElementById("earth-stage");
if(host){
const fallback=host.querySelector(".weltkugel"),pause=document.getElementById("earth-pause"),reset=document.getElementById("earth-reset");
let renderer,controls,frame=0,stopped=false,visible=true,dragging=false,previous=0;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let paused=reduced.matches;
try{
renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.setClearColor(0x000000,0);
const canvas=renderer.domElement;
canvas.setAttribute("role","img");canvas.setAttribute("aria-label",(document.documentElement.lang === "en" ? "Interactive 3D Earth with natural oceans and continents" : "Interaktive 3D-Erde mit natürlichen Ozeanen und Kontinenten"));
canvas.setAttribute("aria-describedby","earth-help");canvas.tabIndex=0;
canvas.hidden=true;host.append(canvas);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.z=3;
controls=new OrbitControls(camera,canvas);
controls.enableDamping=!paused;controls.dampingFactor=.08;controls.enableZoom=false;controls.enablePan=false;
controls.minPolarAngle=.2;controls.maxPolarAngle=Math.PI-.2;
const texture=await new THREE.TextureLoader().loadAsync(new URL("./images/earth-atmosphere.jpg",import.meta.url).href);
texture.colorSpace=THREE.SRGBColorSpace;
texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const geometry=new THREE.SphereGeometry(1,64,64);
const material=new THREE.MeshStandardMaterial({map:texture,roughness:1,metalness:0});
const earth=new THREE.Mesh(geometry,material);
earth.rotation.set(.05,1.2,.12);scene.add(earth);
const light=new THREE.DirectionalLight(0xffffff,2.4);light.position.set(5,3,5);scene.add(light);
scene.add(new THREE.AmbientLight(0xffffff,.8));
function render(){if(!stopped)renderer.render(scene,camera);}
function updateButton(){host.dataset.motion=paused?"paused":"running";pause.textContent=document.documentElement.lang === "en" ? (paused ? "Resume rotation" : "Pause rotation") : (paused ? "Automatisch drehen" : "Drehung anhalten");pause.setAttribute("aria-pressed",String(paused));}
function shouldRun(){return !stopped&&!paused&&visible&&!document.hidden;}
function stopLoop(){cancelAnimationFrame(frame);frame=0;previous=0;}
function animate(time){
frame=0;if(!shouldRun())return;
const delta=previous?Math.min((time-previous)/1000,.05):0;previous=time;
if(!dragging)earth.rotation.y+=.12*delta;
controls.update(delta);render();frame=requestAnimationFrame(animate);
}
function resume(){stopLoop();if(shouldRun())frame=requestAnimationFrame(animate);else render();}
function resize(){const size=Math.min(host.clientWidth,260);renderer.setSize(size,size);camera.aspect=1;camera.updateProjectionMatrix();render();}
const observer=new ResizeObserver(resize);observer.observe(host);
const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume();});visibility.observe(host);
controls.addEventListener("change",render);
controls.addEventListener("start",()=>{dragging=true;});
controls.addEventListener("end",()=>{dragging=false;});
pause.addEventListener("click",()=>{paused=!paused;controls.enableDamping=!paused;updateButton();resume();});
reset.addEventListener("click",()=>{controls.reset();earth.rotation.set(.05,1.2,.12);render();});
canvas.addEventListener("keydown",event=>{
const moves={ArrowLeft:[0,-.15],ArrowRight:[0,.15],ArrowUp:[-.1,0],ArrowDown:[.1,0]};
const move=moves[event.key];if(!move)return;event.preventDefault();
earth.rotation.x=THREE.MathUtils.clamp(earth.rotation.x+move[0],-Math.PI/3,Math.PI/3);
earth.rotation.y+=move[1];render();
});
reduced.addEventListener("change",()=>{if(reduced.matches){paused=true;controls.enableDamping=false;updateButton();resume();}});
document.addEventListener("visibilitychange",resume);
function showFallback(){
stopped=true;stopLoop();canvas.hidden=true;fallback.hidden=false;host.dataset.engine="fallback";
pause.hidden=true;reset.hidden=true;
}
canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();showFallback();});
window.addEventListener("pageshow",event=>{if(event.persisted)resume();});
window.addEventListener("pagehide",event=>{
if(event.persisted){stopLoop();return;}
stopped=true;stopLoop();observer.disconnect();visibility.disconnect();controls.dispose();
geometry.dispose();material.dispose();texture.dispose();renderer.dispose();
},{once:true});
fallback.hidden=true;canvas.hidden=false;pause.hidden=false;reset.hidden=false;
host.dataset.engine="webgl";host.dataset.motion=paused?"paused":"running";
pause.addEventListener("click",()=>{host.dataset.motion=paused?"paused":"running";});
updateButton();resize();resume();
}catch{
cancelAnimationFrame(frame);
if(renderer){renderer.domElement.remove();renderer.dispose();}
if(controls)controls.dispose();
fallback.hidden=false;host.dataset.engine="fallback";
}
}
