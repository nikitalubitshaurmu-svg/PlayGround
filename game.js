(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,DPR=1;function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const $=s=>document.querySelector(s),map=document.getElementById('map'),mctx=map.getContext('2d');
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const player={x:520,y:620,a:0,r:9,hp:100,energy:100,money:250,weapon:0,ammo:40,wanted:0,heat:0,inCar:null};
let started=false,paused=false,t=0,shake=0,shopOpen=false,saveNotice=0,missionStage=0;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowered?.()||e.key.toLowerCase()]=true;if(e.key==='q'||e.key==='Q')$('#wheel').style.display='flex';if(e.key==='e'||e.key==='E')interact();if(e.key==='f'||e.key==='F')attack();if(e.key==='g'||e.key==='G')surrender();if(e.key==='Escape')closePanels();});
addEventListener('keyup',e=>{keys[e.key.toLowered?.()||e.key.toLowered()||e.key.toLowerCase()]=false;if(e.key==='q'||e.key==='Q')$('#wheel').style.display='none'});
function closePanels(){shopOpen=false;$('#shop').style.display='none';$('#wheel').style.display='none'}
$('#play').onclick=()=>{$('#start').style.display='none';started=true};

// World: road grid, beach, buildings and points
const WORLD=1800;const roads=[];[300,650,1000,1350,1650].forEach(x=>roads.push({x,y:0,w:70,h:WORLD,v:true}));[280,590,900,1210,1510,1740].forEach(y=>roads.push({x:0,y,w:WORLD,h:70,v:false}));
const buildings=[];for(let y=90;y<WORLD;y+=310)for(let x=90;x<WORLD;x+=350){if(roads.some(r=>r.v&&x>r.x-40&&x<r.x+110)||roads.some(r=>r.v&&x+250>r.x&&x<r.x+70)||roads.some(r=>!r.v&&y>r.y-40&&y<r.y+110))continue;buildings.push({x,y,w:rnd(170,230),h:rnd(150,220),c:['#d87a79','#89aeb0','#d9bb82','#688aa3','#c69d79'][Math.floor(rnd(0,5))]})}
const POIs=[{x:950,y:840,n:'MATEO',t:'mission',c:'#ffd15d'},{x:165,y:760,n:'QUICK MART',t:'shop',c:'#66dfa1'},{x:1435,y:145,n:'AMMU-NATION',t:'gun',c:'#ef8c75'},{x:1250,y:1230,n:'HOSPITAL',t:'health',c:'#f0f1f1'},{x:330,y:1680,n:'POLICE',t:'police',c:'#64b8f4'},{x:960,y:1520,n:'VOLT BANK',t:'bank',c:'#d4b46b'},{x:1570,y:910,n:'FIRE HOUSE',t:'fire',c:'#ea725f'}];

const cars=[],npcs=[],peds=[];for(let i=0;i<35;i++){const vertical=i%2===0;const road=roads[Math.floor(rnd(0,roads.length))];if(vertical)cars.push(makeCar(rnd(20,WORLD),road.x+35,true));else cars.push(makeCar(road.y+35,rnd(20,WORLD),false))}
function makeCar(x,y,vert){return{x,y,a:vert?Math.PI/2:0,s:rnd(35,70),c:['#efb84b','#d84d58','#61a8b7','#ece2c6','#6c7e70','#bc75a1'][Math.floor(rnd(0,6))],traffic:true,vert,occupied:false}}
for(let i=0;i<50;i++)peds.push({x:rnd(100,WORLD-100),y:rnd(100,WORLD-100),tx:rnd(100,WORLD-100),ty:rnd(100,WORLD-100),c:['#b66a45','#e1b58f','#3e6d77','#d3a6a1'][Math.floor(rnd(0,4))],talk:Math.random()<.2,speech:'',busy:0});

function inBuilding(x,y){return buildings.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)}
function collides(x,y,r=9){return inBuilding(x,y)||x<20||x>WORLD-20||y<20||y>WORLD-20}
function roadAt(x,y){return roads.some(r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)}

