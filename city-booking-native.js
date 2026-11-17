/* Original TravelLine context and embed queue from the hotel's live page. */
(() => {
 const host=document.getElementById('tl-search-form'), section=document.getElementById('booking');
 if(!host) return;
 function start(){
  if(host.dataset.started==='true')return;host.dataset.started='true';
  const t=window.travelline=window.travelline||{},ti=t.integration=t.integration||{};
  const q=[['setContext','TL-INT-reeeeb-xyz_2022-07-12','ru'],['embed','search-form',{container:'tl-search-form'}]];
  ti.__cq=ti.__cq?ti.__cq.concat(q):q;
  if(!ti.__loader){ti.__loader=true;
   const origins=['ru-ibe.tlintegration.ru','ibe.tlintegration.ru','ibe.tlintegration.com'];
   function load(){const origin=origins.shift();if(!origin){host.dataset.started='false';ti.__loader=false;if(Array.isArray(ti.__cq))ti.__cq=[];return;}const script=document.createElement('script');script.async=true;script.src='https://'+origin+'/integration/loader.js';script.onerror=()=>{script.remove();load()};script.onload=()=>{if(!window.TL){script.remove();load()}};document.head.append(script)}load();
  }
 }
 function check(){
  // The provider probes location.href for site availability. file: cannot answer that probe.
  // Remove only its resulting site-outage overlay in a local file preview.
  if(location.protocol==='file:'){
   const notice=document.querySelector('section.tl-iapm');
   if(notice){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true}));}
  }
  // TravelLine writes its UI into same-origin about:blank frames. Inspect rendered controls.
  let ready=false;
  for(const frame of host.querySelectorAll('iframe'))try{
   const doc=frame.contentDocument;
   if(doc&&doc.body&&[...doc.querySelectorAll('input,button')].some(control=>(control.value||control.textContent).toLowerCase().includes('найти номер'))&&doc.querySelectorAll('input[type=text]').length>=2)ready=true;
  }catch(_){}
  section.classList.toggle('has-live-booking',ready);
  document.getElementById('city-search').inert=ready;
 }
 const observer=new MutationObserver(check);observer.observe(host,{childList:true,subtree:true});
 setInterval(check,1000);if(navigator.onLine)start();window.addEventListener('online',start);
})();
