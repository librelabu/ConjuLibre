// SPDX-License-Identifier: GPL-3.0-only
// A personal theme: seven chosen colours; borders, tints and secondary text are derived from them.
const CUSTOM_COLORS=['bg','paper','ink','ui','accent','green','red'];
const CUSTOM_DEFAULT={bg:'#f5f4ef',paper:'#ffffff',ink:'#192b28',ui:'#176c55',accent:'#a64232',green:'#176c55',red:'#a2383d'};
// Themes that are no longer offered. Anyone using one keeps its colours as their custom theme.
const RETIRED_THEMES={
 catppuccin:{bg:'#181825',paper:'#1e1e2e',ink:'#cdd6f4',ui:'#cba6f7',accent:'#fab387',green:'#a6e3a1',red:'#f38ba8'},
 gruvbox:{bg:'#1d2021',paper:'#282828',ink:'#ebdbb2',ui:'#fabd2f',accent:'#fe8019',green:'#b8bb26',red:'#fb8376'},
 terracotta:{bg:'#211916',paper:'#30231f',ink:'#fff1e8',ui:'#f4be96',accent:'#f7a37e',green:'#a6d6ad',red:'#ffaba2'},
 azulejo:{bg:'#edf4f6',paper:'#ffffff',ink:'#193f50',ui:'#176481',accent:'#a45a20',green:'#1c7659',red:'#a33840'}
};
const HEX_COLOR=/^#[0-9a-f]{6}$/i;
function normalizeCustomTheme(theme){
 return theme&&typeof theme==='object'&&CUSTOM_COLORS.every(k=>HEX_COLOR.test(theme[k]))?Object.fromEntries(CUSTOM_COLORS.map(k=>[k,theme[k].toLowerCase()])):null;
}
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
 const previous=state.settings.customTheme;state.settings.customTheme=theme;
 if(!save()){state.settings.customTheme=previous;alert(tr('error.preference'))}
 applyAppearance();refreshCustomEditor();
}
function setCustomColor(key,value){
 value=String(value).trim();if(!value.startsWith('#'))value='#'+value;
 if(/^#[0-9a-f]{3}$/i.test(value))value='#'+[...value.slice(1)].map(c=>c+c).join('');
 if(!CUSTOM_COLORS.includes(key)||!HEX_COLOR.test(value)){refreshCustomEditor();return}
 saveCustomTheme({...state.settings.customTheme,[key]:value});
}
// While the picker is open, show the colour without saving every step.
function previewCustomColor(key,value){if(CUSTOM_COLORS.includes(key)&&HEX_COLOR.test(value))applyCustomTheme({...state.settings.customTheme,[key]:value})}
function copyThemeColors(id){if(THEMES.some(t=>t.id===id&&id!=='system'))saveCustomTheme(builtInColors(id))}
function customContrastOK(theme){return lowestContrast(theme.ink,theme)>=4.5&&['ui','accent','green','red'].every(k=>lowestContrast(theme[k],theme)>=3)}
function improveCustomContrast(){
 const theme={...state.settings.customTheme};theme.ink=readableColor(theme.ink,theme,7);
 if(lowestContrast(theme.ink,theme)<4.5){
  // The two surfaces have no readable colour in common, so derive the background from the cards.
  theme.ink=readableColor(theme.ink,{bg:theme.paper,paper:theme.paper},7);
  theme.bg=mixColor(theme.paper,luminance(theme.ink)<.18?'#ffffff':'#000000',.9);
 }
 for(const k of ['ui','accent','green','red'])theme[k]=readableColor(theme[k],theme);
 saveCustomTheme(theme);
}
function refreshCustomEditor(){
 const theme=state.settings.customTheme;if(!theme)return;
 for(const k of CUSTOM_COLORS){const pick=document.getElementById('custom-'+k),hex=document.getElementById('custom-hex-'+k);if(pick)pick.value=theme[k];if(hex)hex.value=theme[k]}
 const warning=document.getElementById('customContrast');if(warning)warning.hidden=customContrastOK(theme);
 const preview=document.getElementById('customPreview');if(preview){preview.style.background=theme.bg;preview.innerHTML=customPreviewHTML(theme)}
}
function customPreviewHTML(theme){return [theme.paper,theme.ui,theme.accent,theme.green].map(c=>`<span style="background:${c}"></span>`).join('')}
function customThemeChoiceHTML(){
 const theme=state.settings.customTheme||CUSTOM_DEFAULT;
 return `<button class="themechoice" aria-pressed="${state.settings.theme==='custom'}" onclick="setAppearance('theme','custom')"><div class="preview" id="customPreview" style="background:${theme.bg}">${customPreviewHTML(theme)}</div><span class="themename">${trh('theme.custom')}</span><span class="themedesc">${trh('theme.custom.hint')}</span></button>`;
}
function customThemeEditorHTML(){
 const theme=state.settings.customTheme;if(state.settings.theme!=='custom'||!theme)return '';
 const row=k=>`<div class="custom-color"><label for="custom-${k}">${trh('custom.'+k)}</label><input id="custom-hex-${k}" class="custom-hex" value="${theme[k]}" maxlength="7" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${trh('custom.hex',{name:tr('custom.'+k)})}" onchange="setCustomColor('${k}',this.value)"><input id="custom-${k}" type="color" value="${theme[k]}" oninput="previewCustomColor('${k}',this.value)" onchange="setCustomColor('${k}',this.value)"></div>`;
 return `<div class="custom-theme" id="customTheme"><label class="launch-choice" for="customBase"><span>${trh('custom.startFrom')}</span><select id="customBase" onchange="copyThemeColors(this.value);this.value=''"><option value="">${trh('custom.chooseTheme')}</option>${THEMES.filter(t=>t.id!=='system').map(t=>`<option value="${t.id}">${trh('theme.'+t.id)}</option>`).join('')}</select></label>${CUSTOM_COLORS.map(row).join('')}<div class="custom-contrast" id="customContrast" role="status" ${customContrastOK(theme)?'hidden':''}><span>${trh('custom.contrast')}</span><button class="small" onclick="improveCustomContrast()">${trh('custom.fix')}</button></div></div>`;
}