function interact(){if(!started)return;let nearest=null,dist=999;if(player.inCar){player.inCar.occupied=false;player.inCar=null;toast('Exited vehicle');return}for(const poi of POIs){const d=Math.hypot(poi.x-player.x,poi.y-player.y);if(d<65&&d<dist){nearest=poi;dist=d}}if(nearest){if(nearest.t==='shop'||nearest.t==='gun')openShop(nearest);if(nearest.t==='health'){player.hp=100;toast('Health restored');}if(nearest.t==='police'){$('#prompt').classList.remove('show');toast('Police report cleared')}if(nearest.t==='mission'){missionStage=1;toast('Mateo: Get a car and meet me at the bank')};if(nearest.t==='bank'&&missionStage===1){missionStage=2;player.money+=1500;toast('Job complete · $1,500')};if(nearest.t==='fire')toast('Fire station · rescue mission coming soon')}
else for(const c of cars){if(Math.hypot(c.x-player.x,c.y-player.y)<45){c.occupied=true;player.inCar=c;toast('Vehicle stolen');if(player.wanted<1)wanted(1);break}}}
function openShop(poi){shopOpen=true;$('#shop').style.display='flex';$('#shopTitle').textContent=poi.n;const gun=poi.t==='gun';$('#shopItems').innerHTML=(gun?`<div class="item"><span>Compact pistol · 12 ammo</span><button data-buy="pistol">$450</button></div><div class="item"><span>Ammo · 30 rounds</span><button data-buy="ammo">$80</button></div>`:`<div class="item"><span>Water & snacks</span><button data-buy="food">$12</button></div><div class="item"><span>First aid kit</span><button data-buy="health">$75</button></div><div class="item"><span>Sprunk Cola</span><button data-buy="energy">$8</button></div>`)+`<div class="item"><span>Apartment supplies</span><button data-buy="supply">$30</button></div>`;
$('#shopItems').querySelectorAll('button').forEach(b=>b.onclick=()=>buy(b.dataset.buy));}
$('#closeShop').onclick=closePanels;
function buy(type){const costs={pistol:450,ammo:80,food:12,health:75,energy:8,supply:30};if(player.money<costs[type])return toast('Not enough cash');player.money-=costs[type];if(type==='pistol'){player.weapon=2;player.ammo=12;toast('Compact pistol acquired')}if(type==='ammo'){player.ammo+=30;toast('Ammo loaded')}if(type==='health'){player.hp=100;toast('Health restored')}if(type==='energy'){player.energy=100;toast('Energy restored')}if(type==='food')toast('Groceries stored');if(type==='supply')toast('Apartment supplies purchased')}
function attack(){if(!started||shopOpen)return;if(player.weapon===0){toast('Punch · no weapon');wantedIfCrime(.15);pulsePunch();}else if(player.ammo>0){player.ammo--;wantedIfCrime(.8);for(let i=0;i<4;i++)npcs.push({x:player.x+Math.cos(player.a)*30,y:player.y+Math.sin(player.a)*30,vx:Math.cos(player.a)*rnd(150,260),vy:Math.sin(player.a)*rnd(150,260),life:.8})}}
let punches=[];function pulsePunch(){punches.push({x:player.x+Math.cos(player.a)*28,y:player.y+Math.sin(player.a)*28,r:5,life:.18});wantedIfCrime(.15)}
function wantedIfCrime(chance){if(Math.random()<chance)wanted(Math.max(1,player.wanted))}
function surrender(){if(player.wanted>0){player.wanted=0;player.heat=0;player.money=Math.max(0,player.money-100);toast('Surrendered · fine paid')}}
function wanted(n){player.wanted=cl(player.wanted+n,0,6);player.heat=Math.max(player.heat,player.wanted);toast(player.wanted+' STAR WANTED')}
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}

// Wheel
$('#weapons').onclick=e=>{const wi=e.target.closest('.wi');if(!wi)return;if(wi.classList.contains('locked'))return toast('Weapon not found');player.weapon=+wi.dataset.w;$('#weapons').querySelectorAll('.wi').forEach(x=>x.classList.remove('active'));wi.classList.add('active');$('#wheel').style.display='none'};

const touched={};['tleft','tright','tup','tdown','taction','tshoot'].forEach(id=>{const e=$('#'+id);e.addEventListener('pointerdown',ev=>{ev.prevent();touched[id]=true;if(id==='taction')interact();if(id==='tshoot')attack()});e.addEventListener('pointerup',()=>touched[id]=false);e.addEventListener('pointercancel',()=>touched[id]=false)});

