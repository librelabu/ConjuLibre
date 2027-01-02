// SPDX-License-Identifier: GPL-3.0-only
// The app icon, drawn from one shape in two styles: flat and glossy Aqua.
// Run scripts/update-icons.cjs after changing anything here.
// Teal, pink and purple is the app's own look; the others are for the studied languages.
const COLORS={
 main:{ring:'#0b5f5c',back:'#1cbfae',wave:'#12a596',deep:'#05646c',mid:'#14b3ab',glow:'#9df7e6',halo:'#06484f',
  outline:'#3a1266',behind:'#f56bb0',behindWave:'#dd4596',front:'#fdf8ff',frontWave:'#eadcfa',dot:'#f0509f'},
 es:{ring:'#985504',back:'#fdbb0a',wave:'#feab05',deep:'#8c3c00',mid:'#ff9d01',glow:'#ffdf8c',halo:'#7a3a00',
  outline:'#6a0115',behind:'#fc4a4a',behindWave:'#e63238',front:'#fbf4e6',frontWave:'#fce5cb',dot:'#fc4a4a'},
 it:{ring:'#0b5230',back:'#35b46c',wave:'#219a56',deep:'#04522b',mid:'#22a65c',glow:'#b4f5c8',halo:'#053d20',
  outline:'#0d3a26',behind:'#f2545b',behindWave:'#d6353f',front:'#fffdf7',frontWave:'#e6efe2',dot:'#e8434c'},
 fr:{ring:'#123a8c',back:'#3f7ff0',wave:'#2a63d6',deep:'#0a2a7a',mid:'#2f6fe6',glow:'#b3dcff',halo:'#08205c',
  outline:'#101c4a',behind:'#f0485a',behindWave:'#cf2c42',front:'#fbfcff',frontWave:'#dbe5f8',dot:'#e63b50'}
};
const V='M388 440C385 392 478 386 491 427L527 580Q533 597 542 580L612 444C634 402 727 417 711 466C707 482 693 502 682 520L590 668C562 724 476 722 460 670Z';
const card=(x,y,angle,rest='')=>`<rect x="${x-238}" y="${y-261}" width="476" height="522" rx="88" transform="rotate(${angle} ${x} ${y})" ${rest}/>`;
const BACK=[455,500,-13],FRONT=[556,562,8.5];
function cards(c){
 return `${card(...BACK,`fill="${c.behind}"`)}
<path d="M218 575Q250 545 320 530L275 770Z" fill="${c.behindWave}"/>
${card(...BACK,`fill="none" stroke="${c.outline}" stroke-width="28"`)}
${card(...FRONT,`fill="${c.front}"`)}
<g clip-path="url(#front)"><path d="M280 665Q520 790 790 735V900H250Z" fill="${c.frontWave}"/></g>
${card(...FRONT,`fill="none" stroke="${c.outline}" stroke-width="28"`)}
<path d="${V}" fill="${c.outline}"/><circle cx="664" cy="664" r="40" fill="${c.dot}"/>`;
}
// The background reaches past the circle, for icons that fill a square.
const STYLES={
 flat:(c,square)=>`<path d="M-300-300H1300V1300H-300Z" fill="${c.back}"/>
<path d="M-300 830Q-120 800 0 745C130 690 190 645 330 625C560 600 790 590 1000 465Q1150 375 1300 340V1300H-300Z" fill="${c.wave}"/>
${cards(c)}
${square?'':`<circle cx="500" cy="500" r="487" fill="none" stroke="${c.ring}" stroke-width="26"/>`}`,
 // A glossy button: deep colour at the top, light from below, and a reflection over the cards.
 aqua:c=>`<path d="M-300-300H1300V1300H-300Z" fill="url(#sea)"/>
<g fill="${c.halo}" stroke="${c.halo}" stroke-width="72" opacity=".4">${card(...BACK)}${card(...FRONT)}</g>
${cards(c)}
<ellipse cx="500" cy="204" rx="374" ry="176" fill="url(#shine)"/>`
};
const defs=c=>`<defs><clipPath id="front">${card(...FRONT)}</clipPath><clipPath id="disc"><circle cx="500" cy="500" r="500"/></clipPath>
<linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000"><stop stop-color="${c.deep}"/><stop offset=".5" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.glow}"/></linearGradient>
<linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient></defs>`;
// Every icon a user can choose. The IDs are saved in settings and backups, so never change them.
const ICONS={flat:['main','flat'],aqua:['main','aqua'],'es-flat':['es','flat'],'es-aqua':['es','aqua'],'it-flat':['it','flat'],'it-aqua':['it','aqua'],'fr-flat':['fr','flat'],'fr-aqua':['fr','aqua']};
// Round, or a full square for maskable and Apple icons, which the device cuts to shape.
function iconSVG(id,{square=false,scale=1}={}){
 const [palette,style]=ICONS[id],colors=COLORS[palette],at=500-500*scale;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">${defs(colors)}<g transform="translate(${at} ${at}) scale(${scale})"><g${square?'':' clip-path="url(#disc)"'}>${STYLES[style](colors,square)}</g></g></svg>`;
}
module.exports={ICONS,iconSVG};
