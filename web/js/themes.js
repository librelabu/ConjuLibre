// SPDX-License-Identifier: GPL-3.0-only
// Names and descriptions are in the message catalogue as theme.<id> and theme.<id>.hint.
const THEMES=[{"id":"system","colors":["#121413","#f5f4ef","#6fd3ab","#176c55","#ffc078"]},{"id":"light","colors":["#f5f4ef","#ffffff","#176c55","#a64232","#176c55"]},{"id":"dark","colors":["#121413","#1d2120","#6fd3ab","#ffc078","#8fdc84"]},{"id":"amoled","colors":["#000000","#101216","#76e4ed","#ffc88a","#72e9a2"]},{"id":"high-contrast","colors":["#ffffff","#ffffff","#0033cc","#94005c","#00591f"]},{"id":"solarized-light","colors":["#fdf6e3","#eee8d5","#176a9b","#a05012","#426a14"]},{"id":"solarized-dark","colors":["#002b36","#073642","#64b9ef","#e8b757","#b2cb56"]},{"id":"nord","colors":["#242933","#2e3440","#88c0d0","#ebcb8b","#a3d6a5"]},{"id":"dracula","colors":["#21222c","#282a36","#bd93f9","#ffb86c","#50fa7b"]},{"id":"vice","colors":["#170e29","#261839","#ff91cc","#ffb777","#74f5d6"]},{"id":"princess","colors":["#ffdcec","#fff8fc","#b8145a","#8a35ad","#1d6b4c"]}];
// A personal theme: seven chosen colours; borders, tints and secondary text are derived from them.
const CUSTOM_COLORS=['bg','paper','ink','ui','accent','green','red'];
const CUSTOM_DEFAULT={bg:'#f5f4ef',paper:'#ffffff',ink:'#192b28',ui:'#176c55',accent:'#a64232',green:'#176c55',red:'#a2383d'};
// Themes that are no longer offered. Anyone using one keeps its colours as a saved theme.
const RETIRED_THEMES={
 catppuccin:{name:'Catppuccin Mocha',bg:'#181825',paper:'#1e1e2e',ink:'#cdd6f4',ui:'#cba6f7',accent:'#fab387',green:'#a6e3a1',red:'#f38ba8'},
 gruvbox:{name:'Gruvbox Dark',bg:'#1d2021',paper:'#282828',ink:'#ebdbb2',ui:'#fabd2f',accent:'#fe8019',green:'#b8bb26',red:'#fb8376'},
 terracotta:{name:'Terracotta Night',bg:'#211916',paper:'#30231f',ink:'#fff1e8',ui:'#f4be96',accent:'#f7a37e',green:'#a6d6ad',red:'#ffaba2'},
 azulejo:{name:'Azulejo',bg:'#edf4f6',paper:'#ffffff',ink:'#193f50',ui:'#176481',accent:'#a45a20',green:'#1c7659',red:'#a33840'}
};
const HEX_COLOR=/^#[0-9a-f]{6}$/i;
function normalizeCustomTheme(theme){
 return theme&&typeof theme==='object'&&CUSTOM_COLORS.every(k=>HEX_COLOR.test(theme[k]))?Object.fromEntries(CUSTOM_COLORS.map(k=>[k,theme[k].toLowerCase()])):null;
}
// Named themes the user has saved. IDs are generated here and safe to use in markup.
const SAVED_THEME_ID=/^my-[1-9][0-9]{0,5}$/,MAX_SAVED_THEMES=30,MAX_THEME_NAME=40;
// These always stay available; the other built-in themes can be removed and restored.
const PERMANENT_THEMES=['system','light','dark'];
let managingThemes=false;
function themeName(value){return typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,MAX_THEME_NAME):''}
function normalizeSavedThemes(list){
 const seen=new Set();
 return (Array.isArray(list)?list:[]).flatMap(t=>{
  const colors=normalizeCustomTheme(t),name=themeName(t?.name);
  if(!colors||!name||typeof t.id!=='string'||!SAVED_THEME_ID.test(t.id)||seen.has(t.id))return [];
  seen.add(t.id);return [{id:t.id,name,...colors}];
 }).slice(0,MAX_SAVED_THEMES);
}
function normalizeThemes(s){
 s.customTheme=normalizeCustomTheme(s.customTheme);s.savedThemes=normalizeSavedThemes(s.savedThemes);
 s.hiddenThemes=Array.isArray(s.hiddenThemes)?[...new Set(s.hiddenThemes.filter(removableTheme))]:[];
 if(Object.hasOwn(RETIRED_THEMES,s.theme)){
  const old=RETIRED_THEMES[s.theme],kept=s.savedThemes.find(t=>t.name===old.name)||{id:newThemeId(s.savedThemes),...old};
  if(!s.savedThemes.includes(kept))s.savedThemes.push(kept);
  s.theme=kept.id;
 }
 // A theme that is unknown, removed or incomplete falls back to System.
 const found=s.theme==='custom'?!!s.customTheme:s.savedThemes.some(t=>t.id===s.theme)||THEMES.some(t=>t.id===s.theme)&&!s.hiddenThemes.includes(s.theme);
 if(!found)s.theme='system';
}
function removableTheme(id){return THEMES.some(t=>t.id===id)&&!PERMANENT_THEMES.includes(id)}
function newThemeId(list){return 'my-'+(Math.max(0,...list.map(t=>+t.id.slice(3)))+1)}
function savedTheme(id=state.settings.theme){return state.settings.savedThemes.find(t=>t.id===id)}
// The colours being used and edited: a saved theme, or the unsaved custom one.
function ownTheme(){return savedTheme()||(state.settings.theme==='custom'?state.settings.customTheme:null)}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function mixColor(a,b,share){const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v*share+y[i]*(1-share)).toString(16).padStart(2,'0')).join('')}
function luminance(hex){const [r,g,b]=rgb(hex).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
function contrast(a,b){const [x,y]=[luminance(a),luminance(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)}
function lowestContrast(color,theme){return Math.min(contrast(color,theme.bg),contrast(color,theme.paper))}
// Move a colour towards black or white, whichever works, until it is readable on both surfaces.
function readableColor(color,theme,ratio=4.5){
 if(lowestContrast(color,theme)>=ratio)return color;
 const target=lowestContrast('#ffffff',theme)>=lowestContrast('#000000',theme)?'#ffffff':'#000000';
 for(let share=.95;share>0;share-=.05){const next=mixColor(color,target,share);if(lowestContrast(next,theme)>=ratio)return next}
 return target;
}
function customTokens(theme){
 const dark=luminance(theme.paper)<.18,tint=dark?.22:.13;
 let sub=theme.ink;for(let share=.66;share<1;share+=.04){const next=mixColor(theme.ink,theme.paper,share);if(lowestContrast(next,theme)>=4.5){sub=next;break}}
 return {scheme:dark?'dark':'light',vars:{'--bg':theme.bg,'--paper':theme.paper,'--ink':theme.ink,'--sub':sub,'--line':mixColor(theme.ink,theme.paper,.17),'--ui':theme.ui,'--selected':mixColor(theme.ui,theme.paper,tint),'--green':theme.green,'--greenbg':mixColor(theme.green,theme.paper,tint),'--red':theme.red,'--redbg':mixColor(theme.red,theme.paper,tint),'--accent':theme.accent,'--primary-ink':contrast(theme.ui,'#ffffff')>=contrast(theme.ui,'#10131a')?'#ffffff':'#10131a','--brand-gradient':`linear-gradient(115deg,${theme.ui},${mixColor(theme.ui,theme.accent,.5)} 52%,${theme.accent})`}};
}
function applyCustomTheme(theme){
 const style=document.documentElement.style;if(!style?.setProperty)return;
 const tokens=customTokens(theme||CUSTOM_DEFAULT);
 for(const [name,value] of Object.entries(tokens.vars))if(theme)style.setProperty(name,value);else style.removeProperty(name);
 if(theme)style.setProperty('color-scheme',tokens.scheme);else style.removeProperty('color-scheme');
}
// Read a built-in theme's colours from the stylesheet, so there is only one definition of each.
function builtInColors(id){
 const root=document.documentElement,shown=root.dataset.theme;
 applyCustomTheme(null);root.dataset.theme=id;
 const css=getComputedStyle(root),read=name=>{const v=css.getPropertyValue('--'+name).trim();return /^#[0-9a-f]{3}$/i.test(v)?'#'+[...v.slice(1)].map(c=>c+c).join(''):v};
 const colors=normalizeCustomTheme(Object.fromEntries(CUSTOM_COLORS.map(k=>[k,read(k)])));
 root.dataset.theme=shown;
 return colors||{...CUSTOM_DEFAULT};
}
function ensureCustomTheme(){
 if(!state.settings.customTheme)state.settings.customTheme=builtInColors(effectiveTheme());
}
function saveCustomTheme(theme){
 theme=normalizeCustomTheme(theme);if(!theme)return;
 const saved=savedTheme();
 updateThemes(s=>{if(saved)s.savedThemes=s.savedThemes.map(t=>t===saved?{...t,...theme}:t);else s.customTheme=theme});
 applyAppearance();refreshCustomEditor();
}
// Change theme settings and undo the change if it cannot be stored.
function updateThemes(change){
 const s=state.settings,before={theme:s.theme,customTheme:s.customTheme,savedThemes:s.savedThemes,hiddenThemes:s.hiddenThemes};
 change(s);if(save())return true;
 Object.assign(s,before);alert(tr('error.preference'));return false;
}
// Redraw Settings with the theme section open and the behaviour section as it was.
function showThemes(){
 const behavior=!!document.getElementById('behaviorSettings')?.open;
 applyAppearance();renderSettings();
 for(const [id,open] of [['appearanceSettings',true],['themeSettings',true],['behaviorSettings',behavior]]){const section=document.getElementById(id);if(section)section.open=open}
}
function askThemeName(current){
 const name=prompt(tr('custom.name'),current);if(name===null)return null;
 return themeName(name)||themeName(current);
}
function saveAsTheme(){
 const list=state.settings.savedThemes;if(!state.settings.customTheme)return;
 if(list.length>=MAX_SAVED_THEMES){alert(tr('error.themeLimit',{n:MAX_SAVED_THEMES}));return}
 const id=newThemeId(list),name=askThemeName(tr('custom.defaultName',{n:id.slice(3)}));if(!name)return;
 updateThemes(s=>{s.savedThemes=[...list,{id,name,...s.customTheme}];s.theme=id});showThemes();
}
function renameTheme(){
 const theme=savedTheme();if(!theme)return;const name=askThemeName(theme.name);if(!name)return;
 updateThemes(s=>{s.savedThemes=s.savedThemes.map(t=>t===theme?{...t,name}:t)});showThemes();
}
function deleteTheme(id){
 const theme=savedTheme(id);
 if(theme){if(!confirm(tr('confirm.deleteTheme',{name:theme.name})))return}
 else if(!removableTheme(id))return;
 updateThemes(s=>{
  if(theme)s.savedThemes=s.savedThemes.filter(t=>t!==theme);else s.hiddenThemes=[...new Set([...s.hiddenThemes,id])];
  if(s.theme===id)s.theme='system';
 });showThemes();
}
function restoreDefaultThemes(){updateThemes(s=>{s.hiddenThemes=[]});showThemes()}
function toggleManageThemes(){managingThemes=!managingThemes;showThemes();document.getElementById('manageThemes')?.focus()}
function setCustomColor(key,value){
 value=String(value).trim();if(!value.startsWith('#'))value='#'+value;
 if(/^#[0-9a-f]{3}$/i.test(value))value='#'+[...value.slice(1)].map(c=>c+c).join('');
 if(!CUSTOM_COLORS.includes(key)||!HEX_COLOR.test(value)){refreshCustomEditor();return}
 saveCustomTheme({...ownTheme(),[key]:value});
}
// While the picker is open, show the colour without saving every step.
function previewCustomColor(key,value){if(CUSTOM_COLORS.includes(key)&&HEX_COLOR.test(value))applyCustomTheme({...ownTheme(),[key]:value})}
function copyThemeColors(id){if(THEMES.some(t=>t.id===id&&id!=='system'))saveCustomTheme(builtInColors(id))}
function customContrastOK(theme){return lowestContrast(theme.ink,theme)>=4.5&&['ui','accent','green','red'].every(k=>lowestContrast(theme[k],theme)>=3)}
function improveCustomContrast(){
 const theme={...ownTheme()};theme.ink=readableColor(theme.ink,theme,7);
 if(lowestContrast(theme.ink,theme)<4.5){
  // The two surfaces have no readable colour in common, so derive the background from the cards.
  theme.ink=readableColor(theme.ink,{bg:theme.paper,paper:theme.paper},7);
  theme.bg=mixColor(theme.paper,luminance(theme.ink)<.18?'#ffffff':'#000000',.9);
 }
 for(const k of ['ui','accent','green','red'])theme[k]=readableColor(theme[k],theme);
 saveCustomTheme(theme);
}
function refreshCustomEditor(){
 const theme=ownTheme();if(!theme)return;
 for(const k of CUSTOM_COLORS){const pick=document.getElementById('custom-'+k),hex=document.getElementById('custom-hex-'+k);if(pick)pick.value=theme[k];if(hex)hex.value=theme[k]}
 const warning=document.getElementById('customContrast');if(warning)warning.hidden=customContrastOK(theme);
 const preview=document.getElementById('customPreview');if(preview){preview.style.background=theme.bg;preview.innerHTML=customPreviewHTML(theme)}
}
function customPreviewHTML(theme){return [theme.paper,theme.ui,theme.accent,theme.green].map(c=>`<span style="background:${c}"></span>`).join('')}
function themeTileHTML(id,name,hint,preview,background){
 const active=state.settings.theme===id,own=active&&!!ownTheme(),canRemove=managingThemes&&(savedTheme(id)||removableTheme(id));
 const tile=`<button class="themechoice" aria-pressed="${active}" onclick="setAppearance('theme','${id}')"><div class="preview" ${own?'id="customPreview"':''} style="background:${background}">${preview}</div><span class="themename">${name}</span>${hint?`<span class="themedesc">${hint}</span>`:''}</button>`;
 return canRemove?`<div class="theme-managed">${tile}<button class="theme-remove" aria-label="${trh('custom.remove')}: ${name}" onclick="deleteTheme('${id}')"><span aria-hidden="true">×</span></button></div>`:tile;
}
function themeGridHTML(){
 const s=state.settings,draft=s.customTheme||CUSTOM_DEFAULT;
 return THEMES.filter(t=>!s.hiddenThemes.includes(t.id)).map(t=>themeTileHTML(t.id,trh('theme.'+t.id),trh('theme.'+t.id+'.hint'),t.colors.slice(1).map(c=>`<span style="background:${c}"></span>`).join(''),t.colors[0])).join('')
  +s.savedThemes.map(t=>themeTileHTML(t.id,H(t.name),'',customPreviewHTML(t),t.bg)).join('')
  +themeTileHTML('custom',trh('theme.custom'),trh('theme.custom.hint'),customPreviewHTML(draft),draft.bg);
}
function manageThemesHTML(){
 return `<div class="theme-actions"><button class="small" id="manageThemes" aria-pressed="${managingThemes}" onclick="toggleManageThemes()">${trh(managingThemes?'custom.done':'custom.manage')}</button>${managingThemes?`<button class="small" onclick="restoreDefaultThemes()" ${state.settings.hiddenThemes.length?'':'disabled'}>${trh('custom.restore')}</button>`:''}</div>`;
}
function customThemeEditorHTML(){
 const theme=ownTheme(),saved=savedTheme();if(!theme||managingThemes)return '';
 const row=k=>`<div class="custom-color"><label for="custom-${k}">${trh('custom.'+k)}</label><input id="custom-hex-${k}" class="custom-hex" value="${theme[k]}" maxlength="7" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${trh('custom.hex',{name:tr('custom.'+k)})}" onchange="setCustomColor('${k}',this.value)"><input id="custom-${k}" type="color" value="${theme[k]}" oninput="previewCustomColor('${k}',this.value)" onchange="setCustomColor('${k}',this.value)"></div>`;
 const body=`<label class="launch-choice" for="customBase"><span>${trh('custom.startFrom')}</span><select id="customBase" onchange="copyThemeColors(this.value);this.value=''"><option value="">${trh('custom.chooseTheme')}</option>${THEMES.filter(t=>t.id!=='system').map(t=>`<option value="${t.id}">${trh('theme.'+t.id)}</option>`).join('')}</select></label>${CUSTOM_COLORS.map(row).join('')}<div class="custom-contrast" id="customContrast" role="status" ${customContrastOK(theme)?'hidden':''}><span>${trh('custom.contrast')}</span><button class="small" onclick="improveCustomContrast()">${trh('custom.fix')}</button></div>`;
 return saved?`<details class="custom-theme" id="customTheme"><summary>${trh('custom.edit',{name:saved.name})}</summary>${body}<div class="theme-actions"><button class="small" onclick="renameTheme()">${trh('custom.rename')}</button><button class="small danger" onclick="deleteTheme('${saved.id}')">${trh('custom.delete')}</button></div></details>`
  :`<div class="custom-theme" id="customTheme">${body}<div class="theme-actions"><button class="small primary" onclick="saveAsTheme()">${trh('custom.save')}</button></div></div>`;
}
