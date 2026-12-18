import * as THREE from 'three';
const host=document.getElementById("earth-stage");
if(host){
const fallback=host.querySelector(".weltkugel");
let renderer,frame=0,stopped=false,visible=true,previous=0;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let paused=reduced.matches;
try{
renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.setClearColor(0x000000,0);
const canvas=renderer.domElement;
canvas.setAttribute("role","img");canvas.setAttribute("aria-label",(document.documentElement.lang === "en" ? "Rotating 3D Earth with natural oceans and continents" : "Rotierende 3D-Erde mit natürlichen Ozeanen und Kontinenten"));
canvas.hidden=true;host.append(canvas);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.z=3;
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
function updateMotion(){host.dataset.motion=paused?"paused":"running";}
function shouldRun(){return !stopped&&!paused&&visible&&!document.hidden;}
function stopLoop(){cancelAnimationFrame(frame);frame=0;previous=0;}
function animate(time){
frame=0;if(!shouldRun())return;
const delta=previous?Math.min((time-previous)/1000,.05):0;previous=time;
earth.rotation.x=(earth.rotation.x+.045*delta)%(Math.PI*2);
earth.rotation.y=(earth.rotation.y+.12*delta)%(Math.PI*2);
earth.rotation.z=(earth.rotation.z+.025*delta)%(Math.PI*2);
render();frame=requestAnimationFrame(animate);
}
function resume(){stopLoop();if(shouldRun())frame=requestAnimationFrame(animate);else render();}
function resize(){const size=Math.min(host.clientWidth,340);renderer.setSize(size,size);camera.aspect=1;camera.updateProjectionMatrix();render();}
const observer=new ResizeObserver(resize);observer.observe(host);
const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume();});visibility.observe(host);
reduced.addEventListener("change",()=>{paused=reduced.matches;updateMotion();resume();});
document.addEventListener("visibilitychange",resume);
function showFallback(){
stopped=true;stopLoop();canvas.hidden=true;fallback.hidden=false;host.dataset.engine="fallback";
host.dataset.motion="fallback";
}
canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();showFallback();});
window.addEventListener("pageshow",event=>{if(event.persisted)resume();});
window.addEventListener("pagehide",event=>{
if(event.persisted){stopLoop();return;}
stopped=true;stopLoop();observer.disconnect();visibility.disconnect();
geometry.dispose();material.dispose();texture.dispose();renderer.dispose();
},{once:true});
fallback.hidden=true;canvas.hidden=false;
host.dataset.engine="webgl";host.dataset.motion=paused?"paused":"running";
updateMotion();resize();resume();
}catch{
cancelAnimationFrame(frame);
if(renderer){renderer.domElement.remove();renderer.dispose();}
fallback.hidden=false;host.dataset.engine="fallback";
}
}
