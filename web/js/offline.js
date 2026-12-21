// SPDX-License-Identifier: GPL-3.0-only
// Install/offline status.
// PWA startup and offline state. A successful install is only reported after the worker
// has cached the actual app shell and controls this client.
var pwaStatus='Preparing offline use…';
function isNativeAndroid(){return navigator.userAgent.includes('ConjuLibreAndroid/')}
function installHelpHTML(){return isNativeAndroid()?'':`<details class="panel"><summary>Install &amp; offline use</summary><p class="muted" id="pwa-status" role="status">${H(pwaStatus)}</p><p class="muted">On iPhone or iPad, open ConjuLibre in Safari, use Share, then Add to Home Screen. Open it while connected until offline study is ready. Study progress stays on this device. Use backup export/import to move it between apps.</p></details>`}
function isAppleMobile(){return /iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function pwaSetStatus(s){pwaStatus=s;let el=document.getElementById('pwa-status');if(el)el.textContent=s}
async function startOffline(){
 if(!('serviceWorker' in navigator)){pwaSetStatus('Offline installation is unavailable in this browser. Use Safari or Chrome over HTTPS.');return}
 try{
   const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const activate=()=>{if(navigator.serviceWorker.controller)pwaSetStatus('Offline study ready on this device.');};
   navigator.serviceWorker.addEventListener('controllerchange',activate);
   await navigator.serviceWorker.ready;
   activate();
   if(!navigator.serviceWorker.controller)pwaSetStatus('Offline files saved. Reopen ConjuLibre once to finish setup.');
   registration.addEventListener('updatefound',()=>{let worker=registration.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!navigator.serviceWorker.controller)pwaSetStatus('Offline setup did not finish. Reconnect and reopen ConjuLibre.');});});
 }catch(e){pwaSetStatus('Offline setup unavailable for now. Reconnect and reopen ConjuLibre.');}
}
if(isNativeAndroid()||location.protocol==='file:'){pwaSetStatus('Study content is bundled locally; no connection required.')}else startOffline();
