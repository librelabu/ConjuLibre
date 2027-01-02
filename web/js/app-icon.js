// SPDX-License-Identifier: GPL-3.0-only
// The home screen icon. Its colours and style are named in the message catalogue; scripts/app-icon.cjs draws the pictures.
// IDs are saved in settings and backups and used by the Android app, so never change them.
const APP_ICONS={"flat":"./icon-192.png","es-flat":"./icons/es-flat-192.png","it-flat":"./icons/it-flat-192.png","fr-flat":"./icons/fr-flat-192.png","aqua":"./icons/aqua-192.png","es-aqua":"./icons/es-aqua-192.png","it-aqua":"./icons/it-aqua-192.png","fr-aqua":"./icons/fr-aqua-192.png"};
function validAppIcon(id){return typeof id==='string'&&Object.hasOwn(APP_ICONS,id)}
// Browsers take the icon from these links when the app is added to a home screen; Android switches its launcher entry.
function applyAppIcon(){
 const id=state.settings.appIcon;
 if(isNativeAndroid()){window.ConjuLibreIcon?.show(id);return}
 const link=(rel,usual,other)=>{const el=document.querySelector(`link[rel="${rel}"]`);if(el&&!el.href?.startsWith('data:'))el.setAttribute('href',id==='flat'?usual:other)};
 link('manifest','./manifest.webmanifest',`./manifest-${id}.webmanifest`);
 link('apple-touch-icon','./apple-touch-icon.png',`./icons/${id}-apple.png`);
 link('icon','./icon-192.png',APP_ICONS[id]);
}
function appIconName(id){const [style,colors='main']=id.split('-').reverse();return `<span class="themename">${trh('icon.'+colors)}</span><span class="themedesc">${trh('icon.'+style)}</span>`}
function setAppIcon(id){if(!validAppIcon(id))return;state.settings.appIcon=id;save();applyAppIcon();showThemes()}
function appIconHTML(){
 return `<section class="settings-section" id="appIcon"><h2>${trh('icon.title')}</h2><div class="icongrid">${Object.entries(APP_ICONS).map(([id,src])=>`<button class="themechoice iconchoice" aria-pressed="${state.settings.appIcon===id}" onclick="setAppIcon('${id}')"><img src="${src}" alt="" width="56" height="56">${appIconName(id)}</button>`).join('')}</div><p class="muted">${trh(isNativeAndroid()?'icon.hintAndroid':'icon.hintWeb')}</p></section>`;
}
