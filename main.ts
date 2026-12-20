// Sky Rings — an original offline flight game.
// Controls: Arrow keys / WASD to steer, Space to boost, P pause, R restart. Touch: drag to steer.
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d')!;
document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.style.background = '#87b7e8';
document.body.appendChild(canvas);
let W = 0, H = 0;
function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

type Ring = { x:number; y:number; r:number; z:number; passed:boolean };
type Cloud = { x:number; y:number; s:number; v:number };
type Bird = { x:number; y:number; v:number; flap:number };
const keys = new Set<string>();
addEventListener('keydown', e => { keys.add(e.key.toLowerCase()); if(e.key===' ') e.preventDefault(); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
let touchX = -1, touchY = -1;
canvas.addEventListener('pointermove', e => { if(e.buttons){ touchX=e.clientX; touchY=e.clientY; }});
canvas.addEventListener('pointerdown', e => { touchX=e.clientX; touchY=e.clientY; });
canvas.addEventListener('pointerup', () => { touchX=-1; });

let plane = { x:0.5, y:0.55, vx:0, vy:0, bank:0 };
let rings: Ring[] = [], clouds: Cloud[] = [], birds: Bird[] = [];
let score=0, combo=0, lives=3, speed=1, dist=0, over=false, paused=false, shake=0, flash=0, best=Number(localStorage.getItem('sky-rings-best')||0);
function spawnRing(){ rings.push({x:0.15+Math.random()*0.7, y:0.2+Math.random()*0.55, r:0.055+Math.random()*0.03, z:1, passed:false}); }
for(let i=0;i<28;i++) clouds.push({x:Math.random(), y:Math.random()*0.8, s:30+Math.random()*90, v:0.2+Math.random()*0.6});
function reset(){ plane={x:0.5,y:0.55,vx:0,vy:0,bank:0}; rings=[]; birds=[]; score=0; combo=0; lives=3; speed=1; dist=0; over=false; for(let i=0;i<5;i++){spawnRing(); rings[i].z=0.2+i*0.2;} }
reset();
addEventListener('keydown', e=>{ const k=e.key.toLowerCase(); if(k==='p') paused=!paused; if(k==='r') reset(); });

function drawPlane(x:number,y:number,s:number,bank:number){
  ctx.save(); ctx.translate(x,y); ctx.rotate(bank); ctx.scale(s,s);
  ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(6,26,44,8,0,0,7); ctx.fill();
  const grad=ctx.createLinearGradient(-50,0,60,0); grad.addColorStop(0,'#d64545'); grad.addColorStop(0.55,'#f4f6f8'); grad.addColorStop(1,'#2f6fb2');
  ctx.fillStyle=grad; ctx.beginPath(); ctx.moveTo(62,0); ctx.quadraticCurveTo(30,-13,-18,-10); ctx.lineTo(-46,-26); ctx.lineTo(-38,-4); ctx.lineTo(-52,12); ctx.lineTo(-30,12); ctx.quadraticCurveTo(25,16,62,0); ctx.fill();
  ctx.fillStyle='#245a8f'; ctx.beginPath(); ctx.moveTo(-6,4); ctx.lineTo(-34,34); ctx.lineTo(-12,36); ctx.lineTo(18,8); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#7fc4e8'; ctx.beginPath(); ctx.ellipse(24,-6,17,7,-0.15,0,7); ctx.fill();
  ctx.strokeStyle='rgba(40,60,80,0.55)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(64,-18); ctx.lineTo(64,18); ctx.stroke();
  ctx.restore();
}
function frame(t:number){
  requestAnimationFrame(frame);
  const dt = Math.min(0.033, 1/60);
  if(!paused && !over){
    const boost = keys.has(' ') ? 1.7 : 1;
    speed = Math.min(2.6, 1 + dist/900) * boost;
    dist += dt*22*speed;
    const ax = (keys.has('arrowright')||keys.has('d')?1:0) - (keys.has('arrowleft')||keys.has('a')?1:0);
    const ay = (keys.has('arrowdown')||keys.has('s')?1:0) - (keys.has('arrowup')||keys.has('w')?1:0);
    plane.vx += ax*dt*2.4; plane.vy += ay*dt*2.0;
    if(touchX>=0){ plane.vx += ((touchX/W)-plane.x)*dt*7; plane.vy += ((touchY/H)-plane.y)*dt*7; }
    plane.vx*=0.92; plane.vy*=0.92;
    plane.x=Math.max(0.05,Math.min(0.95,plane.x+plane.vx*dt));
    plane.y=Math.max(0.1,Math.min(0.9,plane.y+plane.vy*dt));
    plane.bank += ((plane.vx*0.55)-plane.bank)*0.12;
    if(Math.random()<dt*0.55) spawnRing();
    if(Math.random()<dt*0.35) birds.push({x:1.05,y:0.15+Math.random()*0.5,v:0.12+Math.random()*0.1,flap:Math.random()*7});
    for(const r of rings){
      r.z -= dt*0.28*speed;
      if(!r.passed && r.z<0.06){
        r.passed=true;
        const d=Math.hypot(plane.x-r.x,(plane.y-r.y)*H/W);
        if(d<r.r){ combo++; score+=100*combo; flash=1; } else { combo=0; lives--; shake=1; if(lives<=0){ over=true; best=Math.max(best,score); localStorage.setItem('sky-rings-best',String(best)); } }
      }
    }
    rings=rings.filter(r=>r.z>-0.1);
    for(const b of birds){ b.x-=dt*b.v*speed; b.flap+=dt*14; }
    birds=birds.filter(b=>b.x>-0.05);
    for(const c of clouds){ c.x-=dt*0.015*c.v*speed; if(c.x<-0.15){c.x=1.1;c.y=Math.random()*0.8;} }
    shake*=0.88; flash*=0.9;
  }
  const sky=ctx.createLinearGradient(0,0,0,H); sky.addColorStop(0,'#5fa8dd'); sky.addColorStop(0.55,'#a8d4f0'); sky.addColorStop(1,'#e8f4e4');
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  ctx.save(); if(shake>0.02) ctx.translate((Math.random()-0.5)*14*shake,(Math.random()-0.5)*10*shake);
  ctx.fillStyle='#fff3b0'; ctx.beginPath(); ctx.arc(W*0.86,H*0.14,42,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.85)';
  for(const c of clouds){ ctx.beginPath(); ctx.ellipse(c.x*W,c.y*H,c.s,c.s*0.32,0,0,7); ctx.ellipse(c.x*W+c.s*0.5,c.y*H+6,c.s*0.7,c.s*0.26,0,0,7); ctx.fill(); }
  // distant mountains and ground
  ctx.fillStyle='#7ba7c9'; ctx.beginPath(); ctx.moveTo(0,H*0.78);
  for(let i=0;i<=10;i++) ctx.lineTo(W*i/10, H*(0.78-((i%3)*0.05+0.03)));
  ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.fill();
  ctx.fillStyle='#69a85f'; ctx.fillRect(0,H*0.9,W,H*0.1);
  ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=3;
  for(let i=0;i<8;i++){ const y=H*0.9+((dist*8+i*26)%(H*0.1)); ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  // rings, far to near
  for(const r of [...rings].sort((a,b)=>b.z-a.z)){
    const scale=1-r.z*0.75, x=r.x*W, y=r.y*H, rad=r.r*W*scale;
    ctx.strokeStyle=r.passed?'rgba(120,200,120,0.5)':'#ffb703'; ctx.lineWidth=Math.max(3,12*scale);
    ctx.beginPath(); ctx.arc(x,y,rad,0,7); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.75)'; ctx.lineWidth=Math.max(1,3*scale);
    ctx.beginPath(); ctx.arc(x,y,rad,Math.PI*1.05,Math.PI*1.55); ctx.stroke();
  }
  ctx.strokeStyle='#33475b'; ctx.lineWidth=2.5;
  for(const b of birds){ const x=b.x*W,y=b.y*H,f=Math.sin(b.flap)*7; ctx.beginPath(); ctx.moveTo(x-13,y+f); ctx.quadraticCurveTo(x-4,y-5,x,y); ctx.quadraticCurveTo(x+4,y-5,x+13,y+f); ctx.stroke(); }
  drawPlane(plane.x*W, plane.y*H, Math.max(0.7,W/1100), plane.bank);
  if(flash>0.05){ ctx.fillStyle=`rgba(255,215,80,${flash*0.25})`; ctx.fillRect(0,0,W,H); }
  ctx.restore();
  // HUD
  ctx.fillStyle='rgba(15,35,55,0.55)'; ctx.beginPath(); ctx.roundRect(16,16,300,96,14); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='bold 26px system-ui,sans-serif'; ctx.fillText(`Score ${score}`,34,52);
  ctx.font='18px system-ui,sans-serif'; ctx.fillText(`Combo x${Math.max(1,combo)}   Lives ${'♥'.repeat(Math.max(0,lives))}`,34,82);
  ctx.fillStyle='rgba(15,35,55,0.45)'; ctx.beginPath(); ctx.roundRect(W-330,16,314,58,14); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='16px system-ui,sans-serif'; ctx.fillText('方向键/WASD 驾驶 · 空格加速',W-308,42); ctx.fillText('穿过金环得分，漏环扣命',W-308,64);
  ctx.font='bold 30px system-ui,sans-serif'; ctx.fillStyle='rgba(255,255,255,0.92)'; ctx.fillText('SKY RINGS',34,H-28);
  if(paused||over){
    ctx.fillStyle='rgba(10,25,40,0.55)'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='bold 52px system-ui,sans-serif';
    ctx.fillText(over?'飞行结束':'已暂停',W/2,H/2-20);
    ctx.font='22px system-ui,sans-serif';
    ctx.fillText(over?`得分 ${score} · 最高 ${best} · 按 R 再飞一次`:'按 P 继续',W/2,H/2+28);
    ctx.textAlign='left';
  }
}
requestAnimationFrame(frame);
