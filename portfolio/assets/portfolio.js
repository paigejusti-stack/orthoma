'use strict';
(function portfolio(){
  const $ = s=>document.querySelector(s);
  const $$ = s=>Array.from(document.querySelectorAll(s));
  const money = n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const digits = n=>n.toLocaleString('en-US');
  const org='https://github.com/paigejusti-stack/';
  let previewIndex=0;
  const notes=[["Compare visit volume, access and outstanding balances across three clinics.","Look beyond the average wait to see how many patients cross the 30-minute threshold.","Compare visit volume with revenue by payer to see where the two diverge.","Identify the clinics with the most money tied up in aging accident claims.","Trace MRI orders to the clinic providing the service or referring it elsewhere.","Inspect an individual visit to see what contributed to the access metrics.","Review individual claim balances and the time they have been outstanding.","Connect the report findings to operational decisions and follow-up questions."],["See how many inquiries became jobs and how much those jobs generated.","Compare revenue across nine services and identify the largest contributors.","Explore the geographic distribution of service demand.","Follow inquiries through the pipeline and compare conversion by channel.","Review operating patterns and the assumptions behind the forecast."]];
  const reports=[
    {
      id:'orthoma',title:'Orthoma',stack:'Azure SQL · 83 DAX measures',
      folder:'../artifacts/',
      pages:['Clinic overview','Access & wait times','Payer mix & revenue','MVA aging & follow-up','Clinical services & imaging','Visit details','Claim details','Recommendations'],
      files:['01-clinic-overview','02-access-wait-times','03-payer-mix-revenue','04-mva-aging-follow-up','05-clinical-services-imaging','06-visit-details','07-claim-details','08-recommendations'],
      charts:['Receivables','Wait times','MRI orders']
    },{
      id:'justice-installations',title:'Justice Installations',stack:'SQL Server · 106 DAX measures',
      folder:'https://raw.githubusercontent.com/paigejusti-stack/justice-installations/main/artifacts/',
      pages:['Executive overview','Service line performance','Geographic analysis','Customer & pipeline','Operations & forecasting'],
      files:['01-executive-overview','02-service-line-performance','03-geographic-analysis','04-customer-and-pipeline','05-operations-and-forecasting'],
      charts:['Conversion','Service mix','What if?']
    }
  ];
  // Summaries published in the two project READMEs. Site balances are rounded in the source.
  const sites=[
    {name:'Oklahoma City',balance:3.5,aged:91.4,mri:84.9},
    {name:'Edmond',balance:3,aged:91.5,mri:84.7},
    {name:'Ardmore',balance:1.9,aged:91.6,mri:0}
  ];
  const periods=[
    ['All periods',1808/2230*100,628/970*100],
    ['2024',74.7,54.5],['2025',83.8,69.6],['2026 through April',83.6,70.1]
  ];
  const services=[['TV mounting',175902],['Lighting',139724.20],['Smart home',61309.85],['Fans',61286.95],['Other five',157019.05]];
  const total=services.reduce((sum,row)=>sum+row[1],0);
  const dollars=n=>'$'+n.toFixed(2)+'M';
  let project=0,view=0,page=0,request=0;
  const panel=$('#panel'),chart=$('#chart'),filters=$('#filters'),dialog=$('#gallery');
  const picker=$$('.project-picker a');
  function linkChart(){
    const control=$('#focus');
    $$('#chart [data-row]').forEach(button=>{
      button.onclick=()=>{
        const row=button.dataset.row;
        const wasFocused=button===document.activeElement;
        control.value=control.value===row?'0':row;
        control.onchange({target:control});
        if(wasFocused)chart.querySelector(`[data-row="${row}"]`).focus({preventScroll:true});
      };
    });
  }
  function renderBars(title,items,max,format,note,active=-1){
    const interactive=project===0;
    const tag=interactive?'button':'div';
    chart.innerHTML=`<h4>${title}</h4>${items.map(([name,value],i)=>
      `<${tag} class="bar-row${active!==-1&&i!==active?' muted':''}" ${interactive?`data-row="${i+1}" aria-pressed="${active===i}"`:''}>
      <span>${name}</span><span class="track" aria-hidden="true"><b style="--size:${value/max*100}%"></b></span><strong>${format(value)}</strong></${tag}>`).join('')}<p class="chart-note">${note}</p>`;
    if(interactive)linkChart();
  }
  function trend(selected){
      const years=periods.slice(1);
      const x=j=>60+j*155,y=p=>155-(p-50)*3;
      const points=k=>years.map((row,j)=>`${x(j)},${y(row[k])}`).join(' ');
      const series=(k,color,offset)=>`<polyline points="${points(k)}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" pathLength="1"/>
        ${years.map((row,j)=>`<circle cx="${x(j)}" cy="${y(row[k])}" r="5" fill="${color}" stroke="white" stroke-width="1.5"/>
          <text x="${x(j)}" y="${y(row[k])+offset}" text-anchor="middle" fill="${color}">${row[k].toFixed(1)}%</text>`).join('')}`;
      return `<div class="trend" role="group" aria-label="Compare lead conversion by year">
        <svg viewBox="0 0 430 180" aria-hidden="true">
          ${[50,60,70,80,90].map(p=>`<path d="M10 ${y(p)}H420" stroke="#435688" stroke-dasharray="4 4"/>`).join('')}
          ${selected?`<rect x="${x(selected-1)-42}" width="84" height="178" rx="8" fill="#3462c4" opacity=".32"/>`:''}
          ${series(1,'#38e1ff',-12)}${series(2,'#ff964f',22)}
        </svg>
        ${years.map(([year,phone,form],j)=>`<button aria-label="${year}, phone ${phone}%, online ${form}%" aria-pressed="${selected===j+1}" data-row="${j+1}"><span>${j===2?'Jan–Apr 2026':year}</span></button>`).join('')}
      </div>`;
    }
  function choice(label,options,update){
    filters.innerHTML=`<label for="focus">${label}</label><select id="focus">${options.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select>`;
    $('#focus').onchange=event=>update(Number(event.target.value));
    update(0);
  }
  function slider(label,min,max,step,value,unit,update){
    filters.innerHTML=`<label for="assumption">${label}<output for="assumption"></output></label><input type="range" id="assumption" min="${min}" max="${max}" step="${step}" value="${value}">`;
    const input=$('#assumption');
    input.oninput=()=>{
      const v=Number(input.value);
      $('output').value=v+unit;
      input.setAttribute('aria-valuetext',v+unit);
      update(v);
    };
    input.oninput();
  }
  function describe(question,answer){
    $('#question').textContent=question;
    $('#finding').textContent=answer;
  }
  function clinic(){
    if(view===0){
      choice('Focus on a location',['All locations',...sites.map(s=>s.name)],i=>{
        const site=sites[i-1];
        describe('Where should follow-up start?',site?
          `${site.name} has about ${dollars(site.balance)} in open motor vehicle accident claims. ${site.aged}% of that balance is at least 90 days old.`:
          'Of $8.45M in outstanding motor vehicle accident claims, 91.5% is at least 90 days old. The aging rates are nearly identical across sites, so I’d start with the largest balances.');
        renderBars('Outstanding balance by clinic',sites.map(s=>[s.name,s.balance]),3.5,n=>'$'+n.toFixed(1)+'M',
          site?`<strong>About ${dollars(site.balance*site.aged/100)}</strong> is 90+ days old at this clinic, estimated from rounded figures.`:
          '<strong>27,865 open claims</strong> · Site totals are rounded. The 90+ day share varies by just 0.2 percentage points.',i-1);
      });
    }else if(view===1){
      describe('Are a few long waits skewing the average?','The median wait to see a provider is 41 minutes. Changing the threshold shows how much of the issue sits between 30 and 60 minutes.');
      choice('Wait threshold',['Over 30 minutes','Over 60 minutes'],i=>{
        const share=i?9:96.8;
        chart.innerHTML=`<h4>Eligible visits · all clinics</h4><div class="donut"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="46"/><circle class="measure" cx="55" cy="55" r="46" pathLength="100" stroke-dasharray="${share} 100"/></svg><div><strong class="big">${share.toFixed(1)}%</strong><p class="sub">waited more than ${i?60:30} minutes</p></div></div>
        <div class="legend"><span style="--color:#38e1ff">Above threshold</span><span style="--color:#405381">${(100-share).toFixed(1)}% within</span></div>
        <p class="chart-note"><strong>87.8% of eligible visits</strong> took over 30 and up to 60 minutes. I’d investigate rooming and scheduling first.</p>`;
      });
    }else{
      choice('Focus on a location',['All locations',...sites.map(s=>s.name)],i=>{
        const s=sites[i-1];
        describe('Where do MRI orders go?',s?`${s.name} handles ${s.mri.toFixed(1)}% of orders in-house. ${i===3?'This location has no scanner. All 5,995 orders were referred out.':'The remaining '+(100-s.mri).toFixed(1)+'% go to outside providers.'}`:
          'Across all clinics, 65.7% of MRI orders stay in-house. That average hides a capacity difference. Ardmore refers every order out.');
        renderBars('Share of MRI orders handled in-house',sites.map(s=>[s.name,s.mri]),100,n=>n.toFixed(1)+'%',
          '<strong>5,995 orders</strong> were referred out from Ardmore. I’d compare referral costs and travel times before recommending new equipment.',i-1);
      });
    }
  }
  function installations(){
    if(view===0){
      choice('Reporting period',periods.map(p=>p[0]),i=>{
        const [period,manual,web]=periods[i],gap=(manual-web).toFixed(1);
        describe('Which leads become jobs?',`The conversion rate for phone and manual requests was ${gap} percentage points higher than for web requests. I’d compare response times and missing form details to investigate the gap.`);
        chart.innerHTML=`<h4>Lead conversion · ${period}</h4>
          <div class="legend"><span style="--color:#38e1ff">Phone / manual <b>${manual.toFixed(1)}%</b></span><span style="--color:#ff964f">Online <b>${web.toFixed(1)}%</b></span></div>
          ${trend(i)}
          <p class="chart-note">${i?'The sample ends in April 2026. The other periods include all twelve months.':
            '<strong>2,436 of 3,200 leads converted.</strong> The gap uses unrounded rates. Select a year to compare channels.'}</p>`;
        linkChart();
      });
    }else if(view===1){
      describe('How concentrated is revenue?','TV mounting and lighting account for 53% of revenue. I’d look at capacity and margins in those two categories before adding services.');
      choice('Show revenue as',['Share of total','Dollars'],i=>{
        renderBars('Revenue by service category',services,Math.max(...services.map(s=>s[1])),i?money:n=>(n/total*100).toFixed(2)+'%',
          '<strong>$595,242.05 total revenue</strong> · Bars are scaled to the largest category. The last row combines five smaller categories.');
      });
    }else{
      describe('What if more open leads converted?','346 requests are still unresolved. Change the assumed conversion rate to estimate gross job value at the sample’s $251.05 average completed ticket.');
      chart.innerHTML=`<h4>Gross scenario value</h4><strong class="big"></strong><p class="sub"></p><div class="stack" aria-hidden="true"><span style="--color:#38e1ff"></span></div><p class="chart-note">Assumes each converted lead becomes a completed job. Excludes costs and capacity limits. This scenario is illustrative and does not predict revenue.</p>`;
      slider('Assumed conversion',0,100,1,25,'%',rate=>{
        const count=Math.round(346*rate/100);
        $('.chart .big').textContent=money(count*251.05);
        $('.chart .sub').textContent=digits(count)+' completed '+(count===1?'job':'jobs')+' × $251.05 (whole jobs only)';
        $('.chart .stack span').style.setProperty('--size',rate+'%');
      });
    }
  }
  function showView(index){
    view=index;
    $$('.view-switch button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===view)));
    chart.setAttribute('aria-live','polite');
    project===0?clinic():installations();
    const visual=$('.visual');
    visual.classList.remove('enter');
    void visual.offsetWidth;
    visual.classList.add('enter');
  }
  function switchProject(index){
    project=index;
    const report=reports[index];
    picker.forEach((link,i)=>i===index?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
    $('#context').textContent=report.stack;
    $('#page-count').textContent=report.pages.length;
    $('#repo').href=org+report.id;
    $('#study').href=index?org+report.id+'#the-problem':'../';
    $('#source').hidden=index!==0;
    $('#service-source').hidden=index===0;
    $('.view-switch').replaceChildren(...report.charts.map((name,i)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=name;b.onclick=()=>showView(i);return b;
    }));
    showView(0);
    showPreview(0);
    panel.hidden=false;
  }
  picker.forEach((a,i)=>a.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    switchProject(i);
    $('.project-picker').scrollIntoView({block:'start'});
  }));
  function route(){
    const id=location.hash.slice(1);
    const index=reports.findIndex(p=>p.id===id);
    if(index>=0&&project!==index)switchProject(index);
    if(['build','evidence-sql','evidence-dax','evidence-docs'].includes(id)){
      $('#build').open=true;
      $('#build').scrollIntoView({block:'start'});
    }
  }
  switchProject(location.hash==='#justice-installations'?1:0);
  route();
  window.addEventListener('hashchange',route);
  $('a[href="#build"]').addEventListener('click',()=>{$('#build').open=true});
  function showPage(i){
    const data=reports[project];
    page=(i+data.files.length)%data.files.length;
    const name=data.pages[page],ticket=++request;
    $('#page-select').value=page;
    $('#page-title').textContent=name;
    const src=data.folder+data.files[page]+'.png';
    $('#fullsize').href=src;
    const img=$('#report'),msg=$('#image-message');
    img.hidden=true;
    msg.hidden=false;
    msg.textContent='Loading report page…';
    const preload=new Image();
    preload.onload=()=>{
      if(ticket!==request)return;
      img.alt=data.title+' Power BI report, '+name+' · synthetic data';
      img.src=src;
      img.hidden=false;msg.hidden=true;
    };
    preload.onerror=()=>{
      if(ticket!==request)return;
      msg.textContent='The preview did not load. Open the full-size page or check the project on GitHub.';
    };
    preload.src=src;
  }
  function showPreview(i){
  const r=reports[project],n=r.files.length;
  previewIndex=(i+n)%n;
  const title=r.pages[previewIndex],image=$('#feature');
  $('#feature-title').textContent=title;
  $('#feature-description').textContent=notes[project][previewIndex];
  $('#feature-index').textContent=(previewIndex+1)+' / '+n;
  $('#thumbs').replaceChildren(...r.pages.map((name,j)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label','Preview '+name);b.title=name;
    b.setAttribute('aria-pressed',String(j===previewIndex));
    b.onclick=()=>{showPreview(j);$('#thumbs').children[j].focus({preventScroll:true})};
    return b;
  }));
  image.hidden=false;$('#no-feature').hidden=true;
  image.onerror=()=>{image.hidden=true;$('#no-feature').hidden=false};
  image.alt=r.title+' · '+title+' · Power BI screenshot with synthetic data';
  image.src=r.folder+r.files[previewIndex]+'.png';
  $('#preview').setAttribute('aria-label','Expand '+title+' report preview');
}
  $('#feature-back').onclick=()=>showPreview(previewIndex-1);
  $('#feature-next').onclick=()=>showPreview(previewIndex+1);
  $('#preview').onclick=()=>openGallery(previewIndex);
  $('#open-gallery').onclick=()=>openGallery(0);
  function openGallery(first){
    const r=reports[project];
    $('#gallery-name').textContent=r.title+' · Power BI screenshots · Synthetic data';
    $('#page-select').replaceChildren(...r.pages.map((name,i)=>new Option(`${i+1} / ${r.pages.length}  ·  ${name}`,i)));
    dialog.showModal();
    showPage(first);
  };
  $('#page-select').onchange=e=>showPage(Number(e.target.value));
  $('#prev').onclick=()=>showPage(page-1);
  $('#next').onclick=()=>showPage(page+1);
  $('#close-gallery').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{
    if(e.target.tagName==='SELECT')return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      showPage(page+(e.key==='ArrowLeft'?-1:1));
    }
  });
  dialog.addEventListener('close',()=>{request++});
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
})();
