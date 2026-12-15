'use strict';
(function current(){
  const canvas = document.getElementById('wave');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const field = canvas.parentElement;
  const button = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,frame,t=0,last=0,visible=true,paused=reduced.matches;
  let xTilt=0,yTilt=0,tx=0,ty=0;
  const {sin,cos,PI,exp} = Math;
  // Render a folded surface in strips. Both the threads and light pulses follow the same surface.
  function height(x,z) {
    const a = x + .095*z + .014*sin(t*.47+z*2) + xTilt*.018;
    const curl = sin(a*10.45 - 1.56 + .19*sin(t*.45) + z*.55);
    const secondary = cos(x*6.3 + z*3.1 - .48*t);
    const swell = exp(-Math.pow((x-.72)/.34,2));
    return h*(.54 + (.11+.122*swell)*curl + .05*secondary + .15*z
        + .044*cos(a*17+z*1.1-t*.31) + yTilt*.038);
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    xTilt+=(tx-xTilt)*.06;
    yTilt+=(ty-yTilt)*.06;
    const grad=ctx.createLinearGradient(0,0,w,h*.08);
    grad.addColorStop(0,'#277ecc');grad.addColorStop(.31,'#32cbe3');
    grad.addColorStop(.56,'#46ffde');grad.addColorStop(.77,'#52ddea');
    grad.addColorStop(1,'#467aff');
    const aura=ctx.createRadialGradient(w*.68,h*.48,0,w*.68,h*.48,w*.36);
    aura.addColorStop(0,'rgba(0,193,212,.105)');aura.addColorStop(1,'rgba(0,100,180,0)');
    ctx.fillStyle=aura;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    const cols=Math.max(100,Math.floor(w/5.8)),rows=w<650?55:84;
    ctx.strokeStyle=grad;ctx.fillStyle=grad;
    // Background sampling grid and isolated points.
    for(let i=0;i<420;i++){
      const x=(sin(i*32.93+1)*.5+.5)*.84+.16;
      const y=(i*.61803399)%1;
      ctx.globalAlpha=(.09+.07*sin(i*2.1+t))*sin(y*PI);
      ctx.fillRect(w*x,h*y,1.65,1.65);
    }
    for(let i=0;i<rows;i++){
      const v=i/(rows-1),z=2*v-1;
      const alpha=.35+.65*Math.pow(sin(v*PI),.6);
      const line=i%9===0;
      ctx.lineWidth=line?.8:.5;
      ctx.beginPath();
      for(let j=0;j<=cols;j++){
        const u=j/cols;
        ctx.lineTo(u*w,height(u,z));
      }
      ctx.globalAlpha=(line?.31:.115)*alpha;ctx.stroke();
      ctx.globalAlpha=(.52+.28*cos(v*8-t*.4))*alpha;
      const stride=i%3===0?1:2;
      for(let j=0;j<=cols;j+=stride){
        const x=(j+(i%2)*.62+t*1.35%2)/cols;
        const size=(.85+v*.86)*(.92+.25*sin(x*29+z*4-t));
        ctx.fillRect(x*w,height(x,z),size,size);
      }
    }
    // Bright, independently moving paths pick up the light at the front edge.
    for(let i=0;i<9;i++){
      const z=.8*sin(i*1.74+t*.22);
      ctx.beginPath();
      for(let j=0;j<=cols;j++)ctx.lineTo(j*w/cols,height(j/cols,z));
      ctx.strokeStyle=grad;ctx.lineWidth=i%3===0?1.25:.66;ctx.globalAlpha=.33;ctx.stroke();
      let x=((i*.38196+.033*t)%1.06)-.03,y=height(x,z);
      ctx.globalAlpha=.94;
      const glow=ctx.createRadialGradient(x*w,y,0,x*w,y,14);
      glow.addColorStop(0,'#cff');glow.addColorStop(.22,'#4ff9');glow.addColorStop(1,'#15f1d300');
      ctx.fillStyle=glow;ctx.fillRect(x*w-14,y-14,28,28);
      ctx.fillStyle='#dbffff';ctx.beginPath();ctx.arc(x*w,y,2.2,0,2*PI);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  function loop(now) {
    if (now-last>=1000/30){
      t+=Math.min(.06,(now-last)*.001);last=now;paint();
    }
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.hidden=false;
    button.classList.toggle('paused',paused);
    button.title=paused?'Play animation':'Pause animation';
    button.setAttribute('aria-label',button.title);
    if(!paused && visible && !document.hidden){last=performance.now();frame=requestAnimationFrame(loop)}
  }
  function fit(){
    w=field.clientWidth;h=field.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
    if(w&&h)paint();
  }
  field.addEventListener('pointermove',event=>{
    if(paused||event.pointerType==='touch')return;
    const r=field.getBoundingClientRect();
    tx=(event.clientX-r.x)/w-.5;ty=(event.clientY-r.y)/h-.5;
  });
  field.addEventListener('pointerleave',()=>{tx=ty=0});
  button.addEventListener('click',()=>{paused=!paused;sync()});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
  new ResizeObserver(fit).observe(field);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(field);
  document.addEventListener('visibilitychange',sync);
  fit();sync();
})();
