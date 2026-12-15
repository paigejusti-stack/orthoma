'use strict';
(function workbench(){
  const $=id=>document.getElementById(id);
  const modules=Array.from(document.querySelectorAll('.skills details'));
  const area=$('lab-content'),mobile=matchMedia('(max-width:820px)');
  let running,active,chosen=0;
  const rows=[['V01',24],['V02',42],['V03',null],['V04',-8],['V05',31],['V06',45]];
  const reasons=n=>n===null?'Missing':n<0?'Negative':'Eligible';
  const tag=(title,value,cl='')=>`<div class="lab-row ${cl}"><span>${title}</span><b>${value}</b></div>`;
  const action=(title,id)=>`<button type="button" class="btn primary" id="${id}">${title}<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg></button>`;
  const lead=(title,detail)=>`<h3>${title}</h3><p>${detail}</p>`;
  function ingest(){
    area.innerHTML=lead('A daily visit file','Which wait times belong in the report? Run the eligibility check on six sample visits.')+`<div class="batch">${rows.map(([id,value])=>`<div><small>${id}</small><b>${value===null?'—':value}</b></div>`).join('')}</div>
      <div class="pipeline"><div>Read file</div><div>Validate</div><div>Report</div></div>
      <div class="lab-result" role="status" id="batch-status">Wait times in minutes. Blank and negative values need review.</div>${action('Run sample pipeline','run-pipe')}`;
    const button=$('run-pipe'),boxes=Array.from(area.querySelectorAll('.batch div')),steps=Array.from(area.querySelectorAll('.pipeline div'));
    button.onclick=()=>{
      const valid=rows.filter(r=>reasons(r[1])==='Eligible');
      const total=valid.reduce((sum,row)=>sum+row[1],0);
      const notes=[`Read ${rows.length} rows from the source file.`,`${valid.length} eligible visits. V03 is missing a time and V04 has a negative wait.`,`${valid.length} eligible visits average ${(total/valid.length).toFixed(1)} minutes. ${rows.length-valid.length} records need review.`];
      button.disabled=true;button.firstChild.textContent='Running…';
      boxes.concat(steps).forEach(box=>box.className='');
      function advance(i){
        steps[i].className='done';
        if(i===1)boxes.forEach((box,j)=>{box.className=reasons(rows[j][1])==='Eligible'?'valid':'invalid'});
        $('batch-status').textContent=notes[i];
        if(i<2)running=setTimeout(()=>advance(i+1),document.documentElement.classList.contains('motion-off')?0:700);
        else{button.disabled=false;button.firstChild.textContent='Run again'}
      }
      advance(0);
    };
  }
  function model(){
    area.innerHTML=lead('How many visits?','This example has three visits and four claims. One visit has two claims.')+
      '<div class="lab-lines">'+tag('Visit 01','Claim 01 · Claim 02','warn')+tag('Visit 02','Claim 03')+tag('Visit 03','Claim 04')+'</div>'+
      '<div class="binary"><button aria-pressed="true">Joined rows</button><button aria-pressed="false">Unique visits</button></div><div class="lab-result" id="row-count" role="status"></div>';
    const buttons=Array.from(area.querySelectorAll('.binary button'));
    function select(i){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      $('row-count').textContent=i?'3 visits. Each visit counts once, regardless of how many claims it has.':'4 rows. Counting rows as visits overstates volume by 33%.';
    }
    buttons.forEach((b,i)=>b.onclick=()=>select(i));
    select(0);
  }
  function quality(){
    const fields=[['Minutes to provider','Arrival and provider timestamps','Exclude null and negative waits','Median wait in minutes'],['Lead conversion','Lead ID and conversion flag','Count each lead once','Converted leads ÷ total leads'],['Open balance','Outstanding amount per claim','Keep open claims at claim level','Total outstanding balance']];
    area.innerHTML=lead('Trace a metric','Follow a field through its definition, quality check and use in a report.')+
      `<label for="field-choice">Business definition</label><select id="field-choice">${fields.map(([name])=>`<option>${name}</option>`).join('')}</select><div class="lab-lines" id="lineage" aria-live="polite"></div>`;
    const pick=$('field-choice');
    pick.onchange=()=>{
      const [,source,rule,report]=fields[pick.selectedIndex];
      $('lineage').innerHTML=tag('Source',source)+tag('Rule',rule)+tag('Report',report);
    };
    pick.onchange();
  }
  const examples=[['Dashboard access','Reporting team','Check access requirements'],['Incorrect totals','Data quality team','Compare source and report totals'],['New workflow','Process analyst','Map the current handoffs']];
  function intake(){
    area.innerHTML=lead('Request intake','Try routing a sample request. This example runs in your browser and sends nothing.')+
      `<label for="request-type">Request type</label><select id="request-type">${examples.map(([name])=>`<option>${name}</option>`).join('')}</select>
      <div id="request-recap" class="lab-lines" aria-live="polite"></div>${action('Preview routing','preview-route')}`;
    const pick=$('request-type');
    pick.selectedIndex=chosen;
    pick.onchange=()=>{
      chosen=pick.selectedIndex;
      $('request-recap').innerHTML=tag('Owner',examples[chosen][1])+tag('Next step',examples[chosen][2]);
    };
    pick.onchange();
    $('preview-route').onclick=()=>selectModule($('route'),true);
  }
  function route(){
    const [title,owner,next]=examples[chosen];
    area.innerHTML=lead('Automatic assignment','A sample routing rule assigns the request and prepares the next step.')+
      `<div class="lab-lines">${tag('Request',title)}${tag('Assign to',owner)}${tag('Task',next)}</div><div id="status" class="lab-result" role="status">Ready for a test run. No messages will be sent.</div>`+action('Test this workflow','test-route');
    $('test-route').onclick=()=>{
      $('status').textContent=`Simulation complete. ${owner} assigned, task created and request marked “In progress.”`;
      area.querySelectorAll('.lab-row').forEach(el=>el.classList.add('checked'));
      $('test-route').firstChild.textContent='Try another request';
      $('test-route').onclick=()=>selectModule($('request'),true);
    };
  }
  const render={ingest,model,quality,request:intake,route};
  function selectModule(item,move=false){
    if(!item)return;
    modules.forEach(other=>other.open=other===item);
    clearTimeout(running);
    active=item;
    render[item.id]();
    placeLab();
    if(move){
      const destination=mobile.matches?item:document.querySelector('.tech');
      destination.scrollIntoView({block:'start'});
      item.querySelector('summary').focus({preventScroll:true});
    }
  }
  function placeLab(){
    const lab=document.querySelector('.lab');
    const dest=mobile.matches?active:document.querySelector('.tech');
    if(lab.parentElement!==dest){
      if(mobile.matches)dest.append(lab);
      else dest.prepend(lab);
    }
  }
  modules.forEach(item=>{
    item.querySelector('summary').onclick=event=>{
      event.preventDefault();
      if(item!==active)selectModule(item,mobile.matches);
    };
  });
  function go(){
    const item=modules.find(item=>location.hash==='#'+item.id);
    if(item)selectModule(item,true);
  }
  document.querySelectorAll('.port').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(a.hash==='#projects')return;
    e.preventDefault();
    if(a.hash!==location.hash)history.pushState(null,'',a.hash);
    go();
  }));
  selectModule($('ingest'));
  go();
  mobile.addEventListener('change',placeLab);
  window.addEventListener('hashchange',go);
})();
