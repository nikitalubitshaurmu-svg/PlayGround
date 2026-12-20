const c=document.getElementById('game'),ctx=c.getContext('2d');
let W,H,DPR;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const keys={},world={w:2600,h:2600};
let started=false,paused=false,last=0,time=0,wanted=0,wantedTimer=0,money=250,health=100,ammo=12;
const player={x:1300,y:1300,r:13,a:0,vx:0,vy:0,car:null,weapon:'Fists'};
const cars=[],peds=[],police=[],bullets=[];
const buildings=[];const roadGap=90,block=230;
for(let y=-260;y<world.h+260;y+=block)for(let x=-260;x<world.w+260;x+=block){if(Math.random()<.78)buildings.push({x:x+38,y:y+38,w:154,h:154,hue:180+Math.random()*120,kind:Math.random()<.15?'hotel':'building'})}
const places=[{x:950,y:840,n:'ЛИQUOR МАРКЕТ',c:'#ff6688',type:'shop'},{x:1500,y:1100,n:'НЕON БАНК',c:'#5ad4e9',type:'bank'},{x:1680,y:1550,n:'ПОЛИЦИЯ',c:'#73aaff',type:'police'},{x:820,y:1710,n:'БОЛЬНИЦА',c:'#78dfb8',type:'hospital'},{x:1960,y:760,n:'ПОЖАРНАЯ',c:'#ff9a67',type:'fire'}];
function rndRoadPos(){const lane=(Math.floor(Math.random()*10)+1)*230+roadGap/2;return {x:lane,y:lane}}
for(let i=0;i<34;i++){const side=i%2;cars.push({x:side?rndRoadPos().x:Math.random()*world.w,y:side?Math.random()*world.h:rndRoadPos().y,a:side?Math.PI/2:0,speed:35+Math.random()*55,c:['#ef496d','#43d1cf','#f1b84b','#dfe8ed','#665de8'][i%5],cop:false,occupied:false})}
for(let i=0;i<58;i++){peds.push({x:200+Math.random()*2200,y:200+Math.random()*2200,a:Math.random()*6.28,speed:12+Math.random()*20,tx:0,ty:0,state:'walk',c:['#edba8b','#9d6c50','#f2d2b0','#b98266'][i%4],shirt:['#ed476d','#38b7b2','#e9c555','#7289da'][i%4],talk:Math.random()<.12})}