function update(dt){if(!started||shopOpen)return;t+=dt;if(!player.inCar){let dx=(keys.d?1:0)-(keys.a?1:0),dy=(keys.s?1:0)-(keys.w?1:0);if(touched.tright)dx++;if(touched.tleft)dx--;if(touched.tdown)dy++;if(touched.tup)dy--;if(dx||dy){const sp=(keys.shift||touched.tdown||touched.tup)?150:105;let len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;player.a=Math.atan2(dy,dx);let nx=player.x+dx*sp*dt,ny=player.y+dy*sp*dt;if(!collides(nx,player.y))player.x=nx;if(!collides(player.x,ny))player.y=ny;if(keys.shift&&player.energy>0)player.energy-=18*dt;else player.energy=Math.min(100,player.energy+7*dt)}if(!roadAt(player.x,player.y)&&Math.abs(dx)+Math.abs(dy)){} }
else{const c=player.inCar;const acc=keys.w||touched.tup?-1:keys.s||touched.tdown?1:0;const steer=(keys.d||touched.tright?1:0)-(keys.a||touched.tleft?1:0);c.s+=acc*150*dt;c.s*=Math.pow(.985,dt*60);c.s=cl(c.s,-55,190);c.a+=steer*dt*(2.1*cl(Math.abs(c.s)/70,.2,1))*(c.s>=0?1:-1);let nx=c.x+Math.cos(c.a)*c.s*dt,ny=c.y+Math.sin(c.a)*c.s*dt;if(!collides(nx,ny,18)) {c.x=nx;c.y=ny}else c.s*=-.35;player.x=c.x;player.y=c.y;if(c.traffic&&player.wanted<1&&Math.abs(c.s)>30&&Math.random()<.004)wanted(.4)}
// pedestrians
peds.forEach(p=>{if(p.busy>0){p.busy-=dt}else{let dx=p.tx-p.x,dy=p.ty-p.y;if(Math.hypot(dx,dy)<20){p.tx=rnd(80,WORLD-80);p.ty=rnd(80,WORLD-80);p.busy=rnd(0,2)}else{p.x+=dx/Math.hypot(dx,dy)*18*dt;p.y+=dy/Math.hypot(dx,dy)*18*dt;if(inBuilding(p.x,p.y)){p.tx=rnd(80,WORLD-80);p.ty=rnd(80,WORLD-80)}}}});
// traffic
cars.forEach(c=>{if(c.occupied)return;if(c.vert){c.y=(c.y+c.s*dt+WORLD)%WORLD}else c.x=(c.x+c.s*dt+WORLD)%WORLD;if(!c.vert){if(c.x>WORLD-30)c.x=30}else if(c.y>WORLD-30)c.y=30});
// gun projectiles
npcs.forEach(n=>{n.life-=dt;n.x+=n.vx*dt;n.y+=n.vy*dt;n.vx*=.96;n.vy*=.96});npcs=npcs.filter?.(()=>true); // noop
punches.forEach(p=>p.life-=dt);punches=punches.filter(p=>p.life>0);
if(player.wanted>0){player.heat-=dt*.025;if(player.heat<=.2){player.wanted=0;toast('You lost the police')}}
player.energy=cl(player.energy+(roadAt(player.x,player.y)?0:3)*dt,0,100);
}

