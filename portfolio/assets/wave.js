'use strict';
(function signal(){
  const svg=document.getElementById('pulse'),toggle=document.querySelector('.motion');
  const prefers=window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused=prefers.matches,visible=true;
  // Keep the layer stack square as the space between the ports changes.
  const color=['#38e1ff','#8eaeff','#a78bfa','#6e9bff','#38e1ff','#ff833d'];
  const glow=`<defs>
    <linearGradient id="current"><stop stop-color="#6e9bff"/><stop offset=".47" stop-color="#38e1ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
    <linearGradient id="top" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#9ef5ff"/><stop offset=".38" stop-color="#2b72ff"/><stop offset="1" stop-color="#122cab"/></linearGradient>
    <linearGradient id="middle" x2="1" y2=".4"><stop stop-color="#4c90ff"/><stop offset=".6" stop-color="#2747d6"/><stop offset="1" stop-color="#36d7ff"/></linearGradient>
    <linearGradient id="lower"><stop stop-color="#152570"/><stop offset=".5" stop-color="#2043e0"/><stop offset="1" stop-color="#11216b"/></linearGradient>
    <linearGradient id="side"><stop stop-color="#3861ff"/><stop offset=".49" stop-color="#1934a5"/><stop offset=".51" stop-color="#0a257e"/><stop offset="1" stop-color="#2a55da"/></linearGradient>
    <radialGradient id="aura"><stop stop-color="#2c89ff" stop-opacity=".75"/><stop offset="1" stop-color="#2b59ff" stop-opacity="0"/></radialGradient>
  </defs>`;
  function light(path,tone,delay,duration,reverse=false){
    const travel=`<animateMotion path="${path}" dur="${duration}s" begin="${delay}s" repeatCount="indefinite" ${reverse?'keyPoints="1;0" keyTimes="0;1" calcMode="linear"':'calcMode="paced"'}/>`;
    return `<g>${travel}<circle r="9" fill="${tone}" opacity=".10"/><circle r="5" fill="${tone}" opacity=".38"/><circle r="2.4" fill="#fff"/></g>`;
  }
  function draw(){
    const size=svg.getBoundingClientRect();
    if(!size.width||!size.height)return;
    const w=198*size.width/size.height,c=w/2,scale=Math.min(1.08,w/370),offset=scale*67;
    svg.setAttribute('viewBox',`0 0 ${w} 198`);
    let out=glow+`<ellipse cx="${c}" cy="99" rx="${Math.min(c,221)}" ry="99" fill="url(#aura)"/>`;
    // Each branch connects an actual technology or business outcome to the center.
    for(let i=0;i<6;i++){
      const right=i>=3,d=right?-1:1,start=right?w:0,line=i%3-1,y=99+line*68;
      const x=u=>start+d*u*(c-offset);
      const a=c-offset;
      const id='wire-'+i;
      const path=line?`M${start},${y} H${x(.31)} C${x(.55)},${y} ${x(.52)},${99+line*13*scale} ${x(.8)},${99+line*13*scale} L${x(1.16)},${99+line*13*scale}`:
        `M${start} 99 H${x(.15)} q${a*d*.017} 0 ${a*d*.024} ${-3*scale}t${a*d*.05} 0Q${x(.24)} 99 ${x(.255)} 99H${x(.33)} L${x(.365)} ${99+6*scale} ${x(.396)} ${99-34*scale} ${x(.428)} ${99+26*scale} ${x(.46)} 99 H${x(.5)} C${x(.55)} 99 ${x(.54)} ${99-8*scale} ${x(.59)} ${99-8*scale} S${x(.64)} 99 ${x(.67)} 99 H${x(1.1)}`;
      const signal=right?`M${x(1.12)} ${99+line*13*scale} H${x(.8)} C${x(.52)},${99+line*13*scale} ${x(.55)},${y} ${x(.31)},${y} H${start}`:path;
      const hue=color[i];
      out+=`<g class="wire" id="${id}" stroke="${hue}" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${path}" opacity=".12" stroke-width="8"/><path d="${path}" opacity=".25" stroke-width="4"/>
      <path d="${path}" stroke-width="${line?1.25:1.65}" opacity="${line?.83:1}"/>
      <path d="${path}" stroke="#fff" stroke-width="1.5" stroke-dasharray="26 250" class="dash ${right?'reverse':''}" opacity=".8"/>
      <circle cx="${start+d*3.5}" cy="${y}" r="3.2" fill="#0b1430" stroke-width="1.8"/>
      </g>`;
      if(right&&!line)out+=light(path,hue,-.5,2.8,true);
      else out+=light(signal,hue,[-.6,-1.6,-2.3,-1,0,-.2][i],2.85);
      if(line&&w>510)out+=`<g fill="${hue}" opacity=".8"><circle r="2" cx="${x(.66)}" cy="${99+line*68}"/><circle r="1.3" cx="${x(.87)}" cy="${99+line*50}"/><path d="M${x(.88)-3} ${99+line*73}h6m-3 -3v6" stroke="${hue}"/></g>`;
    }
    const face="M-67 -3 -5 -34 Q0 -36 5 -34 L67 -3 Q72 0 67 3 L5 34 Q0 36 -5 34 L-67 3 Q-72 0 -67 -3Z";
    const side="M-69 0V8 Q-69 10 -65 12 L-4 42 Q0 44 4 42 L65 12 Q69 10 69 8 V0Z";
    const layer=(dy,name,edge,logo='')=>`<g transform="translate(0,${dy})"><g class="slab ${name}">
      <path d="${side}" fill="url(#side)" stroke="${edge}" stroke-width=".95"/>
      <path d="${face}" stroke="${edge}" stroke-width="1.5" fill="url(#${name})"/>
      <path d="${face}" transform="scale(.875)" stroke="#d6fdff" stroke-opacity=".48" fill="none" stroke-width=".8"/>
      ${logo}<path d="m-46 18 24 12" stroke="${edge}" opacity=".45"/>
      <circle cx="55" cy="11.5" r="1.5" fill="#fff"/><circle cx="49" cy="14.5" r="1.5" fill="${edge}"/>
    </g></g>`;
    const logo=`<g stroke="white" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-31 0H-17L-10-8 -1 12 9-14 16 0H30"/></g>`;
    out+=`<g transform="translate(${c} 99) scale(${scale})">
      <g stroke="#6e9bff" fill="none" opacity=".6"><circle r="86" stroke-dasharray="1 4.5"/><circle r="78" opacity=".4"/>
      <g class="orbit" stroke="#38e1ff" stroke-width="2"><circle r="86" stroke-dasharray="18 252"/><circle cx="86" r="2.5" fill="#fff"/></g></g>
      ${layer(23,'lower','#6e9bff')}${layer(-3,'middle','#38e1ff')}${layer(-29,'top','#b3f9ff',logo)}
    </g>`;
    svg.innerHTML=out;
    playState();
  }
  function playState(){
    const stop=paused||!visible;
    if(stop)svg.pauseAnimations();else svg.unpauseAnimations();
    document.documentElement.classList.toggle('motion-off',paused);
    svg.classList.toggle('stopped',stop);
    const name=paused?'Play animation':'Pause animation';
    toggle.title=name;toggle.setAttribute('aria-label',name);
    toggle.classList.toggle('paused',paused);
    toggle.querySelector('em').textContent=paused?'Play motion':'Pause motion';
  }
  const footer=document.getElementById('trace');
  footer.innerHTML=`<svg width="100%" height="38"><defs><pattern id="beats" width="176" height="38" patternUnits="userSpaceOnUse"><path d="M0 19H43q4 0 6-2t7 0t6 2h13l4 3 5-18 5 30 4-15h8c8 0 7-5 15-5s7 5 17 5h43" stroke="#6e9bff" stroke-width="1.6" stroke-linejoin="round" fill="none"/></pattern></defs><rect width="100%" height="38" fill="url(#beats)"/></svg>`;
  toggle.hidden=false;
  toggle.onclick=()=>{paused=!paused;playState()};
  prefers.addEventListener('change',event=>{paused=event.matches;playState()});
  const ports=[...document.querySelectorAll('.port')];
  ports.forEach((port,i)=>{
    for(const event of ['mouseenter','focus','mouseleave','blur'])port.addEventListener(event,()=>{
      const wire=document.getElementById('wire-'+i);
      if(wire)wire.classList.toggle('hot',event==='mouseenter'||event==='focus');
    });
  });
  draw();
  new ResizeObserver(draw).observe(svg);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playState()}).observe(svg);
  const vals=[...document.querySelectorAll('[data-count]')];
  if(!paused){
    const t0=performance.now();
    function count(t){
      const k=paused?1:Math.min(1,Math.max(0,(t-t0)/900));
      vals.forEach(el=>el.textContent=Math.round(Number(el.dataset.count)*(1-(1-k)**4)));
      if(k<1)requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
})();
