// SPDX-License-Identifier: GPL-3.0-only
// Install/offline status.
// PWA startup and offline state. A successful install is only reported after the worker
// has cached the actual app shell and controls this client.
var pwaStatus='pwa.preparing';
function isNativeAndroid(){return navigator.userAgent.includes('ConjuLibreAndroid/')}
// The Android app has no internet permission, so it links to the latest release instead of checking itself.
function androidUpdateHTML(){return `<section class="panel update-check"><span class="muted">ConjuLibre ${APP_VERSION}</span><a href="https://github.com/librelabu/ConjuLibre/releases/latest">${trh('update.check')}</a></section>`}
function installHelpHTML(){return isNativeAndroid()?androidUpdateHTML():`<details class="panel"><summary>${trh('pwa.title')}</summary><p class="muted" id="pwa-status" role="status">${trh(pwaStatus)}</p><p class="muted">${trh('pwa.help')}</p></details>`}
function isAppleMobile(){return /iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function pwaSetStatus(s){pwaStatus=s;let el=document.getElementById('pwa-status');if(el)el.textContent=tr(s)}
// A downloaded update waits until the user restarts or closes the app.
var updateWorker=null,updateHidden=false,updateRestarting=false,updateChecked=Date.now();
function renderUpdateNotice(){
 const el=document.getElementById('update-notice');if(!el)return;
 const show=!!updateWorker&&!updateHidden;
 el.hidden=!show;document.body.classList.toggle('has-update',show);
 el.innerHTML=show?`<span>${trh('update.ready')}</span><button class="update-restart" onclick="restartForUpdate()" ${updateRestarting?'disabled':''}>${trh('update.restart')}</button><button class="update-dismiss" aria-label="${trh('update.dismiss')}" onclick="dismissUpdate()"><span aria-hidden="true">×</span></button>`:'';
}
function offerUpdate(worker){updateWorker=worker;updateHidden=false;renderUpdateNotice()}
function dismissUpdate(){updateHidden=true;renderUpdateNotice()}
function restartForUpdate(){
 if(!updateWorker||updateRestarting)return;
 // Another window may already have switched to the new version.
 if(updateWorker.state!=='installed'){location.reload();return}
 updateRestarting=true;renderUpdateNotice();updateWorker.postMessage('activate-update');
 setTimeout(()=>location.reload(),5000);
}
function watchForUpdates(registration){
 const offer=worker=>{if(worker&&worker.state==='installed'&&navigator.serviceWorker.controller)offerUpdate(worker)};
 const watch=worker=>worker?.addEventListener('statechange',()=>offer(worker));
 offer(registration.waiting);watch(registration.installing);
 registration.addEventListener('updatefound',()=>watch(registration.installing));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updateRestarting)location.reload()});
 // An app that stays open is never reloaded, so look again when it comes back into view, at most hourly.
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||Date.now()-updateChecked<3600000)return;
  updateChecked=Date.now();registration.update().catch(()=>{});
 });
}
async function startOffline(){
 if(!('serviceWorker' in navigator)){pwaSetStatus('pwa.unsupported');return}
 try{
   const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   watchForUpdates(registration);
   const activate=()=>{if(navigator.serviceWorker.controller)pwaSetStatus('pwa.ready');};
   navigator.serviceWorker.addEventListener('controllerchange',activate);
   await navigator.serviceWorker.ready;
   activate();
   if(!navigator.serviceWorker.controller)pwaSetStatus('pwa.reopen');
   registration.addEventListener('updatefound',()=>{let worker=registration.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!navigator.serviceWorker.controller)pwaSetStatus('pwa.failed');});});
 }catch(e){pwaSetStatus('pwa.unavailable');}
}
if(isNativeAndroid()||location.protocol==='file:'){pwaSetStatus('pwa.bundled')}else startOffline();