function screen(){return {x:(player.x-W/2),y:(player.y-H/2)}}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function worldLine(ax,ay,bx,by){ctx.beginPath();ctx.moveTo(ax-W/2+(W/2-player.x),ay-H/2+(H/2-player.y));ctx.lineTo(bx-W/2+(W/2-player.x),by-H/2+(H/2-player.y));ctx.stroke()}
function rectWorld(o){ctx.fillRect(o.x-player.x+W/2,o.y-player.y+H/2,o.w,o.h)}
function draw(){
 const sx=clamp(player.x-W/2,0,world.w-W),sy=clamp(player.y-H/2,0,world.h-H);
 ctx.fillStyle='#77a8a1';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(-sx,-sy);
 ctx.fillStyle='#b6b08e';ctx.fillRect(0,0,world.w,world.h);
 ctx.fillStyle='#2b333a';
 for(let x=-100;x<world.w+100;x+=block){ctx.fillRect(x+roadGap/2,0,block-roadGap,world.h)}
 for(let y=-100;y<world.h+100;y+=block){ctx.fillRect(0,y+roadGap/2,world.w,block-roadGap)}
 ctx.setLineDash([18,22]);ctx.strokeStyle='#c8bd70';ctx.lineWidth=2;
 for(let x=-100;x<world.w+100;x+=block){ctx.beginPath();ctx.moveTo(x+block/2,0);ctx.lineTo(x+block/2,world.h);ctx.stroke()}for(let y=-100;y<world.h+100;y+=block){ctx.beginPath();ctx.moveTo(0,y+block/2);ctx.lineTo(world.w,y+block/2);ctx.stroke()}ctx.setLineDash([]);
 for(const b of buildings){ctx.fillStyle='#18262d';ctx.fillRect(b.x+8,b.y+10,b.w,b.h);ctx.fillStyle=b.kind==='hotel'?'#8a4772':'#38515a';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#dbe7a8';for(let yy=b.y+18;yy<b.y+b.h-10;yy+=28)for(let xx=b.x+16;xx<b.x+b.w-10;xx+=26)if((xx+yy)%5<3)ctx.fillRect(xx,yy,7,12);ctx.fillStyle='#ffb86b22';ctx.fillRect(b.x+5,b.y+5,b.w-10,b.h-10)}
 for(const p of places){ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,26,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(p.n,p.x,p.y-34)}
 ctx.restore();
 drawTraffic();drawPeds();drawBullets();drawPlayer();drawHudMap(sx,sy);
}
function drawTraffic(){for(const car of cars){const x=car.x-player.x+W/2,y=car.y-player.y+H/2;if(x<-80||x>W+80||y<-80||y>H+80)continue;ctx.save();ctx.translate(x,y);ctx.rotate(car.a);ctx.fillStyle='#091119';ctx.fillRect(-23,-13,46,26);ctx.fillStyle=car.c;ctx.fillRect(-20,-11,40,22);ctx.fillStyle='#a9d6df';ctx.fillRect(-5,-9,12,18);ctx.fillStyle='#fff2a0';ctx.fillRect(18,-8,4,5);ctx.fillRect(18,3,4,5);ctx.restore();}}
function drawPeds(){for(const p of peds){const x=p.x-player.x+W/2,y=p.y-player.y+H/2;if(x<-30||x>W+30||y<-30||y>H+30)continue;ctx.save();ctx.translate(x,y);ctx.rotate(p.a);ctx.fillStyle='#1d2429';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.shirt;ctx.fillRect(-6,-3,12,12);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(0,-7,5,0,Math.PI*2);ctx.fill();ctx.restore();if(p.talk&&dist(p,player)<120){ctx.fillStyle='#fff';ctx.font='10px Arial';ctx.textAlign='center';ctx.fillText(['Привет, парень!','Куда так спешишь?','Полиция опять гонится…'][Math.floor(time)%3],x,y-16)}}}
function drawPlayer(){const x=W/2,y=H/2;if(player.car){drawTrafficCar(player.car,x,y)}else{ctx.save();ctx.translate(x,y);ctx.rotate(player.a);ctx.fillStyle=health>30?'#e9d2b7':'#aa5757';ctx.beginPath();ctx.arc(0,-8,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#238f94';ctx.fillRect(-8,-2,16,18);ctx.fillStyle='#f1cf58';ctx.fillRect(-7,15,5,12);ctx.fillRect(2,15,5,12);ctx.fillStyle='#dfe7ea';ctx.fillRect(7,-1,4,8);ctx.restore()}}
function drawTrafficCar(car,x,y){ctx.save();ctx.translate(x,y);ctx.rotate(player.a);ctx.fillStyle='#111';ctx.fillRect(-25,-15,50,30);ctx.fillStyle=car.c||'#ef496d';ctx.fillRect(-22,-13,44,26);ctx.fillStyle='#a9d6df';ctx.fillRect(-7,-10,13,20);ctx.fillStyle='#fff5a3';ctx.fillRect(20,-9,4,6);ctx.fillRect(20,3,4,6);ctx.restore()}
function drawBullets(){for(const b of bullets){const x=b.x-player.x+W/2,y=b.y-player.y+H/2;ctx.fillStyle='#ffe9a6';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill()}}
function drawHudMap(sx,sy){ctx.fillStyle='#10202bd9';ctx.strokeStyle='#5d8a94';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(W-124,26,96,96,12);ctx.fill();ctx.stroke();ctx.save();ctx.beginPath();ctx.roundRect(W-124,26,96,96,12);ctx.clip();ctx.translate(W-124,26);ctx.fillStyle='#26343d';ctx.fillRect(0,0,96,96);ctx.strokeStyle='#5e6869';for(let x=-20;x<120;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,96);ctx.stroke()}for(let y=-20;y<120;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(96,y);ctx.stroke()}ctx.fillStyle='#ff5e94';ctx.beginPath();ctx.arc(48+(player.x-world.w/2)/28,48+(player.y-world.h/2)/28,4,0,7);ctx.fill();ctx.restore()}

function update(dt){if(!started||paused)return;time+=dt;let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 if(dx||dy){const l=Math.hypot(dx,dy);dx/=l;dy/=l;player.a=Math.atan2(dy,dx)}
 if(player.car){player.vx=dx*220;player.vy=dy*220;player.x+=player.vx*dt;player.y+=player.vy*dt;player.car.x=player.x;player.car.y=player.y;player.a=Math.atan2(dy,dx);document.getElementById('speed').textContent=Math.round(Math.hypot(player.vx,player.vy)*.65)+' km/h'}else{player.x+=dx*(keys.ShiftLeft?190:110)*dt;player.y+=dy*(keys.ShiftLeft?190:110)*dt;document.getElementById('speed').textContent=''}
 player.x=clamp(player.x,20,world.w-20);player.y=clamp(player.y,20,world.h-20);
 for(const car of cars){car.x+=Math.cos(car.a)*car.speed*dt;car.y+=Math.sin(car.a)*car.speed*dt;if(car.x<-100)car.x=world.w+100;if(car.x>world.w+100)car.x=-100;if(car.y<-100)car.y=world.h+100;if(car.y>world.h+100)car.y=-100}
 for(const p of peds){p.a+=Math.sin(time+p.x)*.002;p.x+=Math.cos(p.a)*p.speed*dt;p.y+=Math.sin(p.a)*p.speed*dt;if(p.x<100||p.x>world.w-100||p.y<100||p.y>world.h-100)p.a+=Math.PI*.7}
 for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(dist(b,player)>900)b.life=0}
 for(let i=bullets.length-1;i>=0;i--)if(bullets[i].life<=0)bullets.splice(i,1);
 if(wanted>0){wantedTimer-=dt;if(wantedTimer<=0&&dist(player,{x:1300,y:1300})>1){wantedTimer=2}}else wanted=0;
 updateStars();
}
function updateStars(){const stars='';let s='';for(let i=1;i<=6;i++)s+=`<span class="${i<=wanted?'on':''}">★</span>`;document.getElementById('stars').innerHTML=s}
function shoot(){if(!started||player.weapon==='Fists'){toast('Чтобы стрелять — выбери травматический пистолет');return}if(ammo<=0){toast('Патроны закончились');return}ammo--;const a=player.a;bullets.push({x:player.x+Math.cos(a)*20,y:player.y+Math.sin(a)*20,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:.9});wanted=Math.min(6,wanted+.5);wantedTimer=12;toast('Было зафиксировано нарушение!')}
function interact(){if(player.car){player.car.occupied=false;player.car=null;toast('Вы вышли из транспорта');return}let nearest=null,best=60;for(const car of cars){const d=dist(player,car);if(d<best){best=d;nearest=car}}if(nearest){if(nearest.occupied)return;nearest.occupied=true;player.car=nearest;player.weapon='—';wanted=Math.min(6,wanted+(nearest.cop?2:1));wantedTimer=15;toast('Транспорт угнан');return}for(const p of places){if(dist(player,p)<65){if(p.type==='shop'){money-=5;ammo+=5;health=Math.min(100,health+20);toast('Магазин: патроны, вода и еда приобретены')}else if(p.type==='bank'){wanted=Math.min(6,wanted+2);wantedTimer=30;toast('Ограбление банка начато!') }else if(p.type==='hospital'){health=100;toast('Медицинская помощь оказана')}else if(p.type==='police'){wanted=0;money=Math.max(0,money-50);toast('Сдали оружие и оплатили штраф')}else toast(p.n+' — объект доступен');return}}
for(let i=0;i<peds.length;i++){if(dist(player,peds[i])<45){talkPed(peds[i]);return}}
}
function talkPed(p){const lines=['NPC: «Говорят, за ограбление банка охотятся все звёзды».','NPC: «Не ври полицейским — тут слишком строгие правила».','NPC: «Смотри, у больницы можно поправиться».','NPC: «Ночью машинам лучше уходить в тени»'];toast(lines[Math.floor(Math.random()*lines.length)])}
function toast(s){const e=document.getElementById('toast');e.textContent=s;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2200)}
function renderWeaponWheel(){const el=document.getElementById('weapons');el.innerHTML=[['Кулаки','✊','Fists'],['Травмат','▰','Trauma'],['Pistol','⌖','Pistol']].map(([n,i,w])=>`<div class="weapon ${player.weapon===w?'active':''}" data-w="${w}"><i>${i}</i>${n}</div>`).join('');el.querySelectorAll('.weapon').forEach(x=>x.onclick=()=>{if(x.dataset.w==='Pistol'&&ammo<1){toast('Найдите огнестрел в миссиях или ограбьте магазин')}else{player.weapon=x.dataset.w;toast('Выбрано: '+x.dataset.w)}document.getElementById('weaponWheel').classList.remove('open')})}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='Space'){shoot();e.preventDefault()}if(e.code==='KeyQ'){document.getElementById('weaponWheel').classList.toggle('open');renderWeaponWheel()}if(e.code==='Escape'){paused=!paused}});addEventListener('keyup',e=>keys[e.code]=false);
function bindTouch(){document.querySelectorAll('#movePad button').forEach(b=>{const k=b.dataset.key;const on=e=>{e.preventDefault();keys[k]=true};const off=e=>{e.prevent;keys[k]=false};b.addEventListener('touchstart',on,{passive:false});b.addEventListener('touchend',off,{passive:false});b.addEventListener('mousedown',on);b.addEventListener('mouseup',off)})}document.getElementById('interactBtn').onclick=interact;document.getElementById('shootBtn').onclick=shoot;document.getElementById('weaponBtn').onclick=()=>{document.getElementById('weaponWheel').classList.toggle('open');renderWeaponWheel()};bindTouch();document.querySelectorAll('.phoneGrid button').forEach(b=>b.onclick=()=>toast({map:'Карта открыта',missions:'Контакты: Синдикат, Механик, Банк',inventory:'Инвентарь: вода, еда, патроны',phone:'Вызов полиции не доступен'}[b.dataset.app]));
setInterval(()=>{if(started){health=Math.max(40,health-.08);document.getElementById('health').firstElementChild.style.width=health+'%';document.getElementById('money').textContent='$'+money.toLocaleString()}},1000);
document.getElementById('play').onclick=()=>{started=true;document.getElementById('start').classList.add('hidden');toast('Добро пожаловать в Vice Beach');updateStars();renderWeaponWheel()};
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
