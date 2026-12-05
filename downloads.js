(()=> {
  const $=(s,r=document)=>r.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const owner='lunethosdev-eng',repo='okipokkeX';
  const webUrl='https://lunethosdev-eng.github.io/Moshii/#/firstpage';
  const target=Date.parse('2026-12-03T00:00:00-06:00');
  let releases=[],selectedPlatform='android',selectedArch=null;
  const modal=$('#platform-modal'),archList=$('#architecture-list'),versionList=$('#modal-release-list');
  const setThemeLogo=()=>{
    const dark=document.documentElement.dataset.theme==='dark';
    document.querySelectorAll('.studio-logo').forEach(img=>img.src=dark?img.dataset.logoDark:img.dataset.logoLight);
  };
  setThemeLogo();
  new MutationObserver(setThemeLogo).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const launchTick=()=>{
    const remaining=target-Date.now();
    if(remaining<=0){
      $('#launch-title').textContent='Pokke ya está aquí.';
      $('#launch-description').textContent='El lanzamiento global estaba previsto para el 3 de diciembre de 2026. Ya puedes consultar las versiones publicadas.';
      $('#launch-countdown').hidden=true;
      $('#launch-state').textContent='LANZAMIENTO GLOBAL · DISPONIBLE';
      return;
    }
    const d=Math.floor(remaining/86400000),h=Math.floor(remaining%86400000/3600000),m=Math.floor(remaining%3600000/60000),s=Math.floor(remaining%60000/1000);
    [['#count-days',d],['#count-hours',h],['#count-minutes',m],['#count-seconds',s]].forEach(([id,v])=>{const el=$(id);if(el)el.textContent=String(v).padStart(2,'0')});
  };
  launchTick();setInterval(launchTick,1000);

  const classify=name=>{
    const n=name.toLowerCase();
    if(!n.endsWith('.apk'))return null;
    if(/universal/.test(n))return {id:'universal',label:'Universal APK',detail:'Compatible con varias arquitecturas Android'};
    if(/arm64|aarch64/.test(n))return {id:'arm64',label:'ARM64 · arm64-v8a',detail:'La opción recomendada para la mayoría de teléfonos actuales'};
    if(/armeabi|armv7|arm-v7/.test(n))return {id:'armv7',label:'ARMv7 · armeabi-v7a',detail:'Para dispositivos Android ARM de 32 bits'};
    if(/x86_64|x64/.test(n))return {id:'x64',label:'x86_64',detail:'Para dispositivos Android con arquitectura x86 de 64 bits'};
    if(/x86/.test(n))return {id:'x86',label:'x86',detail:'Para dispositivos Android con arquitectura x86'};
    return {id:'generic',label:'APK',detail:'Paquete Android publicado'};
  };
  const assetsFor=release=>(release.assets||[]).map(a=>({...a,arch:classify(a.name)})).filter(a=>a.arch);
  const releaseDate=r=>r.published_at?new Date(r.published_at).toLocaleDateString('es-SV',{year:'numeric',month:'short',day:'numeric'}):'Fecha no disponible';
  const releaseTag=(r,i)=>i===0?'Más reciente':(i===releases.length-1?'Más antiguo':'Anterior');
  function renderHistory(){
    const box=$('#versions-list');if(!box)return;
    if(!releases.length){box.innerHTML='<p class="release-empty">Todavía no hay versiones publicadas. Consulta GitHub para ver novedades.</p>';return;}
    box.innerHTML=releases.map((r,i)=>{
      const assets=assetsFor(r),isLatest=i===0;
      const label=isLatest?'Más reciente':(i===releases.length-1?'Más antiguo':'Versión anterior');
      const href=assets[0]?.browser_download_url||r.html_url;
      return `<article class="release-row release-row-new"><div class="release-meta"><span class="release-tag">${esc(r.tag_name)}</span><span class="release-badge ${isLatest?'badge-new':i===releases.length-1?'badge-old':''}">${label}</span><span class="release-date">${releaseDate(r)}</span></div><a class="release-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${assets.length?'Descargar':'Ver release'} ↗</a></article>`;
    }).join('');
  }
  function showPlatform(platform){
    selectedPlatform=platform;
    if(platform!=='android'){
      if(platform==='web'){location.href=webUrl;return;}
      const names={ios:'iOS',linux:'Linux',windows:'Windows'};
      $('#platform-modal-kicker').textContent=names[platform]||platform.toUpperCase();
      $('#platform-modal-title').textContent=`${names[platform]} llegará próximamente.`;
      $('#platform-modal-description').textContent='Esta plataforma todavía no tiene archivos publicados. Puedes registrarte para recibir un aviso cuando esté disponible.';
      archList.innerHTML='<p class="release-empty">Próximamente</p>';
      versionList.innerHTML='';
      modal.hidden=false;document.body.style.overflow='hidden';return;
    }
    $('#platform-modal-kicker').textContent='ANDROID';
    $('#platform-modal-title').textContent='Elige la arquitectura.';
    $('#platform-modal-description').textContent='Selecciona el formato compatible con tu dispositivo. Después verás todas las versiones disponibles.';
    const found=new Map();
    releases.forEach(r=>assetsFor(r).forEach(a=>{if(!found.has(a.arch.id))found.set(a.arch.id,a.arch)}));
    const choices=[...found.values()].sort((a,b)=>['arm64','universal','armv7','x64','x86','generic'].indexOf(a.id)-['arm64','universal','armv7','x64','x86','generic'].indexOf(b.id));
    archList.innerHTML=choices.length?choices.map((a,i)=>`<button type="button" class="architecture-option ${i===0?'selected':''}" data-arch="${a.id}"><span><b>${a.label}</b><small>${a.detail}</small></span><span>↗</span></button>`).join(''):'<p class="release-empty">No hay APKs publicados todavía.</p>';
    selectedArch=choices[0]?.id||null;renderArchReleases();
    archList.querySelectorAll('[data-arch]').forEach(b=>b.addEventListener('click',()=>{selectedArch=b.dataset.arch;archList.querySelectorAll('[data-arch]').forEach(x=>x.classList.toggle('selected',x===b));renderArchReleases()}));
    modal.hidden=false;document.body.style.overflow='hidden';
  }
  function renderArchReleases(){
    const matching=[];
    releases.forEach((r,i)=>assetsFor(r).filter(a=>a.arch.id===selectedArch).forEach(a=>matching.push({r,a,i})));
    versionList.innerHTML=matching.length?`<h3>Versiones para este dispositivo</h3>`+matching.map(({r,a,i},n)=>`<a class="version-download" href="${esc(a.browser_download_url)}" target="_blank" rel="noopener noreferrer"><span><b>${esc(r.tag_name)}</b><small>${releaseDate(r)} · ${esc(a.name)}</small></span><span class="version-sticker ${n===0?'new':n===matching.length-1?'old':''}">${n===0?'Más reciente':n===matching.length-1?'Viejo':'Anterior'}</span><strong>↓</strong></a>`).join(''):'<p class="release-empty">No hay archivos de esta arquitectura en las versiones publicadas.</p>';
  }
  $('#platform-picker')?.addEventListener('click',e=>{const b=e.target.closest('[data-platform]');if(b)showPlatform(b.dataset.platform)});
  const close=()=>{modal.hidden=true;document.body.style.overflow=''};
  $('#platform-modal-close')?.addEventListener('click',close);
  modal?.addEventListener('click',e=>{if(e.target===modal)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal&&!modal.hidden)close()});

  const form=$('#launch-signup');
  form?.addEventListener('submit',async e=>{
    e.preventDefault();const email=$('#signup-email').value.trim().toLowerCase(),status=$('#signup-status'),btn=form.querySelector('button[type=submit]');
    if(!$('#signup-consent').checked)return;
    btn.disabled=true;btn.textContent='Guardando…';status.textContent='Registrando tu correo…';
    try{
      const cfg=window.POKKE||{};
      if(!cfg.url||!cfg.key)throw new Error('Configuración no disponible');
      const res=await fetch(`${cfg.url}/rest/v1/launch_subscribers`,{method:'POST',headers:{apikey:cfg.key,Authorization:`Bearer ${cfg.key}`,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({email,source:'portfolio',consent:true})});
      if(!res.ok)throw new Error('No se pudo guardar');
      status.textContent='¡Listo! Tu correo quedó registrado para recibir novedades de Pokke.';
      form.reset();
    }catch(err){status.textContent='No se pudo completar el registro. Inténtalo más tarde o únete al Discord para recibir novedades.';}
    finally{btn.disabled=false;btn.innerHTML='Registrarme <span>↗</span>';}
  });
  async function load(){
    try{
      const r=await fetch(`https://api.github.com/repos/${owner}/${repo}/releases?per_page=100`,{headers:{Accept:'application/vnd.github+json'}});
      if(!r.ok)throw new Error('releases');
      releases=await r.json();
      releases.sort((a,b)=>new Date(b.published_at||b.created_at)-new Date(a.published_at||a.created_at));
      renderHistory();
    }catch(e){const box=$('#versions-list');if(box)box.innerHTML='<p class="release-empty">No se pudieron cargar las versiones. <a href="https://github.com/lunethosdev-eng/okipokkeX/releases">Ver GitHub Releases ↗</a></p>';}
  }
  load();
})();
