/* Consentimiento de cookies analíticas (RGPD/LOPDGDD, guía de cookies AEPD).
   Google Analytics 4 solo se carga si la persona lo acepta expresamente.
   La elección se guarda en localStorage (técnica, exenta) durante 12 meses. */
(()=>{
  const GA_ID='G-D6RN3KSVRV';
  const KEY='mtr_consent';
  const MAX_AGE=365*24*60*60*1000;
  const POLICY='politica-de-privacidad/#cookies';

  const read=()=>{
    try{
      const v=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!v||(v.analytics!=='granted'&&v.analytics!=='denied'))return null;
      if(!v.date||Date.now()-Date.parse(v.date)>MAX_AGE)return null;
      return v.analytics;
    }catch{return null}
  };
  const save=value=>{
    try{localStorage.setItem(KEY,JSON.stringify({analytics:value,date:new Date().toISOString(),v:1}))}catch{}
  };

  let loaded=false;
  const loadAnalytics=()=>{
    if(loaded)return;
    loaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
    const s=document.createElement('script');
    s.async=true;
    s.src=`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  };

  const clearAnalyticsCookies=()=>{
    const host=location.hostname;
    const domains=['',host,`.${host}`,`.${host.split('.').slice(-2).join('.')}`];
    document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>n==='_ga'||n.startsWith('_ga_')||n==='_gid').forEach(name=>{
      domains.forEach(d=>{document.cookie=`${name}=; Max-Age=0; path=/${d?`; domain=${d}`:''}`});
    });
  };

  const ensureStyles=()=>{
    if(document.getElementById('mtr-consent-css'))return;
    const l=document.createElement('link');
    l.id='mtr-consent-css';l.rel='stylesheet';l.href='/assets/consent.css?v=20261130-2';
    document.head.appendChild(l);
  };

  let banner=null;
  const closeBanner=()=>{banner?.remove();banner=null};
  const showBanner=()=>{
    ensureStyles();
    if(banner)return banner.querySelector('button')?.focus();
    banner=document.createElement('section');
    banner.className='consent-banner';
    banner.setAttribute('role','region');
    banner.setAttribute('aria-label','Preferencias de cookies');
    banner.innerHTML=`<p class="consent-text">Usamos <strong>Google Analytics</strong> para saber, de forma agregada, cómo se usa la web y mejorarla. Solo lo activamos si lo aceptas. Puedes cambiar tu elección cuando quieras. <a href="/${POLICY}">Más información</a>.</p><div class="consent-actions"><button type="button" class="button" data-consent="denied">Rechazar</button><button type="button" class="button" data-consent="granted">Aceptar analítica</button></div>`;
    banner.addEventListener('click',e=>{
      const b=e.target.closest('[data-consent]');
      if(!b)return;
      const value=b.dataset.consent;
      const previous=read();
      save(value);
      closeBanner();
      if(value==='granted')loadAnalytics();
      else{
        clearAnalyticsCookies();
        if(previous==='granted'||loaded)location.reload();
      }
      updateStatus();
    });
    document.body.appendChild(banner);
  };

  const updateStatus=()=>{
    const state=read();
    document.querySelectorAll('[data-consent-status]').forEach(el=>{
      el.textContent=state==='granted'?'Has aceptado la analítica.':state==='denied'?'Has rechazado la analítica.':'Aún no has elegido.';
    });
  };

  const addFooterLink=()=>{
    const legal=document.querySelector('.footer-legal p');
    if(!legal||legal.querySelector('.consent-open'))return;
    const b=document.createElement('button');
    b.type='button';b.className='consent-open consent-link';b.textContent='Configurar cookies';
    legal.append(' · ',b);
  };

  document.addEventListener('click',e=>{
    if(e.target.closest('.consent-open')){e.preventDefault();showBanner()}
  });

  const init=()=>{
    addFooterLink();
    updateStatus();
    const state=read();
    if(state==='granted')loadAnalytics();
    else if(state===null)showBanner();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