function roadPath(){ctx.fillStyle='#274650';ctx.fillRect(0,0,WORLD,WORLD);ctx.fillStyle='#e0d18e';ctx.fillRect(0,0,150,WORLD);ctx.fillStyle='#3a9a98';ctx.fillRect(0,0,45,WORLD);ctx.fillStyle='#d9c56f';for(let i=0;i<WORLD;i+=28)ctx.fillRect(75,i,4,14);roads.forEach(r=>{ctx.fillStyle='#555a5b';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeStyle='#c8b978';ctx.lineWidth=2;ctx.setLineDash([12,18]);ctx.beginPath();if(r.v){ctx.moveTo(r.x+r.w/2,r.y);ctx.lineTo(r.x+r.w/2,r.y+r.h)}else{ctx.moveTo(r.x,r.y+r.h/2);ctx.lineTo(r.x+r.w,r.y+r.h/2)}ctx.stroke();ctx.setLineDash([])});
// buildings
buildings.forEach(b=>{ctx.fillStyle=b.c;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#ffffff22';for(let x=b.x+12;x<b.x+b.w-8;x+=28)for(let y=b.y+12;y<b.y+b.h-8;y+=30)ctx.fillRect(x,y,14,13);ctx.fillStyle='#0002';ctx.fillRect(b.x+b.w-12,b.y+10,12,b.h-20)});
POIs.forEach(p=>{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#18313a';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(p.n,p.x,p.y-22);ctx.textAlign='left'});
}

function render(){ctx.save();ctx.clearRect(0,0,W,H);const camx=cl(player.x-W/2,0,WORLD-W),camy=cl(player.y-H/2,0,WORLD-H);ctx.translate(-camx,-camy);roadPath();peds.forEach(p=>{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,5,0,6.28);ctx.fill();if(p.talk&&Math.random()<.002){ctx.fillStyle='#fff';ctx.font='10px Arial';ctx.fillText(['Nice ride.','Long day, brother.','Police were here.','Watch the traffic.'][Math.floor(rnd(0,4))],p.x+8,p.y-8)}});cars.forEach(c=>drawCar(c));punches.forEach(p=>{ctx.fillStyle='#ffe3b8';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});npcs.forEach(n=>{ctx.fillStyle='#ffcf70';ctx.fillRect(n.x-2,n.y-2,4,4)});
ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);ctx.fillStyle='#f1c8a4';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.fillStyle='#1d6070';ctx.fillRect(-6,-7,12,14);ctx.fillStyle='#12181b';ctx.fillRect(-4,7,4,10);ctx.fillRect(2,7,4,10);ctx.restore();ctx.restore();drawMinimap(camx,camy);updateHud();}
function drawCar(c){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);ctx.fillStyle='#1118';ctx.fillRect(-16,-10,34,23);ctx.fillStyle=c.c;ctx.fillRect(-17,-10,34,20);ctx.fillStyle='#16313a';ctx.fillRect(-7,-8,14,16);ctx.fillStyle='#111';ctx.fillRect(-13,-13,7,3);ctx.fillRect(7,-13,7,3);ctx.fillRect(-13,10,7,3);ctx.fillRect(7,10,7,3);ctx.restore()}
function drawMinimap(){mctx.clearRect(0,0,150,150);mctx.fillStyle='#183b43';mctx.fillRect(0,0,150,150);const scale=.075,mx=player.x*scale,my=player.y*scale;mctx.save();mctx.translate(75-mx,75-my);roads.forEach(r=>{mctx.fillStyle='#617177';mctx.fillRect(r.x*scale,r.y*scale,r.w*scale,r.h*scale)});POIs.forEach(p=>{mctx.fillStyle=p.c;mctx.beginPath();mctx.arc(p.x*scale,p.y*scale,3,0,7);mctx.fill()});mctx.restore();mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(75,66);mctx.lineTo(69,80);mctx.lineTo(81,80);mctx.fill()}
function updateHud(){$('#money').textContent='$'+String(Math.floor(player.money)).padStart(6,'0');let s='';for(let i=1;i<=6;i++)s+=`<span class="${i<=player.wanted?'on':''}">★</span>`;$('#stars').innerHTML=s;$('#hpbar').style.width=player.hp+'%';$('#energybar').style.width=player.energy+'%';$('#weaponName').textContent=['FIST','TRAMATIC PISTOL','COMPACT PISTOL'][player.weapon];$('#ammo').textContent=player.weapon?' / '+player.ammo:'';let mt='Meet Mateo at the marina',md='0.6 mi';if(missionStage===1){mt='Get to the bank';const p=POIs.find(x=>x.t==='bank');md=(Math.hypot(p.x-player.x,p.y-player.y)/100).toFixed(1)+' mi'}if(missionStage===2){mt='Job complete';md='Reward collected'}$('#missionTitle').textContent=mt;$('#missionDist').textContent=md;
let nearest=0,txt='';for(const p of POIs){let d=Math.hypot(p.x-player.x,p.y-player.y);if(d<65&&d<100){nearest=d;txt=p.t==='shop'||p.t==='gun'?`E · OPEN ${p.n}`:p.t==='mission'?'E · TALK':'E · INTERACT'}}if(!nearest){for(const c of cars){if(!c.occupied&&Math.hypot(c.x-player.x,c.y-player.y)<45)txt='E · STEAL VEHICLE'}}if(txt)$('#prompt').textContent=txt,$('#prompt').classList.add('show');else $('#prompt').classList.remove('show')}
let last=performance.now();function loop(now){let dt=Math.min(.033,(now-last)/1000);last=now;update(dt);render();requestAnimationFrame(loop)}requestAnimationFrame(loop);
})();