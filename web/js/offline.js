// SPDX-License-Identifier: GPL-3.0-only
// Install/offline status.
// PWA startup and offline state. A successful install is only reported after the worker
// has cached the actual app shell and controls this client.
var pwaStatus='pwa.preparing';
function isNativeAndroid(){return navigator.userAgent.includes('ConjuLibreAndroid/')}
function installHelpHTML(){return isNativeAndroid()?'':`<details class="panel"><summary>${trh('pwa.title')}</summary><p class="muted" id="pwa-status" role="status">${trh(pwaStatus)}</p><p class="muted">${trh('pwa.help')}</p></details>`}
function isAppleMobile(){return /iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function pwaSetStatus(s){pwaStatus=s;let el=document.getElementById('pwa-status');if(el)el.textContent=tr(s)}
async function startOffline(){
 if(!('serviceWorker' in navigator)){pwaSetStatus('pwa.unsupported');return}
 try{
   const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const activate=()=>{if(navigator.serviceWorker.controller)pwaSetStatus('pwa.ready');};
   navigator.serviceWorker.addEventListener('controllerchange',activate);
   await navigator.serviceWorker.ready;
   activate();
   if(!navigator.serviceWorker.controller)pwaSetStatus('pwa.reopen');
   registration.addEventListener('updatefound',()=>{let worker=registration.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!navigator.serviceWorker.controller)pwaSetStatus('pwa.failed');});});
 }catch(e){pwaSetStatus('pwa.unavailable');}
}
if(isNativeAndroid()||location.protocol==='file:'){pwaSetStatus('pwa.bundled')}else startOffline();
